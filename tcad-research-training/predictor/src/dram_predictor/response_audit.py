"""Development-only comparisons for continuous r0.6 response targets."""
from collections import Counter, defaultdict
import math

import numpy as np

from .baselines import TREE_DEPTH, _predict_response_tree, _tree_features
from .data import DataError, LeakageError, head_valid, read_json
from .pipeline import frozen_folds
from .r_training import fit_r, response_samples, sample_record, targets
from .splits import connected_groups


def _observed(samples, head, time_index=None):
    values = []
    for sample in samples:
        response = sample["response"]
        value = (response.get("labels") or {}).get(head) if head_valid(response, head) else None
        if value is not None and time_index is not None:
            value = value[time_index]
        values.append(np.nan if value is None else 1000 * value)
    return np.asarray(values, dtype=float)


def _matched_zero_margins(samples, margins, controls):
    matched = {}
    zeroes = {}
    for sample, margin in zip(samples, margins, strict=True):
        response = sample["response"]
        control_id = response.get("matched_control_id")
        zero = response.get("baseline_margin_V")
        if not np.isfinite(margin) or control_id is None or zero is None:
            continue
        control = controls.get(control_id) if isinstance(control_id, str) else None
        condition = sample["condition"]
        if (control is None or control["profile_id"] != condition["profile_id"]
                or control["state"] != sample["state"]
                or control["deck_timing_version"] != response["deck_timing_version"]
                or ("protocol_id" in control and control["protocol_id"] != condition.get("protocol_id"))):
            raise DataError(f"Invalid matched control for {response['response_id']}")
        if isinstance(zero, bool) or not isinstance(zero, (int, float)) or not math.isfinite(zero):
            raise DataError(f"Invalid zero-source margin for {response['response_id']}")
        key = (control_id, str(sample["bit"]["bit_id"]))
        if not math.isclose(zeroes.setdefault(key, zero), zero, rel_tol=0., abs_tol=1e-12):
            raise DataError(f"Inconsistent margins from matched control {control_id}")
        matched[response["response_id"]] = 1000 * zero
    return matched


def _tree(train_x, held_x, observed, eligible, seed):
    if not eligible.any():
        return np.full(len(held_x), np.nan)
    return _predict_response_tree(train_x[eligible], observed[eligible], held_x, seed)


def _by_state(train, held, fit_state):
    prediction = np.full(len(held), np.nan)
    for state in (0, 1):
        train_mask, held_mask = train == state, held == state
        if train_mask.any() and held_mask.any():
            prediction[held_mask] = fit_state(train_mask, held_mask)
    return prediction


def _charge_slope(train_rows, held_rows, train_state, held_state, losses):
    def charge_over_capacitance(rows):
        return np.asarray([row["generated_charge_fC"] / row["capacitance_fF"] for row in rows])

    train_x = charge_over_capacitance(train_rows)
    held_x = charge_over_capacitance(held_rows)

    def fit_state(training, validation):
        training = training & np.isfinite(losses)
        x = train_x[training]
        norm = x @ x
        return held_x[validation] * (x @ losses[training] / norm) if norm > 0 else np.nan

    return _by_state(train_state, held_state, fit_state)


def _oof_rows(actual, estimates, held, fold, group_ids):
    rows = []
    for index in np.flatnonzero(np.isfinite(actual)):
        sample = held[index]
        primary = sample["primary"]
        rows.append({
            "fold": fold, "state": sample["state"], "event": primary["source_primary_id"],
            "group": group_ids[primary["condition_id"]], "observed": actual[index],
            "errors": {name: values[index] - actual[index] for name, values in estimates.items()
                       if np.isfinite(values[index])},
        })
    return rows


