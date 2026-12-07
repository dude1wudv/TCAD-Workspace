import http.client
import json
import os
import subprocess
import sys
import tempfile
import threading
import unittest
from pathlib import Path

from server import export_portable_r, predict_service


ROOT = Path(__file__).resolve().parents[2]
ARTIFACT = (
    ROOT
    / "local_runtime"
    / "auto-director"
    / "r06-training-label-prep-20261128"
    / "formal-r-continuous-20261130"
    / "continuous-development-candidate"
    / "R"
)
EXPORTER = Path(__file__).with_name("server") / "export_portable_r.py"
TORCH_PYTHON = ROOT / "tcad-research-training" / "predictor" / ".venv" / "Scripts" / "python.exe"


def _small_model():
    numeric = [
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
    ]
    width = 2 * len(numeric) + 2
    weights = {}
    previous = width
    for index, output in enumerate((8, 8)):
        weights[f"network.{index * 2}.weight"] = [
            [0.0 for _ in range(previous)] for _ in range(output)
        ]
        weights[f"network.{index * 2}.bias"] = [0.0 for _ in range(output)]
        previous = output
    weights["network.4.weight"] = [[0.0 for _ in range(previous)] for _ in range(7)]
    weights["network.4.bias"] = [0.0 for _ in range(7)]
    encoder = {
        "mode": "R",
        "numeric": numeric,
        "categories": {"structure_family": ["demo"], "particle": ["proton"]},
        "median": [1.0] * len(numeric),
        "mean": [1.0] * len(numeric),
        "std": [1.0] * len(numeric),
        "low": [-100.0] * len(numeric),
        "high": [100.0] * len(numeric),
    }
    bounds = {name: {"low": 0.0, "high": 100.0, "median": 1.0} for name in numeric}
    return {
        "version": 1,
        "config": {"mode": "plain", "residual_bins": 4, "r_hidden": [8, 8]},
        "encoder": encoder,
        "weights": weights,
        "response_window_ns": 10.0,
        "output_transform": {
            "delta_voltage_V": {"center_by_state": [0.0, 0.1], "scale": 1.0},
            "margin_V": {"center_by_state": [0.2, 0.3], "scale": 1.0},
        },
        "trained_heads": ["delta_voltage_V", "margin_V"],
        "sample_times_ns": [0.0, 5.0, 10.0],
        "source_time_ns": 22.0,
        "simulation_revision": "0.6",
        "training_domains": ["demo"],
        "artifact_fingerprint": "0123456789ab",
        "feature_bounds": bounds,
    }


def _public_sample(*, state=0, source_off=False, out_of_support=False):
    value = 200.0 if out_of_support else 13.0
    sample = {
        "state": state,
        "source_off": source_off,
        "device": {
            "structure_family": "demo",
            "gate_length_nm": value,
            "fin_width_nm": 8.0,
            "oxide_thickness_nm": 6.0,
            "junction_depth_nm": 85.0,
            "acceptor_scale": 1.0,
            "donor_scale": 1.0,
            "capacitance_fF": 3.0,
        },
    }
    if not source_off:
        sample["particle"] = {
            "species": "proton",
            "incident_energy_MeV": 4.0,
            "direction": [0.0, 0.0, -1.0],
            "generated_charge_fC": 0.1,
            "deposited_energy_MeV": 0.01,
            "source_duration_ns": 0.0,
        }
    return sample


def _reference_samples():
    return [
        {
            "condition": {
                "condition_id": "test-condition",
                "domain": "lpddr5_research_literature_representative",
                "features": {
                    "gate_length_nm": 13.46,
                    "fin_width_nm": 7.83,
                    "oxide_thickness_nm": 6.0,
                    "junction_depth_nm": 85.52,
                    "acceptor_scale": 1.0,
                    "donor_scale": 1.0,
                    "capacitance_fF": 3.0,
                    "incident_energy_MeV": 4.06,
                    "direction_x": 0.0,
                    "direction_y": 0.0,
                    "direction_z": -1.0,
                },
                "categories": {
                    "structure_family": "piecewise_box_saddle_fin_two_cells_shared_bitline",
                    "particle": "proton",
                },
            },
            "primary": {
                "primary_id": "test-primary",
                "source_primary_id": "test-primary",
                "source_off": source_off,
                "source_features": {
                    "generated_charge_fC": 0.0 if source_off else 0.1,
                    "deposited_energy_MeV": 0.0 if source_off else 0.01,
                    "source_duration_ns": 0.0,
                },
                "source_time_ns": 22,
                "deck_timing_version": "r06-hold-window-v1",
            },
            "state": state,
            "bit": {"bit_id": "0", "x_nm": 0.0, "y_nm": 0.0, "z_nm": 0.0},
            "simulation_revision": "0.6",
        }
        for state in (0, 1)
        for source_off in (False, True)
    ]


