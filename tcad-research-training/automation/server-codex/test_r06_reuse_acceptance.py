"""Offline tests for formal zero-source reuse and supply reservations."""

import hashlib
import importlib.util
import json
from pathlib import Path
import sys
import tempfile
from types import ModuleType
import unittest
from unittest.mock import Mock, patch


HERE = Path(__file__).resolve().parent
DRAW_FILES = {"frame": "frame", "selection": "selection", "case_draw_map": "case_draw_map"}


def load(name):
    spec = importlib.util.spec_from_file_location(name, HERE / f"{name}.py")
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def stand_in(name, **attributes):
    module = ModuleType(name)
    vars(module).update(attributes)
    return module


class ReuseAcceptanceTests(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.work = Path(temp.name).resolve()
        self.gate = load("r06_gate")
        self.draw = stand_in(
            "month_one_draw", DRAW_FILES=DRAW_FILES, _submitted_draws=Mock(),
            _frozen_draw=Mock(), reuse_references=Mock(return_value=[]),
            recipes=Mock(return_value=([], {})),
        )
        self.response = stand_in(
            "month_one_response", _frozen_control=Mock(), deferred_zero_receipt=Mock(),
            claimed_cases=Mock(return_value=set()), zero_reuse_cases=Mock(return_value=(set(), {})),
            prepare=Mock(return_value=([], {})),
        )
        self.wave = stand_in(
            "month_one_wave", ANCHORS={"D0-nominal"}, prepare_entries=Mock(),
            _install=Mock(side_effect=AssertionError("unexpected native install")),
            _json_bytes=Mock(side_effect=AssertionError("unexpected native draft")),
            _reference=Mock(side_effect=AssertionError("unexpected native draft")),
        )
        scheduler = stand_in(
            "scheduler_supply", INVALID=(OSError, ValueError, KeyError, TypeError, AttributeError),
            _queue=Mock(side_effect=lambda gate, path: (None, gate.read(path))),
            read_proposal=lambda work, gate, reference: gate.read_reference(work, reference),
        )
        with patch.dict(sys.modules, {module.__name__: module
                                      for module in (self.draw, self.response, self.wave, scheduler)}):
            self.reuse = load("r06_reuse_acceptance")
            with patch.dict(sys.modules, {"r06_reuse_acceptance": self.reuse,
                                          "month_one_transport": load("month_one_transport")}):
                self.supply = load("month_one_supply")

        self.case_id = "r06-s-lhs01-g0-b1"
        self.blocked_id = "r06-s-lhs01-g1-b1"
        self.profile = "LHS01-development"
        condition = {"profile_id": self.profile, "radiation_id": "G0"}
        self.case = dict(condition, case_id=self.case_id, block="S", stored_bit=1, holdout=None,
                         statistics_intent=True, source_time_ns=22.0,
                         deck_timing_version="r06-hold-window-v1", crn_group_id="crn-lhs01")
        self.manifest = {
            "cases": [self.case, dict(self.case, case_id=self.blocked_id, radiation_id="G1")],
            "profiles": [{"id": self.profile, "partition": "development"}],
            "radiations": [{"id": "G0"}, {"id": "G1"}],
        }
        manifest_ref = self.save("manifest.json", self.manifest)
        manifest_sha = manifest_ref["sha256"]
        self.contract = {
            "manifest": manifest_ref,
            "authority": self.save("authority.json", {"approved": True}),
            "production_admissions_dir": "gate/production",
        }
        task, run_id, event_id = "r06-lhs01-g0-transport", "run-transport-original", "event-27"
        input_sha = {"transport_l08.cc": "a" * 64}
        self.intents = {task: {"backend": "geant4", "run_id": run_id, "input_sha256": input_sha}}
        mesh_sha = "b" * 64
        geometry = self.save("geometry.json", {
            "status": "passed", "profile_id": self.profile, "region_and_material_identity_matches": True,
            "native_mesh_sha256": mesh_sha,
        })
        self.navigation = self.save("navigation.json", {
            "schema": "tcad-r06-lhs-native-navigation-v1", "geant4": "10.7.3", "primaries": 0,
            "pools": {task: dict(condition, status="passed", input_sha256=input_sha, geometry_audit=geometry)},
        })
        zero_source = self.save("zero-source.json", {"source": 0})
        source = {
            "profile_id": self.profile, "scale_factor": 1, "pair_creation_energy_eV": "3.6",
            "lhs_native_navigation": self.navigation, "zero_source": zero_source,
            "native_mesh_review": geometry, "mesh_sha256": mesh_sha,
        }
        context = self.save("context.json", {
            **condition, "frozen": True, "manifest_sha256": manifest_sha, "source_time_ns": 22.0,
            "deck_timing_version": "r06-hold-window-v1", "electrical": {"stored_bit": 1},
            "source_mapping": self.save("source.json", source),
        })
        control_task = "r06-p0-lhs01-zero-b1"
        native_manifest = self.save("native-manifest.json", {"task_id": control_task})
        control_inputs = {"cell_msh.tdr": mesh_sha, "nodal-source.dat": zero_source["sha256"]}
        native_zero = self.save("native-zero.json", {
            "task_id": control_task, "native_manifest": native_manifest, "input_sha256": control_inputs,
        })
        self.response._frozen_control.return_value = {
            "matched_control_collected": True, "original_task_id": control_task,
            "original_manifest": native_manifest, "input_sha256": control_inputs,
        }
        archive_sha = "c" * 64
        deposition_sha = "e" * 64
        operation = self.save("operation.json", {
            "label": run_id, "input_sha256": input_sha, "archive_sha256": archive_sha,
            "origin": "native_pipeline", "synthetic": False,
            "remote_exit_code": 0, "operation_task_exit_code": 0,
            "collection_verified": True, "parallel_slot_released": True,
        })
        audit = self.save("ledger-audit.json", {
            "executed_task_id": task, "operation": operation, "response_context_sha256": context["sha256"],
            "transport_run_id": run_id, "input_sha256": input_sha, "archive_sha256": archive_sha,
            "event_deposition_sha256": deposition_sha,
            "development_pool": {"manifest_sha256": manifest_sha, "radiation_id": "G0",
                                 "profile_ids": [self.profile]},
        })
        frame = self.save("frame.json", {"event_ids": [event_id]})
        selection_sha = "d" * 64
        draw = {"event_id": event_id, "stored_bit": 1}
        selection = self.save("selection.json", {
            "selection_sha256": selection_sha, "condition": condition, "transport_run_id": run_id,
            "response_context_sha256": context["sha256"], "frame_sha256": frame["sha256"],
            "design": {"q": 1, "b0_count": 0, "method": "stratified",
                        "python_version": sys.version.split()[0]},
            "draws": [dict(draw, deposition_energy_eV=0, inclusion_probability=0.25)],
        })
        case_draw_map = self.save("case-draw-map.json", {
            **condition, "block": "S", "manifest_sha256": manifest_sha, "selection_sha256": selection_sha,
            "schema": "tcad-r06-cell-case-binding-v1", "plan_id": self.gate.PLAN,
            "revision": self.gate.REVISION, "owner": self.gate.OWNER,
            "case_draws": [dict(draw, case_id=self.case_id)],
        })
        sampling = {"frame": frame, "selection": selection, "case_draw_map": case_draw_map}
        self.submitted_draw = {"run_id": run_id}
        self.draw._submitted_draws.return_value = {("S", self.profile, "G0"): self.submitted_draw}
        self.draw._frozen_draw.return_value = sampling
        event_package = self.save("event-package.json", {
            "schema": "tcad-r06-development-draw-event-package-v1", "condition": condition, "block": "S",
            "primary_ledger_audit": audit, "operation": operation, "transport_run_id": run_id,
            "transport_archive_sha256": archive_sha, "event_deposition_sha256": deposition_sha,
            "frozen_draw_files": sampling,
            "selection_sha256": selection_sha,
            "events": [{
                "event_id": event_id, "native_silicon_ionizing_energy_eV": "0", "positive_silicon_steps": 0,
                "native_event_audit": {"passed": True, "zero_si_ionizing": True},
                "responses": [{"case_id": self.case_id, "inclusion_probability": 0.25}],
            }],
        })
        projection = self.save("projection.json", {
            "schema": "tcad-r06-lhs-development-draw-nodal-offline-v1", "response_context": context,
            "package": event_package, "condition": condition, "mesh": source,
        })
        self.receipt = {
            "schema": "tcad-r06-deferred-zero-reuse-v1", "projection": projection, "context": context,
            "event_package": event_package, "condition": condition, "native_zero": native_zero,
            "cases": [{"label": draw, "outcome": "unchanged"}],
        }
        self.response.deferred_zero_receipt.return_value = self.receipt
        self.receipt_path = f"{self.reuse.RECEIPTS}/{self.case_id}.json"
        self.receipt_ref = self.write_receipt(self.receipt)
        self.recipe = dict(condition, blocks=["S"], context=context, native_task_id=task)
        self.settings = {"profiles": {self.profile}, "natural_draws": {"cells": [self.recipe]}}

    def save(self, relative, document):
        path = self.work / relative
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(json.dumps(document, sort_keys=True), encoding="utf-8")
        return {"path": relative, "sha256": self.gate.sha(path)}

    def write_receipt(self, receipt):
        reference = dict(self.save(self.receipt_path, receipt), kind="zero_source_reuse")
        self.save(f"gate/results/case-acceptance/{self.case_id}.json", {
            "schema": "tcad-r06-zero-source-reuse-acceptance-v1", "status": "accepted",
            "case_id": self.case_id, "plan_sha256": self.contract["manifest"]["sha256"],
            "event_run_id": None, "formal_statistics_eligible": False, "training_eligible": False,
            "evidence": [reference],
        })
        return reference

    def snapshot(self):
        return {path.relative_to(self.work): path.read_bytes() if path.is_file() else None
                for path in self.work.rglob("*")}

    def review(self, claimed=()):
        return self.reuse.review(self.work, self.gate, self.contract, self.manifest, self.settings,
                                 self.intents, claimed, self.navigation)

    def test_exact_frozen_receipt_is_accepted_read_only(self):
        before = self.snapshot()
        self.assertEqual(self.review(), ({self.case_id: self.receipt_ref}, {}))
        self.draw._frozen_draw.assert_called_once_with(
            self.work, self.gate, self.recipe, "S", self.submitted_draw,
        )
        self.response.deferred_zero_receipt.assert_called_once()
        self.assertEqual(self.snapshot(), before)

    def test_changed_frozen_selection_is_explicitly_blocked(self):
        self.save("selection.json", {"draws": []})
        self.assertEqual(self.review(), ({}, {
            self.case_id: "awaiting verified baseline reuse: referenced artifact missing or changed",
        }))
        self.response.deferred_zero_receipt.assert_not_called()

    def test_receipt_missing_from_a_formal_record_reserves_case(self):
        (self.work / self.receipt_path).unlink()
        self.assertEqual(self.review(), ({}, {
            self.case_id: "awaiting verified baseline reuse: referenced artifact missing or changed",
        }))

    def test_draw_without_submission_uses_the_pinned_replay(self):
        self.draw._submitted_draws.return_value = {}
        self.draw._frozen_draw.return_value = None
        sampler = self.work / "sampler.py"
        sampler.write_text(
            "def validate_selection(frame, selection):\n"
            "    if [row['event_id'] for row in selection['draws']] != frame['event_ids']:\n"
            "        raise ValueError('selection replay differs')\n",
            encoding="utf-8",
        )
        self.contract["sampling_verifier"] = {"path": sampler.name, "sha256": self.gate.sha(sampler)}
        with patch.object(self.gate, "replay_selection", wraps=self.gate.replay_selection) as replay:
            self.assertEqual(self.review(), ({self.case_id: self.receipt_ref}, {}))
            replay.assert_called_once()
        sampler.write_text("raise AssertionError('changed sampler must not execute')\n", encoding="utf-8")
        self.assertEqual(self.review(), ({}, {
            self.case_id: "awaiting verified baseline reuse: referenced artifact missing or changed",
        }))

    def test_rehashed_receipt_tampering_is_explicitly_blocked(self):
        changed = dict(self.receipt, cases=[dict(self.receipt["cases"][0], outcome="flipped")])
        self.write_receipt(changed)
        self.assertEqual(self.review(), ({}, {
            self.case_id: "awaiting verified baseline reuse: receipt differs from the original native evidence replay",
        }))
        self.response.deferred_zero_receipt.assert_called_once()

    def test_existing_queue_or_run_identity_wins(self):
        claimed = {self.case_id}
        self.assertEqual(self.review(claimed), ({}, {
            self.case_id: "awaiting verified baseline reuse: case already has an original queue or run identity",
        }))
        self.assertEqual(claimed, {self.case_id})
        self.response._frozen_control.assert_not_called()

    def test_holdout_is_never_replayed_or_reserved(self):
        for block, holdout in (("S", "device"), ("HP", "device"), ("HR", "radiation")):
            with self.subTest(block=block, holdout=holdout):
                self.case.update(block=block, holdout=holdout)
                self.assertEqual(self.review(), ({}, {}))
        self.response._frozen_control.assert_not_called()

    def test_prepare_reserves_verified_and_blocked_cases_across_supply_sources(self):
        self.save(f"{self.reuse.RECEIPTS}/{self.blocked_id}.json", self.receipt)
        unrelated_id = "r06-t-d0"
        candidates = [self.case_id, self.blocked_id, unrelated_id]
        approvals = [{
            "proposal": self.save(f"proposals/{case_id}.json", {"id": f"{case_id}-approved", "backend": "tcad"}),
            "admission": self.save(f"admissions/{case_id}.json", {"case_id": case_id}),
        } for case_id in candidates]
        manifest_sha = self.contract["manifest"]["sha256"]
        intake = {
            "schema": "tcad-r06-approved-supply-v1", "manifest_sha256": manifest_sha, "entries": approvals,
        }
        digest = hashlib.sha256(json.dumps(intake, sort_keys=True).encode()).hexdigest()
        self.save(f"state/supply-approved/{digest}.json", intake)
        self.save("queue.json", {})
        self.save("state/runtime.json", {"intents": self.intents})
        release = self.save("p2-release.json", {
            "manifest_sha256": manifest_sha, "p2_authorized": True, "lhs_native_navigation": self.navigation,
        })
        settings_ref = self.save("settings.json", {
            "schema": "tcad-r06-continuous-supply-v1", "manifest_sha256": manifest_sha,
            "natural_draws": self.settings["natural_draws"],
            "responses": [{"case_id": case_id} for case_id in candidates[:2]],
            "p2_release": release, "lhs_evidence": {"p2_release_path": release["path"], "p0_gate_paths": {}},
            "transport": {"p0_gates": {}},
        })
        policy = {
            "workspace": self.work, "state_dir": self.work / "state", "queue_file": self.work / "queue.json",
            "scientific_gate": {"contract": self.save("contract.json", self.contract)},
            "scheduler_supply": {"continuous": settings_ref},
        }
        self.wave.prepare_entries.return_value = {"entries": [approvals[-1]]}
        before = self.snapshot()
        with patch.object(self.supply.month_one_transport, "prepare", return_value=([], {})), \
                patch.object(self.supply, "publish_approval") as publish:
            entries, profiles, blocked = self.supply.prepare(policy, self.gate, limit=1, skipped=set())
        self.assertEqual(entries, [approvals[-1]])
        self.assertEqual(profiles, {"D0-nominal", self.profile})
        reserved = {self.case_id, self.blocked_id}
        self.assertEqual(self.response.prepare.call_args.kwargs["claimed"], reserved)
        self.assertEqual(self.draw.recipes.call_args.args[-1], reserved)
        self.wave.prepare_entries.assert_called_once_with(
            policy, self.gate, [approvals[-1]], profiles=profiles, baselines=True, post_p2=True,
        )
        self.assertNotIn(self.case_id, blocked)
        self.assertEqual(blocked[self.blocked_id],
                         "awaiting verified baseline reuse: formal acceptance record or referenced file is missing")
        publish.assert_not_called()
        self.wave._install.assert_not_called()
        self.assertEqual(self.snapshot(), before)


if __name__ == "__main__":
    unittest.main()