def _scores(rows, method, reference):
    scored = [row for row in rows if method in row["errors"]]
    if not scored:
        return {"n": 0}
    errors = np.asarray([row["errors"][method] for row in scored])
    by_group = defaultdict(list)
    for row, error in zip(scored, errors, strict=True):
        by_group[row["group"]].append(abs(error))
    result = {
        "n": len(scored), "mae_mV": float(np.abs(errors).mean()),
        "rmse_mV": float(np.sqrt(np.mean(errors ** 2))),
        "source_groups": len(by_group),
        "group_macro_mae_mV": float(np.mean([np.mean(group) for group in by_group.values()])),
    }
    common = [row for row in scored if reference in row["errors"]]
    if method != reference and common:
        changes = [abs(row["errors"][method]) - abs(row["errors"][reference]) for row in common]
        result.update(reference_n=len(common), mae_change_vs_reference_mV=float(np.mean(changes)))
    return result


def _summary(rows, methods):
    observed = [row["observed"] for row in rows]
    return {
        "n": len(rows), "independent_events": len({row["event"] for row in rows}),
        "observed_range_mV": [float(min(observed)), float(max(observed))] if observed else None,
        "scores": {name: _scores(rows, name, methods[0]) for name in methods},
    }


def _breakdown(rows, methods, field):
    strata = defaultdict(list)
    for row in rows:
        strata[row[field]].append(row)
    return {str(key): _summary(subset, methods) for key, subset in sorted(strata.items())}


