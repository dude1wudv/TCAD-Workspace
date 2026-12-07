"""Read-only export of paired r0.6 development evidence; never grants training eligibility."""

import argparse
import hashlib
import json
from collections import Counter
from decimal import Decimal
from pathlib import Path
import re
import sys


DEVELOPMENT = {
    "D0-nominal", "D1-short-channel", "D2-narrow-fin", "D3-low-acceptor",
    *(f"LHS{index:02d}-development" for index in range(1, 7)),
}
RADIATION = {"C0", "C1", *(f"G{index}" for index in range(6))}
EXCLUDED = {"r06-t-d1-short-channel-shape-a-x10-b0", "r06-t-lhs03-development-shape-a-x3-b1"}
TIMING = "r06-hold-window-v1"
ELECTRON_CHARGE_FC = Decimal("0.0001602176634")


def read(workspace, path, expected=None):
    path = (workspace / path).resolve()
    relative = path.relative_to(workspace).as_posix()
    if re.search(r"holdout|(?:^|[-/])(?:hr|hp|h[012]|c[23])(?:[-/.]|$)", relative, re.I):
        raise ValueError("reference outside development")
    content = path.read_bytes()
    sha256 = hashlib.sha256(content).hexdigest()
    if expected is not None and expected != sha256:
        raise ValueError("referenced evidence hash differs")
    return json.loads(content), sha256


def require(test, reason):
    if not test:
        raise ValueError(reason)


def number(value):
    result = Decimal(str(value))
    require(result.is_finite(), "nonfinite observation")
    return result


def paired_candidate(workspace, plan, case, acceptance, case_sha, task, pair, pair_sha, plan_sha):
    case_id = case["case_id"]
    admission, admission_sha = read(workspace, plan / "r06-gate/production-admissions" / f"{task['id']}.json")
    reference = admission["event_provenance"]
    origin, origin_sha = read(workspace, reference["path"], reference["sha256"])
    event, zero = pair["event"], pair["zero"]
    require(admission["scope"] == "development_production"
            and admission["case_id"] == pair["case_id"] == case_id
            and admission["task_id"] == event["task_id"] == task["id"]
            and admission["manifest_sha256"] == acceptance["manifest_sha256"] == plan_sha,
            "case/frozen plan binding differs")
    require(admission["profile_id"] == case["profile_id"]
            and admission["radiation_id"] == case["radiation_id"]
            and int(admission["stored_bit"]) == case["stored_bit"]
            and number(admission["scale_factor"]) == number(case["scale_factor"])
            and acceptance["deck_timing_version"] == case["deck_timing_version"] == TIMING
            and number(acceptance["source_time_ns"]) == 22,
            "profile, state, scaling or timing differs")
    require(event["run_id"] == acceptance["run_id"] == task["run_id"]
            and event["input_sha256"] == admission["input_sha256"] == acceptance["input_sha256"]
            and event["results_sha256"] == acceptance["results_sha256"],
            "event run or input/result hash differs")
    require(zero["run_id"] == acceptance["matched_zero_run_id"]
            and zero["results_sha256"] == acceptance["matched_zero_results_sha256"],
            "paired reader uses a different zero than the acceptance receipt")
    require(zero["input_sha256"]["cell_msh.tdr"] == event["input_sha256"]["cell_msh.tdr"],
            "event and zero mesh differ")
    event_sample, zero_sample = (
        side["observations"]["samples"]["read_sample"]["original_tokens"] for side in (event, zero)
    )
    require(number(event_sample["time"]) == number(zero_sample["time"]) == Decimal("3.19e-8"),
            "31.9 ns native read rows differ")
    margin = number(acceptance["signed_read_margin_V"])
    require(margin == number(pair["pair_observations"]["Mevent_V"]), "accepted read margin differs")
    zero_margin = number(pair["pair_observations"]["Mzero_V"])
    scale = number(case["scale_factor"])
    source = event["source"]["table"]
    require(source["source_sha256"] == event["input_sha256"]["nodal-source.dat"],
            "serialized source hash differs")
    lower, upper = map(number, source["source_window_s"])
    projected = number(source["weighted_pairs_decimal"])
    require(upper > lower and projected > 0 and source["normalization_or_abs_applied"] is False,
            "native source is missing positive unmodified support")
    event_id = str(admission["event_id"])
    primary = origin.get("source_primary_id")
    if primary is not None:
        require(str(primary).rsplit(":", 1)[-1] == event_id, "mapped event differs")
    return {
        "case_id": case_id, "block": case["block"], "profile_id": case["profile_id"],
        "radiation_id": case["radiation_id"], "stored_bit": case["stored_bit"],
        "event_id": event_id, "source_primary_id_as_recorded": primary,
        "transport_run_id_as_recorded": origin.get("transport_run_id"),
        "run_id": event["run_id"], "matched_zero_run_id": zero["run_id"],
        "event_results_sha256": event["results_sha256"], "zero_results_sha256": zero["results_sha256"],
        "scale_factor": str(scale), "deck_timing_version": TIMING, "read_sample_ns": 31.9,
        "readout_observations": {
            "signed_read_margin_V": str(margin),
            "matched_zero_margin_V": str(zero_margin),
            "paired_sn1_delta_voltage_at_read_V": str(number(event_sample["v(sn1)"]) - number(zero_sample["v(sn1)"])),
            "readout_error": acceptance["readout_error"],
        },
        "source_observations": {
            "source_off": False, "serialized_generated_pairs": str(projected),
            "unscaled_generated_charge_fC": str(projected * ELECTRON_CHARGE_FC / scale),
            "source_duration_ns": str((upper - lower) * 10**9),
            "source_sha256": source["source_sha256"],
        },
        "evidence_sha256": {"acceptance": case_sha, "admission": admission_sha, "pair": pair_sha,
                            "event_provenance": origin_sha},
        "training_eligible": acceptance["training_eligible"],
        "statistics_eligible": acceptance["statistics_eligible"],
    }


