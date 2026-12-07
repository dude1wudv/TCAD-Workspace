import argparse
import json
import math
import re
from decimal import Decimal
from pathlib import Path


ARCHIVE_ID = "WHR-01"
ARCHIVE_HREF = f"/desk/api/v1/archives/{ARCHIVE_ID}"
AL_EVIDENCE_ID = "r06-al-training"
AL_EVIDENCE_SCHEMA = "tcad-r06-al-training-evidence-v1"
AL_EVIDENCE_PATH = f"evidence/{AL_EVIDENCE_ID}.json"
AL_CASE_ID = re.compile(r"r06-al-b[0-9]{2}-p[0-9]{3}-b[01]")
TRACE_PATH = Path(__file__).resolve().parents[1] / "waveform.js"
COLUMNS = ("time_ns", "bl_v", "sn1_v", "sn2_v")
PROTOCOL = (
    (10, "SN2 写低"),
    (18, "SN1 写低"),
    (18.1, "释放写入"),
    (18.2, "保持起点候选"),
    (30, "隔离驱动"),
    (31.9, "SN1 读出"),
    (35, "瞬态结束"),
)


def load_al_training_evidence(path):
    evidence = json.loads(path.read_text(encoding="utf-8"))
    required_fields = {"schema", "scope", "source", "summary", "requirements", "cases"}
    if (
        not isinstance(evidence, dict)
        or not required_fields <= evidence.keys() <= required_fields | {"boundary_zh"}
        or evidence["schema"] != AL_EVIDENCE_SCHEMA
        or evidence["scope"] != "development_preflight"
    ):
        raise ValueError("Expected the desk AL training evidence export")

    cases = evidence["cases"]
    summary = evidence["summary"]
    if (
        not isinstance(cases, list) or len(cases) != 82
        or not isinstance(summary, dict)
        or not {"case_count", "development_training_allowed", "by_status", "by_selection_status"} <= summary.keys()
        or summary["case_count"] != len(cases)
        or summary["development_training_allowed"] != 0
    ):
        raise ValueError("Expected an AL preflight summary for 82 cases with no training allowed")

    case_fields = {
        "case_id", "status", "index_state", "selection_status", "development_training_allowed",
        "statistics_eligible", "missing_matching_inputs", "unverified_matching_inputs", "existing_evidence",
    }
    case_ids = set()
    for case in cases:
        if not isinstance(case, dict) or not case_fields <= case.keys():
            raise ValueError("Missing fields in an AL training evidence case")
        case_id = case["case_id"]
        if not isinstance(case_id, str) or not AL_CASE_ID.fullmatch(case_id) or case_id in case_ids:
            raise ValueError("Expected 82 unique r06 AL case IDs")
        if case["development_training_allowed"] is not False or case["statistics_eligible"] is not False:
            raise ValueError("AL preflight cases must be ineligible for training and statistics")
        case_ids.add(case_id)
    return evidence


def build(output, al_training_evidence=None):
    wrapper = "window.WHR_TRACE="
    content = TRACE_PATH.read_text(encoding="utf-8").strip()
    if not content.startswith(wrapper) or not content.endswith(";"):
        raise ValueError("Unexpected waveform.js format")
    trace = json.loads(content[len(wrapper):-1])
    samples = trace["samples"]
    if trace["alias"] != ARCHIVE_ID or len(samples) != 620:
        raise ValueError("Unexpected WHR-01 waveform identity or sample count")
    if any(
        len(row) != len(COLUMNS)
        or not all(type(value) in (int, float) and math.isfinite(value) for value in row)
        for row in samples
    ) or any(left[0] >= right[0] for left, right in zip(samples, samples[1:])):
        raise ValueError("Invalid WHR-01 waveform samples")

    saved_point = next((row for row in samples if row[0] == 31.9), None)
    if saved_point is None or saved_point[1] != 0.556458126540221:
        raise ValueError("Unexpected WHR-01 saved read point")
    read_point = dict(zip(COLUMNS, saved_point))
    read_point.update(
        reference_v=0.6,
        margin_v=float(Decimal("0.6") - Decimal(str(read_point["bl_v"]))),
        sample_kind="saved_point",
    )

    identity = {"version": 1, "archive_id": ARCHIVE_ID}
    conditions = {"device": "D2", "stored_state": "b0", "source": "zero"}
    archive_path = f"archives/{ARCHIVE_ID}"
    responses = {
        "catalog.json": {
            "version": 1,
            "mode": "archive_preview",
            "archive_ids": [ARCHIVE_ID],
            "datasets": [],
            "models": [],
            "prediction_enabled": False,
            "archives": [{"archive_id": ARCHIVE_ID, **conditions, "href": ARCHIVE_HREF}],
        },
        f"{archive_path}.json": {
            **identity,
            **conditions,
            "evidence_kind": "archived_diagnostic",
            "read_point": read_point,
            "protocol_href": f"{ARCHIVE_HREF}/protocol",
            "waveform_href": f"{ARCHIVE_HREF}/waveform",
        },
        f"{archive_path}/protocol.json": {
            **identity,
            "events": [{"time_ns": time, "operation": operation} for time, operation in PROTOCOL],
        },
        f"{archive_path}/waveform.json": {**identity, "columns": COLUMNS, "samples": samples},
    }
    if al_training_evidence is not None:
        responses[AL_EVIDENCE_PATH] = load_al_training_evidence(al_training_evidence)
        responses["catalog.json"]["evidence"] = [{
            "evidence_id": AL_EVIDENCE_ID,
            "schema": AL_EVIDENCE_SCHEMA,
            "href": f"/desk/api/v1/evidence/{AL_EVIDENCE_ID}",
        }]

    documents = {
        filename: json.dumps(response, ensure_ascii=False, separators=(",", ":"), allow_nan=False) + "\n"
        for filename, response in responses.items()
    }
    if al_training_evidence is None:
        (output / AL_EVIDENCE_PATH).unlink(missing_ok=True)
    for filename, document in documents.items():
        target = output / filename
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(document, encoding="utf-8")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Build the read-only research desk API snapshots.")
    parser.add_argument("output", type=Path)
    parser.add_argument("--al-training-evidence", type=Path, metavar="JSON")
    args = parser.parse_args()
    build(args.output, args.al_training_evidence)
