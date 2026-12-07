"""Export the R predictor to a sanitized, stdlib-readable JSON artifact."""
from __future__ import annotations

import argparse
import hashlib
import json
import math
import sys
from pathlib import Path


ROOT = Path(__file__).resolve().parents[2]
PREDICTOR_SRC = ROOT / "predictor" / "src"
if str(PREDICTOR_SRC) not in sys.path:
    sys.path.insert(0, str(PREDICTOR_SRC))

LOG_FEATURES = {
    "acceptor_scale",
    "donor_scale",
    "acceptor_cm3",
    "donor_cm3",
    "capacitance_fF",
    "incident_energy_MeV",
}
PUBLIC_FEATURES = (
    "gate_length_nm",
    "fin_width_nm",
    "oxide_thickness_nm",
    "junction_depth_nm",
    "acceptor_scale",
    "donor_scale",
    "capacitance_fF",
    "incident_energy_MeV",
    "direction_x",
    "direction_y",
    "direction_z",
    "generated_charge_fC",
    "deposited_energy_MeV",
    "source_duration_ns",
    "state",
    "source_off",
    "bit_x_nm",
    "bit_y_nm",
    "bit_z_nm",
)


def _plain(value):
    if hasattr(value, "detach"):
        value = value.detach().cpu().tolist()
    if isinstance(value, dict):
        return {str(k): _plain(v) for k, v in value.items()}
    if isinstance(value, (list, tuple)):
        return [_plain(v) for v in value]
    if isinstance(value, float):
        if not math.isfinite(value):
            raise ValueError("model contains a non-finite value")
        return value
    return value


def _physical_bound(name, value):
    value = float(value)
    if name in LOG_FEATURES:
        return math.exp(value)
    return value


def _feature_bounds(encoder):
    bounds = {}
    for index, name in enumerate(encoder.numeric):
        bounds[name] = {
            "low": _physical_bound(name, encoder.low[index]),
            "high": _physical_bound(name, encoder.high[index]),
            "median": _physical_bound(name, encoder.median[index]),
        }
    return bounds


def export(artifact_dir: Path, output: Path) -> dict:
    from dram_predictor.r_training import RArtifact

    artifact_dir = artifact_dir.resolve()
    artifact_json = artifact_dir / "artifact.json"
    source = json.loads(artifact_json.read_text(encoding="utf-8"))
    artifact_fingerprint = str(source["artifact_sha256"])[:12]
    artifact = RArtifact.load(artifact_dir)
    state_dict = artifact.model.state_dict()

    weights = {
        name: _plain(value)
        for name, value in state_dict.items()
        if name.startswith("network.") and (name.endswith(".weight") or name.endswith(".bias"))
    }
    cfg = artifact.config.to_dict()
    metadata = artifact.metadata
    result = {
        "version": 1,
        "type": "R",
        "config": {
            "mode": str(cfg["mode"]),
            "r_hidden": [int(v) for v in cfg["r_hidden"]],
            "residual_bins": int(cfg["residual_bins"]),
        },
        "encoder": _plain(artifact.encoder.to_dict()),
        "weights": weights,
        "response_window_ns": float(artifact.model.response_window_ns.item()),
        "output_transform": _plain(metadata.get("output_transform", {})),
        "trained_heads": list(metadata.get("trained_heads", [])),
        "sample_times_ns": _plain(metadata["sample_times_ns"]),
        "source_time_ns": metadata.get("source_time_ns"),
        "simulation_revision": metadata.get("simulation_revision"),
        "training_domains": list(metadata.get("training_domains", [])),
        "artifact_fingerprint": artifact_fingerprint,
        "feature_bounds": _feature_bounds(artifact.encoder),
    }
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(
        json.dumps(result, ensure_ascii=False, separators=(",", ":"), allow_nan=False) + "\n",
        encoding="utf-8",
    )
    return result


def verify(value):
    required = {
        "version",
        "config",
        "encoder",
        "weights",
        "response_window_ns",
        "trained_heads",
        "sample_times_ns",
        "artifact_fingerprint",
        "feature_bounds",
    }
    if set(value) < required:
        raise ValueError("portable artifact is missing required fields")
    forbidden = {
        "training_footprint",
        "stopping",
        "source_primary_ids",
        "control_ids",
        "response_ids",
        "source_control_ids",
    }
    def contains_forbidden_key(item):
        if isinstance(item, dict):
            if any(key in forbidden for key in item):
                return True
            return any(contains_forbidden_key(child) for child in item.values())
        if isinstance(item, list):
            return any(contains_forbidden_key(child) for child in item)
        return False

    if contains_forbidden_key(value):
        raise ValueError("portable artifact contains private metadata")
    if len(value["artifact_fingerprint"]) != 12:
        raise ValueError("artifact fingerprint must be 12 characters")
    for name, matrix in value["weights"].items():
        if not name.startswith("network.") or not isinstance(matrix, list):
            raise ValueError(f"invalid network tensor {name}")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--artifact", type=Path, required=True)
    parser.add_argument("--out", type=Path, required=True)
    parser.add_argument("--verify", action="store_true")
    args = parser.parse_args()
    value = export(args.artifact, args.out)
    if args.verify:
        verify(value)
    print(json.dumps({"out": str(args.out), "artifact_fingerprint": value["artifact_fingerprint"]}))


if __name__ == "__main__":
    main()
