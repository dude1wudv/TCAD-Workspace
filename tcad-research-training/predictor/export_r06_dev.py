"""Export audited r0.6 development transport without opening held-out results."""

import argparse
from collections import Counter, defaultdict
import gzip
import hashlib
import json
import math
from pathlib import Path
import re
import shlex
import subprocess
import sys
from tempfile import TemporaryDirectory


PLAN_ID = "dram-se-ddr5-lpddr5"
RADIATIONS = frozenset(("G0", "G1", "G2", "G3", "G4", "G5", "C0", "C1"))
PROFILES = frozenset(("D0-nominal", "D1-short-channel", "D2-narrow-fin", "D3-low-acceptor",
                      *(f"LHS{index:02}-development" for index in range(1, 7))))
SCHEMA = "dram-predictor-r06-development-export-v1"
TABLES = ("conditions.jsonl", "primaries.jsonl", "development.responses.jsonl",
          "development.controls.jsonl", "development.counts.jsonl")


def require(condition, message):
    if not condition:
        raise ValueError(message)


def encoded(record):
    return (json.dumps(record, separators=(",", ":"), allow_nan=False) + "\n").encode("utf-8")


def file_hash(path):
    with path.open("rb") as stream:
        return hashlib.file_digest(stream, "sha256").hexdigest()


def condition_rows(profile_ids, profiles, radiation_id, request, original_geometry):
    plane = request["source_plane"]
    direction = plane["normal_toward_device"]
    require(len(direction) == 3 and math.isclose(sum(value**2 for value in direction), 1.0),
            "Invalid original beam direction")
    sizes = original_geometry["parameters_nm"]
    for profile_id in profile_ids:
        params = profiles[profile_id]["parameters"]
        yield {
            "condition_id": f"{profile_id}:{radiation_id}", "profile_id": profile_id,
            "cohort": "development", "radiation_id": radiation_id,
            "domain": original_geometry["device_family"],
            "categories": {"particle": request["particle"],
                           "structure_family": original_geometry["construction"]},
            "features": {
                "gate_length_nm": sizes["Lgt"], "fin_width_nm": sizes["Wfin"],
                "oxide_thickness_nm": sizes["Tox"], "junction_depth_nm": sizes["Hjc"],
                "acceptor_scale": params["NA"]["value"], "donor_scale": params["ND"]["value"],
                "incident_energy_MeV": request["incident_energy_MeV"],
                **{f"direction_{axis}": value for axis, value in zip("xyz", direction)},
            },
            "source_area_cm2": plane["area_cm2"], "primary_count": request["event_count"],
        }