def export(workspace, observation_path):
    plan_root = workspace / "plans/dram-se-ddr5-lpddr5"
    runtime = workspace / "local_runtime/server-codex"
    plan, plan_sha = read(workspace, plan_root / "month-one-cases-r06.json")
    observation = json.loads(observation_path.read_text(encoding="utf-8"))
    runs = {row["run_id"]: row for row in observation["runs"]}
    receipts, rows, blockers = Counter(), [], []
    for case in plan["cases"]:
        case_id = case["case_id"]
        if case["block"] not in {"S", "T"} or case["profile_id"] not in DEVELOPMENT \
                or case["radiation_id"] not in RADIATION or case_id in EXCLUDED:
            continue
        path = plan_root / "r06-gate/results/case-acceptance" / f"{case_id}.json"
        if not path.is_file():
            continue
        acceptance, case_sha = read(workspace, path)
        if acceptance["status"] != "accepted":
            continue
        if acceptance["schema"] != "tcad-r06-case-acceptance-v1":
            receipts[f"{case['block']}_other"] += 1
            continue
        receipts[case["block"]] += 1
        try:
            task = runs.get(acceptance["run_id"], {})
            require(task.get("collected") is True and task.get("success") is True,
                    "original run is not listed as successfully collected")
            pair, pair_sha = read(workspace, runtime / "team-readout" / task["run_id"] / "pair.json")
            rows.append(paired_candidate(
                workspace, plan_root, case, acceptance, case_sha, task, pair, pair_sha, plan_sha))
        except FileNotFoundError:
            blockers.append({"case_id": case_id, "reason": "paired reader or referenced input evidence missing"})
        except (ValueError, KeyError, ArithmeticError) as exc:
            blockers.append({"case_id": case_id, "reason": str(exc)})
    return {
        "schema": "tcad-r06-development-supervision-evidence-v1",
        "scope": "S/T development evidence, not a predictor snapshot",
        "server_observation_utc": observation["utc"], "plan_sha256": plan_sha,
        "sealed_labels_read": False, "excluded_cases": sorted(EXCLUDED),
        "accepted_receipts_by_type": dict(receipts),
        "paired_candidates_by_block": dict(Counter(row["block"] for row in rows)),
        "paired_candidates_with_recorded_primary": sum(row["source_primary_id_as_recorded"] is not None for row in rows),
        "training_eligible_candidates": sum(row["training_eligible"] is True for row in rows),
        "readout_error_classes": sorted({row["readout_observations"]["readout_error"] for row in rows}),
        "blockers": blockers, "rows": rows,
    }


