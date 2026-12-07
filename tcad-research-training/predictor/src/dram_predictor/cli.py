"""Explicit offline commands; preparation never starts fitting or simulation."""
from __future__ import annotations

import argparse
import json
from pathlib import Path
import sys

from .config import Config
from .data import DataError, Snapshot, file_hash, read_json, write_json


def parser():
    result = argparse.ArgumentParser(prog="dram-predictor",
        description="Offline r0.4/r0.6 DRAM R/A/F pipeline.")
    commands = result.add_subparsers(dest="command", required=True)
    for name in ("inspect", "prepare", "ingest", "import-r04"):
        command = commands.add_parser(name)
        command.add_argument("manifest", type=Path)
        command.add_argument("--out", type=Path, required=name in {"prepare", "ingest", "import-r04"})
    command = commands.add_parser("train",
        help="dry preparation by default; --execute explicitly requests fitting")
    command.add_argument("manifest", type=Path)
    command.add_argument("--prepared", type=Path, help="directory containing frozen splits.json")
    command.add_argument("--out", type=Path)
    command.add_argument("--config", type=Path, help="Config JSON or selected.json from search")
    command.add_argument("--stage", choices=("cv", "search", "final", "ablations", "tree-baselines"),
                         default="cv")
    command.add_argument("--execute", action="store_true", help="explicitly perform the requested fit")
    command = commands.add_parser("evaluate-responses", help="fit and compare continuous R baselines on frozen folds")
    command.add_argument("manifest", type=Path)
    command.add_argument("--prepared", type=Path, required=True, help="directory containing frozen splits.json")
    command.add_argument("--config", type=Path, required=True, help="Config JSON or selected.json from search")
    command.add_argument("--out", type=Path, required=True, help="new JSON report")
    command = commands.add_parser("summarize-irradiation", help="recompute DDR5 metrics by exposure")
    command.add_argument("csv", type=Path)
    command.add_argument("--confidence", type=float, default=0.95)
    command.add_argument("--synthetic", action="store_true", help="mark a test or demonstration CSV")
    command.add_argument("--out", type=Path, required=True, help="new JSON report")
    command = commands.add_parser("export-r06-al-evidence", help="report AL development training prerequisites")
    command.add_argument("manifest", type=Path, help="frozen r0.6 case plan")
    command.add_argument("case_waits", type=Path, help="native case-waits.json snapshot")
    command.add_argument("--development-readiness", type=Path, help="optional predictor readiness.json for context")
    command.add_argument("--out", type=Path, required=True, help="new JSON evidence report")
    command = commands.add_parser("estimate-r06-cross-section", help="evaluate a verified frozen probability draw")
    command.add_argument("selection", type=Path)
    command.add_argument("case_draw_map", type=Path)
    command.add_argument("labels", type=Path, help="JSON array of accepted label records")
    command.add_argument("--stored-bit", choices=(0, 1), type=int, required=True)
    command.add_argument("--selection-sha256", required=True, help="canonical digest pinned by independent admission")
    command.add_argument("--area-normalization-verified", action="store_true",
                         help="attest that the frozen source area and illumination have been verified")
    command.add_argument("--allow-incomplete", action="store_true", help="report missing-label bounds")
    command.add_argument("--confidence", type=float, default=0.95)
    command.add_argument("--synthetic", action="store_true", help="mark a test or demonstration draw")
    command.add_argument("--out", type=Path, required=True, help="new JSON report")
    for name in ("predict-f", "predict-r"):
        command = commands.add_parser(name)
        command.add_argument("artifact", type=Path)
        command.add_argument("inputs", type=Path)
        command.add_argument("--out", type=Path, required=True)
    return result


def _write_new_report(path, result):
    payload = json.dumps(result, ensure_ascii=False, indent=2, allow_nan=False)
    path.parent.mkdir(parents=True, exist_ok=True)
    with path.open("x", encoding="utf-8") as output:
        output.write(payload + "\n")