def read_pool(gate, cold, work, base, plan_sha, profiles, radiation, group, task, intent):
    run = intent["run_id"]
    require(re.fullmatch(r"auto-r06-[a-zA-Z0-9_-]+", run), "Invalid native run identity")
    radiation_id = radiation["id"]
    profile_ids = sorted(profile_id for profile_id, row in profiles.items() if row["crn_group_id"] == group)
    require(radiation_id in RADIATIONS and profile_ids and set(profile_ids) <= PROFILES,
            f"Unapproved development pool: {group}/{radiation_id}")
    pins = intent["input_sha256"]
    project = intent["project"]
    request = gate.read_reference(work, {"path": project + "/request.json", "sha256": pins["request.json"]})
    require(request["schema"] == "dram-se-r06-native-transport-request-v1"
            and request["manifest_sha256"] == plan_sha and request["crn_group_id"] == group
            and sorted(request["profile_ids"]) == profile_ids and request["radiation_id"] == radiation_id
            and request["particle"] == "proton"
            and (request["incident_energy_MeV"], request["theta_deg"], request["phi_deg"])
            == (radiation["energy_MeV"], radiation["theta_deg"], radiation["phi_deg"])
            and request["geometry_sha256"] == pins["geometry.json"]
            and request["uniform_source_area_sampling"] is True
            and request["retain_zero_deposition_primaries"] is True, f"Native request mismatch: {run}")
    geometry = gate.read_reference(work, {"path": project + "/geometry.json", "sha256": pins["geometry.json"]})
    if "source_geometry" in geometry:
        profile_id, = profile_ids
        source = geometry["source_geometry"]
        prefix = profile_id.split("-")[0].lower()
        approved_source = {
            f"experiments/dram-se-r06/p0-lhs-geometry-reader-r1/cache/{prefix}/source-geometry.json",
            (base / "r06-p0-lhs05-geometry-dc-r1-startup-repair1"
             / "geometry-dc-review-r1" / "source-geometry.json").relative_to(work).as_posix(),
        }
        require(profile_id.startswith("LHS") and geometry["profile_id"] == profile_id
                and source["path"] in approved_source,
                f"Unapproved source geometry: {run}")
        geometry = gate.read_reference(work, source)

    candidates = [base / "month-one-natural-r1" / run / "ledger", base / "transport-ledgers" / run]
    if (group, radiation_id) == ("crn-geometry-source-d0-d3", "G1"):
        candidates.append(base / "r06-d0-d3-g1-primary-ledger-r1")
    audit_path = next((path / "audit.json" for path in candidates if (path / "audit.json").is_file()), None)
    require(audit_path is not None, f"Missing development ledger: {run}")
    audit_path = gate.path_at(work, audit_path.relative_to(work).as_posix())
    audit_bytes = audit_path.read_bytes()
    audit = json.loads(audit_bytes)
    require(audit["schema"] == "tcad-r06-transport-primary-ledger-audit-v1"
            and audit["artifact_role"] == "development_transport_ledger_audit"
            and audit["statistics_eligible"] is False and audit["transport_run_id"] == run
            and audit["development_pool"] == {"manifest_sha256": plan_sha, "crn_group_id": group,
                                               "radiation_id": radiation_id, "profile_ids": profile_ids}
            and audit["input_sha256"] == pins and audit["seed"] == request["seed"]
            and audit["native_request_id"] == request["id"]
            and audit["source_area_cm2"] == request["source_plane"]["area_cm2"],
            f"Development audit mismatch: {run}")
    operation_path = audit["operation"]["path"]
    operation_root = re.escape((base.parent / "cloud-benchmark").relative_to(work).as_posix())
    require(re.fullmatch(
        rf"{operation_root}/[^/]+/dram-see-v4/transport-probe/operations/{re.escape(run)}/operation\.json",
        operation_path), f"Unapproved original operation locator: {run}")
    operation_file = gate.path_at(work, operation_path)
    operation = gate.read_reference(work, audit["operation"])
    require(cold.verify_cold(operation_file, operation)
            and operation["archive_sha256"] == audit["archive_sha256"],
            f"Original archive receipt mismatch: {run}")
    cold_receipt = gate.read(operation_file.with_name(cold.RECEIPT))
    ledger_hash = audit["event_deposition_sha256"]
    require(cold_receipt["primary_ledger_sha256"] == ledger_hash, f"Cold ledger binding mismatch: {run}")
    ledger_file = gate.path_at(work, (audit_path.parent / "event-deposition.json").relative_to(work).as_posix())
    ledger = gate.read_reference(work, {"path": ledger_file.relative_to(work).as_posix(), "sha256": ledger_hash})
    counts = audit["ledger_audit"]
    require(len(ledger) == counts["primary_count"] == request["event_count"] == 100000,
            f"Incomplete native primary pool: {run}")
    energies = [None] * len(ledger)
    for event in ledger:
        native_id = event["event_id"]
        event_id = int(native_id)
        energy = event["deposition_energy_eV"]
        require(str(event_id) == native_id and 0 <= event_id < len(energies) and energies[event_id] is None
                and type(energy) in (int, float) and math.isfinite(energy) and energy >= 0,
                f"Invalid or duplicate native event: {run}:{native_id}")
        energies[event_id] = energy
    require(energies.count(0) == counts["zero_si_ionizing_count"], f"Zero-deposition count mismatch: {run}")
    return {
        "pool": [group, radiation_id],
        "conditions": list(condition_rows(profile_ids, profiles, radiation_id, request, geometry)),
        "source": {"task_id": task, "run_id": run, "operation_sha256": audit["operation"]["sha256"],
                   "input_sha256": pins, "archive_sha256": audit["archive_sha256"],
                   "audit_sha256": hashlib.sha256(audit_bytes).hexdigest(), "ledger_sha256": ledger_hash,
                   "archive_receipt_verified": True, "seed": request["seed"],
                   "zero_si_ionizing_count": counts["zero_si_ionizing_count"]},
        "deposition_eV_by_event": energies,
    }


