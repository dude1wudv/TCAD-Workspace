"""Project the r0.6 AL case waits into a read-only preflight report."""
from __future__ import annotations

from collections import Counter
from hashlib import sha256
import json

from .data import DataError


REQUIREMENTS = {
    "development_snapshot": "固定开发数据快照及摘要，数据与划分均限定在开发分区。",
    "candidate_model": "固定用于本批选样的候选模型及摘要，并关联同一开发快照。",
    "selection_rule": "固定本批规则和正式选样回执，逐案绑定 case、开发构型、开发辐照、b1，"
                      "且 holdout_used=false。",
    "selected_event": "提供同一入选事件的 event_id、transport_run_id 和经哈希核对的 event_provenance。",
    "response_input": "核对 response_context 与完整 response_input_sha256。保持倍率 1，"
                      "采用计划规定的时序和源注入时间。",
    "matched_zero_control": "有同构型、同 b1、同读出协议和同 deck 版本的真实无粒子对照。",
    "scientific_acceptance": "沿原任务谱系核对运行、输入输出哈希与配对读出，并取得科学验收记录。",
    "predictor_supervision": "用已验收的原生证据生成通过 predictor 契约校验的开发响应与标签掩码，"
                             "保留来源组。只监督有真实观测的响应头，纳入概率留空，统计资格为 false。",
}


def _read(path):
    raw = path.read_bytes()
    document = json.loads(raw)
    if not isinstance(document, dict):
        raise DataError(f"Expected a JSON object in {path.name}")
    return document, sha256(raw).hexdigest()


def _index(cases):
    indexed = {row["case_id"]: row for row in cases}
    if len(indexed) != len(cases):
        raise DataError("Duplicate case IDs in r0.6 source")
    return indexed


def _readiness_context(path):
    readiness, digest = _read(path)
    if (readiness.get("simulation_revision") != "0.6"
            or readiness.get("kind") != "native_simulation"
            or readiness.get("sealed_labels_opened") is not False
            or any(readiness["conditions"].get(key) != 0
                   for key in ("profile_holdout", "radiation_holdout"))):
        raise DataError("Expected native r0.6 predictor readiness for the development partition")
    fields = ("primaries", "development_responses", "development_controls", "independent_source_groups")
    summary = {key: readiness[key] for key in fields}
    if any(type(count) is not int or count < 0 for count in summary.values()):
        raise DataError("Invalid development readiness counts")
    return {
        "sha256": digest, **summary,
        "purpose_zh": "已有开发快照的规模，仅作背景，逐案选样需另有正式回执。",
    }


def _project_case(case, row, profiles, radiations):
    if (row["block"] != "AL" or type(row["stored_bit"]) is not int or row["stored_bit"] != 1
            or row["holdout"] is not None or row["planned_scale_factor"] != 1
            or row["profile_id"] not in profiles | {None}
            or row["radiation_id"] not in radiations | {None}):
        raise DataError(f"Case-waits AL identity differs from development plan for {case['case_id']}")

    wait = row["wait"] or {}
    wait_code = wait.get("code")
    batch_id = f"b{case['batch_index']:02d}"
    if wait.get("batch_id", batch_id) != batch_id:
        raise DataError(f"Case-waits batch differs from plan for {case['case_id']}")
    admission = wait.get("staged_admission") or wait.get("admission") or {}
    attempts = [{key: attempt[key] for key in ("task_id", "run_id", "status") if key in attempt}
                for attempt in row["attempts"]]
    acceptance = row["acceptance"]
    if row["status"] == "await_acquisition":
        if (wait_code != "al_acquisition" or attempts or acceptance or admission
                or row["profile_id"] is not None or row["radiation_id"] is not None):
            raise DataError(f"Conflicting AL acquisition state for {case['case_id']}")
        selection_status = "await_acquisition"
    elif wait_code == "p2_release":
        selection_status = "await_p2_release"
    elif attempts or acceptance:
        selection_status = "attempt_recorded"
    elif admission:
        selection_status = "admission_reference_recorded"
    else:
        selection_status = "unverified"
    awaiting_acquisition = selection_status == "await_acquisition"
    return {
        "case_id": case["case_id"],
        "batch_id": batch_id,
        "status": row["status"],
        "index_state": row["index_state"],
        "wait_code": wait_code,
        "case_wait_required": wait.get("required", []),
        "selection_status": selection_status,
        "profile_id": row["profile_id"],
        "radiation_id": row["radiation_id"],
        "stored_bit": row["stored_bit"],
        "holdout": row["holdout"],
        "planned_scale_factor": row["planned_scale_factor"],
        "source_time_ns": case["source_time_ns"],
        "deck_timing_version": case["deck_timing_version"],
        "plan_training_eligible": case["training_eligible"],
        "selection_mechanism": case["selection_mechanism"],
        "inclusion_probability": case["inclusion_probability"],
        "statistics_eligible": False,
        "development_training_allowed": False,
        "missing_matching_inputs": list(REQUIREMENTS) if awaiting_acquisition else [],
        "unverified_matching_inputs": [] if awaiting_acquisition else list(REQUIREMENTS),
        "existing_evidence": {
            "p2_release_seen_in_case_waits": True if awaiting_acquisition else None,
            "admission_sha256": admission.get("sha256"),
            "attempts": attempts,
            "acceptance": {key: acceptance[key] for key in ("run_id", "status")} if acceptance else None,
            "related_transport_task_ids": [item["task_id"] for item in row["related_transport_intents"]],
        },
    }


