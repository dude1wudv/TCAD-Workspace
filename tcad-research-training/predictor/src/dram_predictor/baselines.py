"""Predeclared baselines and response ablations, scored on identical groups."""
from dataclasses import replace
import math

import numpy as np

from .data import DataError, LeakageError
from .features import Encoder, record
from .pipeline import frozen_folds
from .r_training import HEADS, fit_r, response_samples, sample_record, targets

TREE_DEPTH = 3


def _exposure(row):
    return row["fluence_cm2"] * row["n_bits"]


def _constant_rates(counts):
    values = []
    for state in (0, 1):
        records = [r for r in counts if r["state"] == state]
        exposure = sum(map(_exposure, records))
        values.append(sum(r["bit_errors"] for r in records) / exposure if exposure else None)
    return values


def _poisson_scores(counts, rates):
    scores = []
    infinite = 0
    for row, sigma in zip(counts, rates, strict=True):
        if sigma is None:
            continue
        expected = sigma * _exposure(row)
        errors = row["bit_errors"]
        if expected == 0 and errors:
            infinite += 1
        else:
            scores.append(expected - (errors * math.log(expected) if errors else 0.)
                          + math.lgamma(errors + 1))
    return {"native_poisson_nll": (sum(scores) / len(scores) if scores and not infinite else None),
            "infinite_nll_rows": infinite, "scored_rows": len(scores) + infinite}


def _constant_comparison(train_counts, validation_counts):
    values = _constant_rates(train_counts)
    return {"sigma_cm2_per_bit": values,
            **_poisson_scores(validation_counts, [values[row["state"]] for row in validation_counts]),
            "method": "training-only per-state constant Poisson MLE; no pseudocount"}


def constant_native_baseline(train, validation):
    train.assert_disjoint(validation)
    return {**_constant_comparison(train.counts, validation.counts),
            "training_footprint": train.footprint()}


def _tree_features(train_rows, validation_rows, mode):
    encoder = Encoder(mode).fit(train_rows)
    return encoder.transform(train_rows), encoder.transform(validation_rows, allow_unseen_categories=True)


def _predict_response_tree(train_x, train_y, validation_x, seed):
    from sklearn.tree import DecisionTreeRegressor

    model = DecisionTreeRegressor(max_depth=TREE_DEPTH, random_state=seed)
    return model.fit(train_x, train_y).predict(validation_x)


def _response_tree(train, validation, seed):
    from sklearn.metrics import average_precision_score
    from sklearn.tree import DecisionTreeClassifier

    train_samples, validation_samples = response_samples(train), response_samples(validation)
    metrics = {"status": "pending", "heads": {}, "fits": 0,
               "train_response_rows": len(train_samples), "response_rows": len(validation_samples)}
    if not train_samples or not validation_samples:
        return {**metrics, "reason": "Both sides require observed response labels"}

    train_x, validation_x = _tree_features(
        list(map(sample_record, train_samples)), list(map(sample_record, validation_samples)), "R")
    times = train.snapshot.times
    train_labels, train_masks = targets(train_samples, times)
    validation_labels, validation_masks = targets(validation_samples, times)
    for head in HEADS:
        train_y, validation_y = train_labels[head].numpy(), validation_labels[head].numpy()
        train_ok, validation_ok = train_masks[head].numpy(), validation_masks[head].numpy()
        if not train_ok.any() or not validation_ok.any():
            continue
        if head == "upset":
            model = DecisionTreeClassifier(max_depth=TREE_DEPTH, random_state=seed)
            model.fit(train_x[train_ok], train_y[train_ok])
            actual = validation_y[validation_ok]
            probability = model.predict_proba(validation_x[validation_ok])[:, model.classes_ == 1].sum(axis=1)
            positive = int(actual.sum())
            metrics["heads"][head] = {
                "n": len(actual), "positive": positive,
                "train_n": int(train_ok.sum()), "train_positive": int(train_y[train_ok].sum()),
                "brier": float(np.mean((probability - actual) ** 2)),
                "average_precision": (float(average_precision_score(actual, probability))
                                      if 0 < positive < len(actual) else None),
            }
            metrics["fits"] += 1
            continue
        errors = []
        for train_values, validation_values, train_mask, validation_mask in zip(
            np.atleast_2d(train_y.T), np.atleast_2d(validation_y.T),
            np.atleast_2d(train_ok.T), np.atleast_2d(validation_ok.T),
            strict=True,
        ):
            if not train_mask.any() or not validation_mask.any():
                continue
            predicted = _predict_response_tree(train_x[train_mask], train_values[train_mask],
                                               validation_x[validation_mask], seed)
            errors.extend(predicted - validation_values[validation_mask])
            metrics["fits"] += 1
        if errors:
            error = np.asarray(errors)
            metrics["heads"][head] = {"n": len(error), "mae": float(np.abs(error).mean()),
                                      "rmse": float(np.sqrt(np.mean(error ** 2)))}
    if metrics["heads"]:
        metrics["status"] = "ready"
    else:
        metrics["reason"] = "No supervised response targets overlap across the fold"
    return metrics