def main(argv=None):
    args = parser().parse_args(argv)
    try:
        if args.command == "import-r04":
            from .r04_transport import build_transport_snapshot
            result = build_transport_snapshot(args.manifest, args.out)
        elif args.command == "ingest":
            from .ingest import build_snapshot
            result = {"manifest": str(build_snapshot(args.manifest, args.out)),
                      "training_started": False}
        elif args.command == "evaluate-responses":
            from .response_audit import evaluate_responses
            if args.out.exists():
                raise DataError("Response audit output already exists")
            values = read_json(args.config)
            config = Config.from_dict(values.get("config", values))
            snapshot = Snapshot.load(args.manifest)
            audit = evaluate_responses(snapshot, config, split_path=args.prepared / "splits.json")
            audit["manifest_sha256"] = file_hash(args.manifest)
            audit["config_sha256"] = file_hash(args.config)
            _write_new_report(args.out, audit)
            result = {"report": str(args.out), "kind": audit["kind"], "scope": audit["scope"],
                      "response_rows": audit["response_rows"], "sealed_labels_read": False}
        elif args.command == "summarize-irradiation":
            from .irradiation import summarize_exposures
            if args.out.exists():
                raise DataError("Irradiation report output already exists")
            summary = summarize_exposures(args.csv, confidence=args.confidence)
            summary["kind"] = "synthetic_fixture" if args.synthetic else "provided_exposure_csv"
            _write_new_report(args.out, summary)
            result = {"report": str(args.out), "kind": summary["kind"],
                      "exposures": len(summary["exposures"]), "training_started": False}
        elif args.command == "export-r06-al-evidence":
            from .al_evidence import build_report
            report = build_report(args.manifest, args.case_waits, args.development_readiness)
            _write_new_report(args.out, report)
            result = {"report": str(args.out), **report["summary"], "training_started": False}
        elif args.command == "estimate-r06-cross-section":
            from .aggregation import estimate_r06_cross_section
            if args.out.exists():
                raise DataError("Cross-section report output already exists")
            estimate = estimate_r06_cross_section(
                read_json(args.selection), read_json(args.case_draw_map), read_json(args.labels),
                stored_bit=args.stored_bit, expected_selection_sha256=args.selection_sha256,
                area_normalization_validated=args.area_normalization_verified,
                allow_incomplete=args.allow_incomplete, confidence=args.confidence,
            )
            estimate["kind"] = "synthetic_fixture" if args.synthetic else "provided_frozen_sample"
            _write_new_report(args.out, estimate)
            result = {"report": str(args.out), "kind": estimate["kind"],
                      "statistics_eligible": estimate["statistics_eligible"],
                      "accepted_primary_count": estimate["accepted_primary_count"],
                      "missing_accepted_primary_count": estimate["missing_accepted_primary_count"]}
        elif args.command in {"predict-f", "predict-r"}:
            if args.out.exists():
                raise DataError("Prediction output already exists; preserve the frozen result")
            payload = read_json(args.inputs)
            if args.command == "predict-f":
                from .f_training import FArtifact
                from .aggregation import mix_cross_sections, rate_from_flux
                model = FArtifact.load(args.artifact)
                predictions = model.predict(payload["conditions"])
                weights = payload.get("state_weights")
                result = {"predictions": predictions, "sigma_unit": "cm2/bit",
                          "model_derived": True, "training_started": False}
                sigma = [r["sigma_cm2_per_bit"] for r in predictions]
                if weights is not None and all(all(v is not None for v in row) for row in sigma):
                    result["mixed_sigma_cm2_per_bit"] = [mix_cross_sections(s, weights) for s in sigma]
                    result["rate_errors_per_bit_second"] = rate_from_flux(
                        sigma, weights, payload.get("integrated_flux_by_bin"))
            else:
                from .r_training import RArtifact
                result = {"predictions": RArtifact.load(args.artifact).predict_samples(payload["samples"]),
                          "training_started": False}
            write_json(args.out, result)
        else:
            from .pipeline import prepare, readiness, frozen_folds, cross_validate, run_search, fit_final
            snapshot = Snapshot.load(args.manifest)
            if args.command == "inspect":
                result = readiness(snapshot)
                if args.out:
                    if args.out.exists():
                        raise DataError("Inspect output already exists")
                    write_json(args.out, result)
            elif args.command == "prepare":
                result = prepare(snapshot, args.out)
            elif not args.execute:
                result = {**readiness(snapshot), "requested_stage": args.stage,
                          "message": "Dry preparation only. No optimizer or solver was started."}
            else:
                if not args.prepared or not args.out:
                    raise DataError("Execution requires --prepared and a new --out directory")
                split_path = args.prepared / "splits.json"
                if args.stage != "tree-baselines":
                    frozen_folds(snapshot.view(snapshot.development_conditions), split_path)
                values = read_json(args.config) if args.config else {}
                config = Config.from_dict(values.get("config", values))
                if args.stage == "search":
                    result = run_search(snapshot, config, args.out, split_path=split_path)
                elif args.stage == "final":
                    result = fit_final(snapshot, config, args.out)
                elif args.stage == "tree-baselines":
                    from .baselines import tree_baselines
                    if args.out.exists():
                        raise DataError("Tree baseline output already exists")
                    result = tree_baselines(snapshot, config, split_path=split_path)
                    args.out.mkdir(parents=True, exist_ok=False)
                    write_json(args.out / "tree_baselines.json", result)
                elif args.stage == "ablations":
                    from .baselines import ablations
                    args.out.mkdir(parents=True, exist_ok=False)
                    result = ablations(snapshot, config, split_path=split_path,
                                       cache_dir=args.out / "cache")
                    write_json(args.out / "ablations.json", result)
                else:
                    args.out.mkdir(parents=True, exist_ok=False)
                    result = cross_validate(snapshot, config, cache_dir=args.out / "cache",
                                            split_path=split_path)
                    write_json(args.out / "development_cv.json", result)
        print(json.dumps(result, ensure_ascii=False, indent=2, allow_nan=False))
        return 0
    except (DataError, ValueError, OSError, KeyError) as exc:
        print(json.dumps({"status": "error", "reason": str(exc)}, ensure_ascii=False), file=sys.stderr)
        return 2


if __name__ == "__main__":
    raise SystemExit(main())