def _artifact_public_sample(*, state, source_off):
    sample = {
        "state": state,
        "source_off": source_off,
        "device": {
            "structure_family": "piecewise_box_saddle_fin_two_cells_shared_bitline",
            "gate_length_nm": 13.46,
            "fin_width_nm": 7.83,
            "oxide_thickness_nm": 6.0,
            "junction_depth_nm": 85.52,
            "acceptor_scale": 1.0,
            "donor_scale": 1.0,
            "capacitance_fF": 3.0,
        },
    }
    sample["particle"] = {
        "species": "proton",
        "incident_energy_MeV": 4.06,
        "direction": [0.0, 0.0, -1.0],
        "generated_charge_fC": 0.0 if source_off else 0.1,
        "deposited_energy_MeV": 0.0 if source_off else 0.01,
        "source_duration_ns": 0.0,
    }
    return sample


def _torch_available():
    if not ARTIFACT.is_dir() or not TORCH_PYTHON.is_file():
        return False
    result = subprocess.run(
        [str(TORCH_PYTHON), "-c", "import torch"],
        cwd=ROOT,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        check=False,
    )
    return result.returncode == 0


def _request(server, method, path, body=None):
    connection = http.client.HTTPConnection("127.0.0.1", server.server_address[1], timeout=5)
    headers = {}
    encoded = None
    if body is not None:
        encoded = json.dumps(body).encode()
        headers["Content-Type"] = "application/json"
        headers["Content-Length"] = str(len(encoded))
    connection.request(method, path, encoded, headers)
    response = connection.getresponse()
    data = response.read()
    connection.close()
    return response.status, json.loads(data) if data else None


class PredictHttpTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.server = predict_service.PredictServer(
            ("127.0.0.1", 0), predict_service.PortableR(_small_model())
        )
        cls.thread = threading.Thread(target=cls.server.serve_forever, daemon=True)
        cls.thread.start()

    @classmethod
    def tearDownClass(cls):
        cls.server.shutdown()
        cls.server.server_close()
        cls.thread.join(timeout=5)

    def setUp(self):
        with self.server.limiter.lock:
            self.server.limiter.buckets.clear()

    def test_health_catalog_and_sanitized_public_metadata(self):
        status, health = _request(self.server, "GET", "/healthz")
        self.assertEqual(status, 200)
        self.assertEqual(health, {"status": "ok", "r_model_loaded": True})

        status, catalog = _request(self.server, "GET", "/api/v1/catalog")
        self.assertEqual(status, 200)
        self.assertEqual(catalog["version"], 1)
        self.assertFalse(catalog["codex_enabled"])
        self.assertTrue(catalog["prediction_enabled"])
        self.assertEqual(catalog["models"]["R"]["status"], "ready")
        self.assertEqual(catalog["archive_ids"], ["WHR-01"])
        serialized = json.dumps(catalog)
        for private in (
            "run_id",
            "training_footprint",
            "source_primary_ids",
            "control_ids",
            "response_ids",
            "source_control_ids",
            "\\",
        ):
            self.assertNotIn(private, serialized)

    def test_predict_valid_out_of_support_and_invalid_requests(self):
        status, result = _request(
            self.server,
            "POST",
            "/api/v1/predict-r",
            {"samples": [_public_sample(state=0), _public_sample(state=1, source_off=True)]},
        )
        self.assertEqual(status, 200)
        self.assertEqual(result["status"], "ok")
        self.assertEqual(len(result["predictions"]), 2)
        self.assertEqual(result["predictions"][0]["state"], 0)
        self.assertEqual(result["predictions"][1]["state"], 1)
        self.assertEqual(len(result["predictions"][0]["delta_voltage_V"]), 3)

        status, result = _request(
            self.server,
            "POST",
            "/api/v1/predict-r",
            {"samples": [_public_sample(out_of_support=True)]},
        )
        self.assertEqual(status, 200)
        self.assertTrue(result["predictions"][0]["out_of_support"])

        for sample in (
            {**_public_sample(), "state": 2},
            {**_public_sample(), "device": {**_public_sample()["device"], "capacitance_fF": -1}},
            {**_public_sample(), "particle": {**_public_sample()["particle"], "direction": [0, 0, 0]}},
            {**_public_sample(), "particle": {**_public_sample()["particle"], "incident_energy_MeV": float("nan")}},
        ):
            with self.subTest(sample=sample):
                status, result = _request(self.server, "POST", "/api/v1/predict-r", {"samples": [sample]})
                self.assertEqual(status, 400)
                self.assertEqual(result["status"], "invalid_request")

        status, result = _request(
            self.server,
            "POST",
            "/api/v1/predict-r",
            {"samples": [_public_sample()] * 17},
        )
        self.assertEqual(status, 400)
        self.assertEqual(result["status"], "invalid_request")

        connection = http.client.HTTPConnection("127.0.0.1", self.server.server_address[1], timeout=5)
        connection.request(
            "POST",
            "/api/v1/predict-r",
            b"{}",
            {"Content-Type": "application/json", "Content-Length": "20000"},
        )
        response = connection.getresponse()
        response.read()
        connection.close()
        self.assertEqual(response.status, 413)

    def test_pending_and_disabled_endpoints(self):
        status, result = _request(self.server, "POST", "/api/v1/predict-f", {})
        self.assertEqual(status, 503)
        self.assertEqual(result["status"], "model_pending")
        self.assertTrue(result["placeholder"])

        expected = {
            "version": 1,
            "status": "codex_disabled",
            "message": "Codex natural language endpoint is not publicly enabled.",
        }
        for path in ("/api/v1/codex", "/api/v1/codex/foo", "/api/v1/chat", "/api/v1/chat/foo"):
            with self.subTest(path=path):
                status, result = _request(self.server, "GET", path)
                self.assertEqual(status, 403)
                self.assertEqual(result, expected)

    def test_rate_limit_returns_429(self):
        statuses = [
            _request(self.server, "GET", "/healthz")[0]
            for _ in range(22)
        ]
        self.assertIn(429, statuses)