def _native_count_tree(conditions, train_counts, validation_counts, seed):
    from sklearn.tree import DecisionTreeRegressor

    rates = [None] * len(validation_counts)
    state_methods = {}
    fits = 0
    for state in (0, 1):
        train_rows = [row for row in train_counts if row["state"] == state]
        indices = [index for index, row in enumerate(validation_counts) if row["state"] == state]
        if not train_rows or not indices:
            continue
        errors = np.asarray([row["bit_errors"] for row in train_rows])
        if not errors.any():
            state_methods[str(state)] = "zero training counts"
            for index in indices:
                rates[index] = 0.
            continue
        exposure = np.asarray(list(map(_exposure, train_rows)))
        mean_rate = errors.sum() / exposure.sum()
        train_x, validation_x = _tree_features(
            [record(conditions[row["condition_id"]]) for row in train_rows],
            [record(conditions[validation_counts[index]["condition_id"]]) for index in indices], "F")
        model = DecisionTreeRegressor(criterion="poisson", max_depth=TREE_DEPTH, random_state=seed)
        model.fit(train_x, errors / exposure / mean_rate, sample_weight=exposure / exposure.mean())
        for index, rate in zip(indices, model.predict(validation_x) * mean_rate, strict=True):
            rates[index] = float(rate)
        state_methods[str(state)] = "exposure-weighted Poisson tree"
        fits += 1
    scores = _poisson_scores(validation_counts, rates)
    result = {"status": "ready", **scores, "state_methods": state_methods, "fits": fits}
    if not scores["scored_rows"]:
        result.update(status="pending", reason="No state has native counts on both sides")
    return result


def tree_baselines(snapshot, config, *, split_path=None):
    view = snapshot.view(snapshot.development_conditions)
    records = []
    for fold in frozen_folds(view, split_path, config.split_seed):
        item = {"fold": fold.number}
        for name, side in (("train", fold.train), ("validation", fold.validation)):
            item[name] = {"condition_ids": sorted(side.condition_ids), "profile_ids": sorted(side.profiles),
                          "source_primary_count": len(side.source_ids)}
        train_counts, validation_counts = fold.train.counts, fold.validation.counts
        item["R_tree"] = _response_tree(fold.train, fold.validation, config.seed)
        item["F_tree"] = _native_count_tree(snapshot.conditions, train_counts, validation_counts, config.seed)
        item["F_constant"] = _constant_comparison(train_counts, validation_counts)
        records.append(item)
    return {"folds": records, "sealed_labels_read": False, "kind": snapshot.manifest["kind"],
            "max_depth": TREE_DEPTH, "seed": config.seed, "sample_times_ns": snapshot.times,
            "F_supervision": "native counts only"}


def ablations(snapshot, config, *, split_path=None, cache_dir=None):
    settings = {
        "mechanism_only": replace(config, mode="mechanism_only", residual_penalty=0.),
        "plain_mlp": replace(config, mode="plain", residual_penalty=0.),
        "hybrid_no_regularizer": replace(config, mode="hybrid", residual_penalty=0.),
        "hybrid_selected_regularizer": replace(config, mode="hybrid"),
    }
    records = []
    view = snapshot.view(snapshot.development_conditions)
    for fold in frozen_folds(view, split_path, config.split_seed):
        item = {"fold": fold.number, "F_constant": constant_native_baseline(fold.train, fold.validation)}
        for name, cfg in settings.items():
            try:
                model = fit_r(fold.train, cfg, cache_dir=cache_dir)
                item[name] = {"status": "ready", "R_metrics": model.evaluate(fold.validation)}
            except DataError as exc:
                if isinstance(exc, LeakageError):
                    raise
                item[name] = {"status": "pending", "reason": str(exc)}
        records.append(item)
    return {"folds": records, "sealed_labels_read": False, "kind": snapshot.manifest["kind"],
            "comparison": "Compare common observed heads; mechanism-only has no invented binary/port head.",
            "tree_baseline": "available as the separate tree-baselines stage"}