def evaluate_responses(snapshot, config, *, split_path):
    if snapshot.simulation_revision != "0.6":
        raise DataError("Response audit requires a model-ready r0.6 snapshot")
    view = snapshot.view(snapshot.development_conditions)
    folds = frozen_folds(view, split_path, config.split_seed)
    groups = {f"group_{i}": sorted(ids) for i, ids in enumerate(connected_groups(view), start=1)}
    group_ids = {condition: group for group, ids in groups.items() for condition in ids}
    samples = response_samples(view)
    if not samples:
        raise DataError("Response audit requires observed development responses")
    controls = {row["control_id"]: row for row in view.controls}
    zero_margins = _matched_zero_margins(samples, _observed(samples, "margin_V"), controls)

    def matched_zero(part):
        return np.array([zero_margins.get(sample["response"]["response_id"], np.nan) for sample in part])

    comparisons = {
        "delta_voltage_V": ("zero_voltage_change", "tree_voltage", "mlp_voltage"),
        "margin_V": ("training_state_median", "tree_margin", "mlp_margin"),
        "paired_margin_loss_V": ("zero_margin_loss", "charge_over_capacitance",
                                "tree_margin_loss", "direct_mlp_as_loss"),
    }
    endpoints = [("delta_voltage_V", index) for index in range(len(snapshot.times))]
    endpoints += [("margin_V", None), ("paired_margin_loss_V", None)]
    errors = {endpoint: [] for endpoint in endpoints}
    fold_reports = []
    for fold in folds:
        train, held = response_samples(fold.train), response_samples(fold.validation)
        fold_report = {
            "fold": fold.number, "training_rows": len(train), "validation_rows": len(held),
            "validation_groups": sorted({group_ids[s["primary"]["condition_id"]] for s in held}),
            "mlp_status": "pending",
        }
        fold_reports.append(fold_report)
        if not held:
            continue
        mlp_predictions = [{"delta_voltage_V": None, "margin_V": None} for _ in held]
        train_rows, held_rows = list(map(sample_record, train)), list(map(sample_record, held))
        if train:
            train_x, held_x = _tree_features(train_rows, held_rows, "R")
            train_labels, train_masks = targets(train, snapshot.times)
            try:
                model = fit_r(fold.train, config)
                mlp_predictions = model.predict_samples(held)
            except LeakageError:
                raise
            except DataError as exc:
                fold_report["mlp_reason"] = str(exc)
            else:
                fold_report.update(
                    mlp_status="ready", mlp_training_cache_key=model.metadata["cache_key"],
                    mlp_out_of_support_rows=sum(bool(row["out_of_support"]) for row in mlp_predictions),
                )
        train_state = np.array([sample["state"] for sample in train])
        held_state = np.array([sample["state"] for sample in held])
        train_margin, held_margin = _observed(train, "margin_V"), _observed(held, "margin_V")
        held_zero = matched_zero(held)
        train_loss = matched_zero(train) - train_margin
        held_loss = held_zero - held_margin

        def direct_tree(head, index=None):
            if not train:
                return np.full(len(held), np.nan)
            values, eligible = train_labels[head].numpy(), train_masks[head].numpy()
            if index is not None:
                values, eligible = values[:, index], eligible[:, index]
            return 1000 * _tree(train_x, held_x, values, eligible, config.seed)

        def mlp(head, index=None):
            values = [row[head] for row in mlp_predictions]
            if index is not None:
                values = [row[index] if row is not None else None for row in values]
            return 1000 * np.asarray(values, dtype=float)

        def state_median(training, _validation):
            values = train_margin[training & np.isfinite(train_margin)]
            return np.median(values) if len(values) else np.nan

        mlp_margin = mlp("margin_V")
        for head, index in endpoints:
            methods = comparisons[head]
            if head == "delta_voltage_V":
                actual = _observed(held, head, index)
                predictions = (np.zeros(len(held)), direct_tree(head, index), mlp(head, index))
            elif head == "margin_V":
                actual = held_margin
                predictions = (_by_state(train_state, held_state, state_median), direct_tree(head), mlp_margin)
            else:
                actual = held_loss
                available = np.isfinite(train_loss)
                loss_tree = (_tree(train_x, held_x, train_loss, available, config.seed) if train
                             else np.full(len(held), np.nan))
                predictions = (
                    np.zeros(len(held)), _charge_slope(train_rows, held_rows, train_state, held_state, train_loss),
                    loss_tree, held_zero - mlp_margin,
                )
            estimates = dict(zip(methods, predictions, strict=True))
            errors[head, index].extend(_oof_rows(actual, estimates, held, fold.number, group_ids))

    reports = []
    for (head, index), rows in errors.items():
        methods = comparisons[head]
        time = snapshot.times[index] if index is not None else None
        reports.append({
            "target": head, "relative_time_ns": time,
            "absolute_time_ns": snapshot.manifest["source_time_ns"] + time if time is not None else None,
            "reference": methods[0], **_summary(rows, methods),
            "by_state": _breakdown(rows, methods, "state"),
            "by_fold": _breakdown(rows, methods, "fold"),
            "by_source_group": _breakdown(rows, methods, "group"),
        })
    if not any(target["n"] for target in reports):
        raise DataError("Response audit requires at least one observed continuous target")
    return {
        "schema_version": 1, "kind": snapshot.manifest["kind"], "simulation_revision": "0.6",
        "status": "ready", "scope": "development_out_of_fold", "sealed_labels_read": False,
        "development_fingerprint": view.fingerprint(),
        "split_hash": read_json(split_path)["split_hash"],
        "config": config.to_dict(), "tree_max_depth": TREE_DEPTH,
        "response_rows": len(samples),
        "independent_events": len({sample["primary"]["source_primary_id"] for sample in samples}),
        "response_rows_by_selection": dict(sorted(Counter(
            sample["response"]["selection_mechanism"] for sample in samples).items())),
        "matched_zero_control_count": len({
            sample["response"]["matched_control_id"] for sample in samples
            if sample["response"]["response_id"] in zero_margins
        }),
        "source_groups": groups, "folds": fold_reports, "targets": reports,
        "paired_margin_loss_definition": "zero_source_margin minus particle_hit_margin",
        "inference_requirements": {
            "zero_voltage_change": "none",
            "training_state_median": "stored state",
            "direct_tree_and_mlp": "condition, target bit, state and mapped source features",
            "zero_margin_loss": "none for loss; matched zero margin for absolute margin",
            "charge_over_capacitance": "state and mapped generated charge divided by storage capacitance",
            "tree_margin_loss": "condition, target bit, state and mapped source features; matched zero margin for absolute margin",
            "direct_mlp_as_loss": "matched zero margin and direct MLP inputs",
        },
    }