def link_transport(evidence_path, index_path):
    evidence, evidence_sha = read(evidence_path.parent, evidence_path)
    index_root = index_path.parent
    index, index_sha = read(index_root, index_path)
    require(evidence["plan_sha256"] == index["plan_manifest_sha256"]
            and index["holdout_accessed"] is False, "transport index does not match the development plan")
    pools_by_condition = {}
    for shard in index["shards"]:
        manifest, _ = read(index_root, shard["manifest"], shard["sha256"])
        for pool in manifest["provenance"]["original_transport_pools"]:
            if pool["archive_receipt_verified"] is not True:
                continue
            for profile_id in DEVELOPMENT:
                group = pool["crn_group_id"]
                profile = profile_id.lower().split("-")[0]
                if ((profile in {"d0", "d3"} and group == "crn-geometry-source-d0-d3")
                        or group == f"crn-independent-{profile_id.lower()}"):
                    pools_by_condition[profile_id, pool["radiation_id"]] = pool
    links, unlinked, zero_baseline_errors_mV = [], [], []
    for row in evidence["rows"]:
        pool = pools_by_condition.get((row["profile_id"], row["radiation_id"]))
        observed = row["source_primary_id_as_recorded"]
        expected = f"{pool['task_id']}:{pool['seed']}:{row['event_id']}" if pool else None
        alias = None
        if (pool is not None and pool["task_id"].endswith("-slotfix")
                and row["transport_run_id_as_recorded"] == pool["run_id"]):
            alias = f"{pool['task_id'].removesuffix('-slotfix')}:{pool['seed']}:{row['event_id']}"
        if (pool is not None and observed is not None and observed in (expected, alias)
                and row["transport_run_id_as_recorded"] in (None, pool["run_id"])):
            links.append({"case_id": row["case_id"], "transport_run_id": pool["run_id"],
                          "source_primary_id": f"{pool['run_id']}:{row['event_id']}",
                          "transport_ledger_sha256": pool["ledger_sha256"]})
            target = row["readout_observations"]
            zero_baseline_errors_mV.append(
                1000 * (number(target["signed_read_margin_V"]) - number(target["matched_zero_margin_V"])))
        else:
            unlinked.append(row["case_id"])
    errors = zero_baseline_errors_mV
    return {
        "schema": "tcad-r06-development-source-links-v1",
        "evidence_sha256": evidence_sha, "development_export_index_sha256": index_sha,
        "basis": "original pool identity, seed and recorded event ID; no labels promoted",
        "linked_cases": len(links), "unique_linked_primaries": len({row["source_primary_id"] for row in links}),
        "source_evidence_training_eligible": evidence["training_eligible_candidates"], "sealed_labels_read": False,
        "zero_source_reference": {
            "scope": "diagnostic comparison on linked responses, no fitting and no cross-validation",
            "case_count": len(errors),
            "mae_mV": float(sum(map(abs, errors)) / len(errors)) if errors else None,
            "rmse_mV": float((sum(error ** 2 for error in errors) / len(errors)).sqrt()) if errors else None,
            "max_absolute_error_mV": float(max(map(abs, errors))) if errors else None,
        },
        "links": links, "unlinked_case_ids": unlinked,
    }


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    commands = parser.add_subparsers(dest="command", required=True)
    capture = commands.add_parser("capture")
    capture.add_argument("workspace", type=Path)
    capture.add_argument("observation", type=Path)
    link = commands.add_parser("link")
    link.add_argument("evidence", type=Path)
    link.add_argument("index", type=Path)
    args = parser.parse_args()
    document = (export(args.workspace.resolve(), args.observation) if args.command == "capture"
                else link_transport(args.evidence.resolve(), args.index.resolve()))
    json.dump(document, sys.stdout, ensure_ascii=True, indent=2, allow_nan=False)
    print()