def collect(runtime, policy_file, ledger_root, output):
    sys.path.insert(0, str(runtime))
    import geant4_archive as cold
    import r06_gate as gate

    policy = gate.read(policy_file)
    work = Path(policy["workspace"]).resolve()
    contract = gate.read_reference(work, policy["scientific_gate"]["contract"])
    plan_ref = contract["manifest"]
    plan = gate.read_reference(work, plan_ref)
    require(plan["plan_id"] == PLAN_ID and plan["revision"] == "r0.6", "Wrong frozen plan")
    profiles = {row["id"]: row for row in plan["profiles"] if row["partition"] == "development"}
    radiations = {row["id"]: row for row in plan["radiations"] if row["role"] == "development"}
    require(profiles.keys() == PROFILES and radiations.keys() == RADIATIONS, "Development allowlist changed")
    groups = {row["crn_group_id"] for row in profiles.values()}
    expected = {(group, radiation) for group in groups for radiation in radiations}
    state = Path(policy["state_dir"])
    intents = gate.read(state / "runtime.json")["intents"]
    observation = gate.read(state / "observation.json")
    rows = observation["runs"]
    observed = {row["run_id"]: row for row in (rows.values() if isinstance(rows, dict) else rows)
                if row.get("run_id")}
    eligible = {}
    for task, intent in intents.items():
        admission = intent.get("scientific_admission") or {}
        pool = tuple(admission.get("pool") or ())
        if pool not in expected or intent.get("backend") != "geant4":
            continue
        row = observed.get(intent.get("run_id"), {})
        if row.get("status") != "succeeded" or row.get("collected") is not True:
            continue
        require(pool not in eligible and admission["manifest_sha256"] == plan_ref["sha256"]
                and admission["scope"] == "transport_pool", f"Ambiguous original transport: {pool}")
        eligible[pool] = task, intent
    require(eligible.keys() == expected, f"Missing development collections: {sorted(expected - eligible.keys())}")
    base = (work / ledger_root).resolve()
    require(base.is_relative_to(work) and base != work, "Transport ledger root must be inside the workspace")
    output.write(encoded({"schema": SCHEMA, "plan_manifest_sha256": plan_ref["sha256"],
                          "observation_utc": observation["utc"], "expected_pools": sorted(expected)}))
    for (group, radiation), (task, intent) in sorted(eligible.items()):
        output.write(encoded(read_pool(gate, cold, work, base, plan_ref["sha256"], profiles,
                                       radiations[radiation], group, task, intent)))


def build_shard(folder, output_info, pools):
    from dram_predictor.data import Snapshot

    folder.mkdir()
    conditions = []
    sources = []
    condition_ids = set()
    primary_rows = 0
    unique_primary_count = 0
    zero_primary_count = 0
    with (folder / TABLES[1]).open("xb") as stream:
        for pool in pools:
            group, radiation = pool["pool"]
            source = pool["source"]
            energies = pool["deposition_eV_by_event"]
            require(source["archive_receipt_verified"] is True and energies, "Unverified source or empty pool")
            unique_primary_count += len(energies)
            zero_primary_count += energies.count(0)
            require(energies.count(0) == source["zero_si_ionizing_count"], "Pool zero-deposition count changed")
            sources.append({"crn_group_id": group, "radiation_id": radiation, **source})
            for row in pool["conditions"]:
                condition_id = row["condition_id"]
                require(row["cohort"] == "development" and row["profile_id"] in PROFILES
                        and row["radiation_id"] == radiation and radiation in RADIATIONS
                        and condition_id == f"{row['profile_id']}:{radiation}"
                        and condition_id not in condition_ids and row["primary_count"] == len(energies),
                        "Invalid development condition or pool size")
                condition_ids.add(condition_id)
                conditions.append(row)
                for event_id, energy in enumerate(energies):
                    require(type(energy) in (float, int) and math.isfinite(energy) and energy >= 0,
                            "Invalid native deposition energy")
                    source_id = f"{source['run_id']}:{event_id}"
                    stream.write(encoded({
                        "primary_id": f"{condition_id}:{event_id}", "condition_id": condition_id,
                        "source_primary_id": source_id, "source_hash": source["ledger_sha256"],
                        "pool_member": True, "source_off": None, "source_features": None,
                        "transport": {"ionizing_si_MeV": energy / 1e6},
                    }))
                    primary_rows += 1
    with (folder / TABLES[0]).open("xb") as stream:
        stream.writelines(encoded(row) for row in conditions)
    for name in TABLES[2:]:
        (folder / name).touch(exist_ok=False)
    manifest = {
        "schema_version": 1, "plan_id": PLAN_ID, "simulation_revision": "0.6",
        "kind": "native_simulation", "data_stage": "transport_only", "sample_times_ns": None,
        "conditions_file": TABLES[0], "primaries_file": TABLES[1], "sealed": {},
        "development": dict(zip(("responses_file", "controls_file", "counts_file"), TABLES[2:])),
        "files_sha256": {name: file_hash(folder / name) for name in TABLES},
        "provenance": {**output_info, "holdout_accessed": False, "original_transport_pools": sources},
    }
    path = folder / "manifest.json"
    path.write_bytes(encoded(manifest))
    snapshot = Snapshot.load(path)
    require(snapshot.development_conditions == snapshot.conditions.keys()
            and len(snapshot.primaries) == primary_rows, "Reloaded snapshot differs from export")
    return {
        "manifest": f"{folder.name}/manifest.json", "sha256": file_hash(path),
        "pool_count": len(sources), "condition_count": len(conditions), "primary_rows": primary_rows,
        "unique_source_primaries": unique_primary_count, "zero_si_ionizing_primaries": zero_primary_count,
    }