def build_report(manifest_path, case_waits_path, development_readiness=None):
    manifest, manifest_digest = _read(manifest_path)
    waits, waits_digest = _read(case_waits_path)
    if (manifest.get("revision") != "r0.6" or waits.get("schema") != "tcad-r06-case-waits-v1"
            or waits.get("manifest_sha256") != manifest_digest):
        raise DataError("Case-waits must bind to the supplied frozen r0.6 plan SHA-256")
    planned = _index(manifest["cases"])
    indexed = _index(waits["cases"])
    if (planned.keys() != indexed.keys()
            or len(planned) != manifest["budget"]["total_cases"] or len(indexed) != waits["plan_cases"]):
        raise DataError("Case-waits must cover the entire frozen plan exactly once")
    al = {cid: case for cid, case in planned.items() if case["block"] == "AL"}
    if (len(al) != 82 or {cid for cid, row in indexed.items() if row["block"] == "AL"} != al.keys()
            or any(case["stored_bit"] != 1 or case["holdout"] is not None or case["scale_factor"] != 1
                   or case["selection_mechanism"] != "active_learning"
                   or case["inclusion_probability"] is not None or case["statistics_eligible"] is not False
                   for case in al.values())):
        raise DataError("Expected the 82 frozen r0.6 AL b1 slots for development")
    profiles = {row["id"] for row in manifest["profiles"] if row["partition"] == "development"}
    radiations = {row["id"] for row in manifest["radiations"] if row["role"] == "development"}
    cases = [_project_case(case, indexed[cid], profiles, radiations) for cid, case in al.items()]
    source = {
        "manifest_sha256": manifest_digest,
        "case_waits_sha256": waits_digest,
        "case_waits_generated_at_utc": waits["generated_at_utc"],
        "observation_utc": waits["observation_utc"],
        "observation_fresh": waits["observation_fresh"],
    }
    if development_readiness is not None:
        source["development_readiness"] = _readiness_context(development_readiness)
    return {
        "schema": "tcad-r06-al-training-evidence-v1",
        "scope": "development_preflight",
        "source": source,
        "summary": {
            "case_count": len(cases),
            "by_status": dict(Counter(case["status"] for case in cases)),
            "by_selection_status": dict(Counter(case["selection_status"] for case in cases)),
            "development_training_allowed": 0,
        },
        "boundary_zh": "逐案状态沿用所给快照。开发训练准入由原生验收和 predictor 数据检查授予。"
                       "导出只核对等待证据，封存标签保持隔离。",
        "requirements": REQUIREMENTS,
        "cases": cases,
    }