@unittest.skipUnless(_torch_available(), "torch or the continuous R artifact is unavailable")
class PortableExportTests(unittest.TestCase):
    def test_export_is_sanitized_and_matches_pytorch(self):
        with tempfile.TemporaryDirectory(dir=ROOT) as directory:
            output = Path(directory) / "portable_r.json"
            command = [
                str(TORCH_PYTHON),
                str(EXPORTER),
                "--artifact",
                str(ARTIFACT),
                "--out",
                str(output),
                "--verify",
            ]
            result = subprocess.run(
                command,
                cwd=ROOT,
                env={**os.environ, "PYTHONPATH": str(ROOT / "tcad-research-training" / "predictor" / "src")},
                text=True,
                capture_output=True,
                check=False,
            )
            self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
            model_dict = json.loads(output.read_text(encoding="utf-8"))
            self.assertEqual(model_dict["version"], 1)
            self.assertEqual(len(model_dict["artifact_fingerprint"]), 12)
            self.assertEqual(model_dict["config"]["mode"], "plain")
            self.assertIn("capacitance_fF", model_dict["feature_bounds"])
            serialized = output.read_text(encoding="utf-8")
            for private in (
                "training_footprint",
                "stopping",
                "source_primary_ids",
                "control_ids",
                "response_ids",
                "source_control_ids",
                "run_id",
            ):
                self.assertNotIn(private, serialized)
            self.assertNotIn(str(ARTIFACT), serialized)

            export_portable_r.verify(model_dict)
            portable = predict_service.PortableR(model_dict)
            loaded = predict_service.PortableR.load(output)
            samples = _reference_samples()
            reference_code = (
                "import json,sys\n"
                "from dram_predictor.r_training import RArtifact\n"
                "artifact=RArtifact.load(sys.argv[1])\n"
                "json.dump(artifact.predict_samples(json.load(sys.stdin)),sys.stdout)\n"
            )
            reference = subprocess.run(
                [str(TORCH_PYTHON), "-c", reference_code, str(ARTIFACT)],
                cwd=ROOT,
                env={**os.environ, "PYTHONPATH": str(ROOT / "tcad-research-training" / "predictor" / "src")},
                input=json.dumps(samples),
                text=True,
                capture_output=True,
                check=False,
            )
            self.assertEqual(reference.returncode, 0, reference.stderr)
            expected = json.loads(reference.stdout)
            for sample, expected_row in zip(
                (
                    _artifact_public_sample(state=0, source_off=False),
                    _artifact_public_sample(state=0, source_off=True),
                    _artifact_public_sample(state=1, source_off=False),
                    _artifact_public_sample(state=1, source_off=True),
                ),
                expected,
            ):
                actual = portable.predict(sample)
                loaded_actual = loaded.predict(sample)
                self.assertEqual(actual, loaded_actual)
                expected_dv = expected_row["delta_voltage_V"]
                self.assertEqual(len(actual["delta_voltage_V"]), len(expected_dv))
                for left, right in zip(actual["delta_voltage_V"], expected_dv):
                    self.assertLess(abs(float(left) - float(right)), 1e-6, "delta_voltage_V")
                cap = float(sample["device"]["capacitance_fF"])
                expected_q = [float(v) * cap for v in expected_dv]
                self.assertEqual(len(actual["capacitor_charge_fC"]), len(expected_q))
                for left, right in zip(actual["capacitor_charge_fC"], expected_q):
                    self.assertLess(abs(float(left) - float(right)), 1e-6, "capacitor_charge_fC")
                self.assertEqual(actual["out_of_support"], bool(expected_row["out_of_support"]))
                self.assertLess(
                    abs(float(actual["margin_V"]) - float(expected_row["margin_V"])),
                    1e-6,
                )


if __name__ == "__main__":
    unittest.main()