def build_export(stream, output):
    header = json.loads(stream.readline())
    require(header["schema"] == SCHEMA, "Unsupported development export stream")
    expected = {tuple(pool) for pool in header.pop("expected_pools")}
    require(len(expected) == 72 and {rad for _, rad in expected} == RADIATIONS
            and len({group for group, _ in expected}) == 9, "Unexpected development pool coverage")
    group_rows = defaultdict(list)
    seen_pools, seen_runs = set(), set()
    exposures = Counter()
    for line in stream:
        pool = json.loads(line)
        key = tuple(pool["pool"])
        run = pool["source"]["run_id"]
        require(key in expected - seen_pools and run not in seen_runs
                and len(pool["deposition_eV_by_event"]) == 100000, "Unexpected or duplicate original pool/run")
        seen_pools.add(key)
        seen_runs.add(run)
        for row in pool["conditions"]:
            exposures[row["profile_id"], key[1]] += 1
        group_rows[key[0]].append(pool)
    require(seen_pools == expected
            and exposures == Counter({(profile, rad): 1 for profile in PROFILES for rad in RADIATIONS}),
            "Development export coverage differs from the frozen design")
    shards = []
    for index, (group, rows) in enumerate(sorted(group_rows.items()), start=1):
        shards.append({"crn_group_id": group, **build_shard(output / f"pool-group-{index:02}", header, rows)})
        print(f"verified development shard {index}/{len(group_rows)}", file=sys.stderr, flush=True)
    totals = {key: sum(row[key] for row in shards) for key in (
        "pool_count", "condition_count", "primary_rows", "unique_source_primaries", "zero_si_ionizing_primaries")}
    (output / "export_manifest.json").write_bytes(encoded({
        **header, **totals, "data_stage": "transport_only", "holdout_accessed": False,
        "R_ready": False, "F_ready": False, "shards": shards,
    }))


def pull(args):
    output = args.out.resolve()
    allowed = Path(__file__).resolve().parent / "snapshots"
    require(output.is_relative_to(allowed) and output != allowed and not output.exists(),
            "Output must be a new directory inside predictor/snapshots")
    output.parent.mkdir(parents=True, exist_ok=True)
    remote = shlex.join(["runuser", "-u", "tcad", "--", args.remote_python, "-B", "-", "collect",
                         "--runtime", args.runtime, "--policy", args.policy,
                         "--ledger-root", args.ledger_root])
    with TemporaryDirectory(prefix=".r06-export-", dir=output.parent) as folder:
        temporary = Path(folder)
        capture = temporary / "capture.jsonl.gz"
        with Path(__file__).open("rb") as source, capture.open("xb") as destination:
            subprocess.run(["ssh", "-o", "BatchMode=yes", "-o", "ConnectTimeout=12", "--",
                            args.ssh_target, remote], stdin=source, stdout=destination, check=True)
        staged = temporary / "export"
        staged.mkdir()
        with gzip.open(capture, "rb") as stream:
            build_export(stream, staged)
        staged.rename(output)
    print(output / "export_manifest.json")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    commands = parser.add_subparsers(dest="command", required=True)
    for name in ("collect", "pull"):
        command = commands.add_parser(name)
        command.add_argument("--runtime", required=True)
        command.add_argument("--policy", required=True)
        command.add_argument("--ledger-root", required=True)
        if name == "pull":
            command.add_argument("--ssh-target", required=True)
            command.add_argument("--remote-python", required=True)
            command.add_argument("--out", type=Path, required=True)
    args = parser.parse_args()
    if args.command == "pull":
        pull(args)
    else:
        with gzip.GzipFile(fileobj=sys.stdout.buffer, mode="wb", compresslevel=3, mtime=0) as stream:
            collect(args.runtime, args.policy, args.ledger_root, stream)


if __name__ == "__main__":
    main()
