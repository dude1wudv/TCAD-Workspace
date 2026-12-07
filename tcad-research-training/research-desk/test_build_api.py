import json
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from server import build_api


class BuildApiTests(unittest.TestCase):
    def test_exports_only_the_archived_diagnostic(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            build_api.build(root)
            documents = {
                path.relative_to(root).as_posix(): json.loads(path.read_text(encoding="utf-8"))
                for path in root.rglob("*.json")
            }

        self.assertEqual(set(documents), {
            "catalog.json", "archives/WHR-01.json",
            "archives/WHR-01/protocol.json", "archives/WHR-01/waveform.json",
        })
        catalog = documents["catalog.json"]
        self.assertEqual(catalog["archive_ids"], ["WHR-01"])
        self.assertEqual(catalog["datasets"], [])
        self.assertEqual(catalog["models"], [])
        self.assertNotIn("evidence", catalog)
        self.assertFalse(catalog["prediction_enabled"])
        archive = documents["archives/WHR-01.json"]
        self.assertEqual(archive["evidence_kind"], "archived_diagnostic")
        point = archive["read_point"]
        self.assertEqual(point["sample_kind"], "saved_point")
        self.assertEqual((point["time_ns"], point["margin_v"]), (31.9, 0.043541873459779))
        waveform = documents["archives/WHR-01/waveform.json"]
        self.assertEqual(len(waveform["samples"]), 620)
        self.assertEqual(
            [row for row in waveform["samples"] if row[0] == point["time_ns"]],
            [[point[column] for column in waveform["columns"]]],
        )
        protocol = documents["archives/WHR-01/protocol.json"]
        self.assertEqual([event["time_ns"] for event in protocol["events"]], [10, 18, 18.1, 18.2, 30, 31.9, 35])

    def test_rejects_trace_with_unexpected_alias_before_writing(self):
        with tempfile.TemporaryDirectory() as directory:
            trace = Path(directory) / "waveform.js"
            samples = [[index, 0, 0, 0] for index in range(620)]
            payload = json.dumps({"alias": "unexpected", "samples": samples})
            trace.write_text(f"window.WHR_TRACE={payload};", encoding="utf-8")
            output = Path(directory) / "api-v1"
            with patch.object(build_api, "TRACE_PATH", trace):
                with self.assertRaisesRegex(ValueError, "waveform identity"):
                    build_api.build(output)
            self.assertFalse(output.exists())

    def al_export(self):
        return {
            "schema": "tcad-r06-al-training-evidence-v1",
            "scope": "development_preflight",
            "boundary_zh": "逐案等待证据。",
            "source": {},
            "summary": {
                "case_count": 82, "development_training_allowed": 0,
                "by_status": {}, "by_selection_status": {},
            },
            "requirements": {},
            "cases": [
                {
                    "case_id": f"r06-al-b{index // 4:02d}-p{index:03d}-b1",
                    "status": "waiting", "index_state": "missing", "selection_status": "pending",
                    "batch_id": f"b{index // 4:02d}",
                    "development_training_allowed": False, "statistics_eligible": False,
                    "missing_matching_inputs": [], "unverified_matching_inputs": [], "existing_evidence": {},
                }
                for index in range(82)
            ],
        }

    def test_publishes_optional_evidence_and_can_rebuild_without_it(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            output = root / "api-v1"
            export = root / "export.json"
            evidence = self.al_export()
            export.write_text(json.dumps(evidence), encoding="utf-8")
            build_api.build(output, export)
            catalog = output / "catalog.json"
            document = json.loads(catalog.read_text(encoding="utf-8"))
            self.assertEqual(document["evidence"], [{
                "evidence_id": "r06-al-training", "schema": evidence["schema"],
                "href": "/desk/api/v1/evidence/r06-al-training",
            }])
            self.assertEqual((document["datasets"], document["models"]), ([], []))
            snapshot = output / "evidence/r06-al-training.json"
            self.assertEqual(json.loads(snapshot.read_text(encoding="utf-8")), evidence)

            build_api.build(output)
            self.assertFalse(snapshot.exists())
            self.assertNotIn("evidence", json.loads(catalog.read_text(encoding="utf-8")))

    def test_rejects_private_or_invalid_exports_before_writing(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            export = root / "export.json"
            output = root / "api-v1"
            for label, mutate in (
                ("schema", lambda doc: doc.update(schema="private-source-snapshot")),
                ("count", lambda doc: doc["cases"].pop()),
                ("duplicated ID", lambda doc: doc["cases"].__setitem__(1, doc["cases"][0])),
                ("non-AL ID", lambda doc: doc["cases"][0].update(case_id="r06-hr-b00-p000-b1")),
                ("private field", lambda doc: doc.update(raw_source_path="/private/input")),
                ("missing field", lambda doc: doc["cases"][0].pop("existing_evidence")),
                ("training", lambda doc: doc["cases"][0].update(development_training_allowed=True)),
                ("statistics", lambda doc: doc["cases"][0].update(statistics_eligible=True)),
            ):
                with self.subTest(label=label):
                    evidence = self.al_export()
                    mutate(evidence)
                    export.write_text(json.dumps(evidence), encoding="utf-8")
                    with self.assertRaises(ValueError):
                        build_api.build(output, export)
                    self.assertFalse(output.exists())


if __name__ == "__main__":
    unittest.main()
