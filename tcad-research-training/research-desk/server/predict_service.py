"""Public, dependency-free HTTP predictor for the research desk."""
from __future__ import annotations

import argparse
import json
import math
import os
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path


MAX_BODY = 16_384
MAX_SAMPLES = 16
LOG_FEATURES = {
    "acceptor_scale",
    "donor_scale",
    "acceptor_cm3",
    "donor_cm3",
    "capacitance_fF",
    "incident_energy_MeV",
}
DEVICE_FIELDS = (
    "gate_length_nm",
    "fin_width_nm",
    "oxide_thickness_nm",
    "junction_depth_nm",
    "acceptor_scale",
    "donor_scale",
    "capacitance_fF",
)
SOURCE_FIELDS = ("generated_charge_fC", "deposited_energy_MeV", "source_duration_ns")
FORBIDDEN_PREFIXES = ("/api/v1/codex", "/api/v1/chat")


def _finite_number(value, name):
    if isinstance(value, bool) or not isinstance(value, (int, float)) or not math.isfinite(value):
        raise ValueError(f"{name} must be finite and numeric")
    return float(value)


def _silu(value):
    return value / (1.0 + math.exp(-value)) if value > -700 else 0.0


def _rectangular_response(t, duration, tau):
    u = max(t, 0.0)
    elapsed = min(u, duration)
    z = elapsed / tau
    if z > 1e-5:
        exprel = -math.expm1(-z) / z
    else:
        exprel = 1.0 - z / 2.0 + z * z / 6.0
    pulse = elapsed / (duration if duration > 0 else 1.0) * exprel * math.exp(
        -max(u - duration, 0.0) / tau
    )
    result = math.exp(-u / tau) if duration == 0 else pulse
    return result if t >= 0 else 0.0


class PortableR:
    def __init__(self, value):
        self.value = value
        self.config = value["config"]
        self.encoder = value["encoder"]
        self.numeric = self.encoder["numeric"]
        self.categories = self.encoder["categories"]
        self.weights = value["weights"]
        self.times = [float(v) for v in value["sample_times_ns"]]
        self.window = float(value["response_window_ns"])
        self.output_transform = value.get("output_transform", {})
        self.trained_heads = set(value.get("trained_heads", []))
        self.feature_bounds = value.get("feature_bounds", {})

    @classmethod
    def load(cls, path):
        return cls(json.loads(Path(path).read_text(encoding="utf-8")))

    def _matrix(self, row, *, source_off=False):
        values = []
        missing = []
        for name in self.numeric:
            value = row.get(name)
            if source_off and name in SOURCE_FIELDS:
                value = row.get(name, 0.0)
                if name != "deposited_energy_MeV":
                    value = 0.0
            if value is None:
                values.append(0.0)
                missing.append(1.0)
                continue
            value = float(value)
            if name in LOG_FEATURES:
                value = math.log(value)
            values.append(value)
            missing.append(0.0)
        normalized = [
            (
                value
                if not missing[i]
                else float(self.encoder["median"][i])
            )
            for i, value in enumerate(values)
        ]
        normalized = [
            (value - float(self.encoder["mean"][i])) / float(self.encoder["std"][i])
            for i, value in enumerate(normalized)
        ]
        result = normalized + missing
        for name, categories in self.categories.items():
            category = str(row[name])
            result.extend(1.0 if category == item else 0.0 for item in categories)
        return result

    def _outside_support(self, row):
        result = []
        for i, name in enumerate(self.numeric):
            value = row.get(name)
            if value is None:
                continue
            transformed = math.log(value) if name in LOG_FEATURES else float(value)
            if transformed < self.encoder["low"][i] or transformed > self.encoder["high"][i]:
                result.append(name)
        return bool(result)

    def _network(self, x):
        layer = x
        index = 0
        hidden = self.config["r_hidden"]
        for width in hidden:
            weight = self.weights[f"network.{index}.weight"]
            bias = self.weights[f"network.{index}.bias"]
            layer = [
                _silu(sum(float(weight[j][i]) * layer[i] for i in range(len(layer))) + float(bias[j]))
                for j in range(len(bias))
            ]
            index += 2
        weight = self.weights[f"network.{index}.weight"]
        bias = self.weights[f"network.{index}.bias"]
        return [
            sum(float(weight[j][i]) * layer[i] for i in range(len(layer))) + float(bias[j])
            for j in range(len(bias))
        ]

    def predict(self, sample):
        device = sample["device"]
        particle = sample.get("particle") or {}
        state = int(sample["state"])
        direction = particle.get("direction") or [None, None, None]
        incident_energy = particle.get("incident_energy_MeV")
        if sample.get("source_off") and incident_energy == 0:
            incident_energy = None
        if sample.get("source_off") and direction == [0, 0, 0]:
            direction = [None, None, None]
        row = {
            **device,
            "structure_family": device.get("structure_family", self.categories["structure_family"][0]),
            "particle": particle.get("species", self.categories["particle"][0]),
            "incident_energy_MeV": incident_energy,
            "direction_x": direction[0],
            "direction_y": direction[1],
            "direction_z": direction[2],
            "generated_charge_fC": particle.get("generated_charge_fC", 0.0),
            "deposited_energy_MeV": particle.get("deposited_energy_MeV", 0.0),
            "source_duration_ns": particle.get("source_duration_ns", 0.0),
            "state": float(state),
            "source_off": 1.0 if sample.get("source_off", False) else 0.0,
            "bit_x_nm": 0.0,
            "bit_y_nm": 0.0,
            "bit_z_nm": 0.0,
        }
        off = dict(row)
        off["source_off"] = 1.0
        x = self._network(self._matrix(row))
        # Plain R has no source-off subtraction, but the encoder still accepts x_off.
        _ = off
        delta = self.output_transform.get("delta_voltage_V")
        margin = self.output_transform.get("margin_V")
        delta_values = []
        for index, t in enumerate(self.times):
            relative = max(0.0, min(1.0, t / self.window))
            value = sum(
                max(0.0, 1.0 - abs(relative - knot) * (len(x[:4]) - 1)) * x[k]
                for k, knot in enumerate(
                    [k / (len(x[:4]) - 1) for k in range(len(x[:4]))]
                )
            )
            delta_values.append(
                float(delta["center_by_state"][state]) + float(delta["scale"]) * value
            )
        margin_value = float(margin["center_by_state"][state]) + float(margin["scale"]) * x[5]
        return {
            "state": state,
            "out_of_support": self._outside_support(row),
            "delta_voltage_V": delta_values if "delta_voltage_V" in self.trained_heads else None,
            "margin_V": margin_value if "margin_V" in self.trained_heads else None,
            "capacitor_charge_fC": [
                value * float(device["capacitance_fF"]) for value in delta_values
            ] if "delta_voltage_V" in self.trained_heads else None,
            "port_charge_fC": None,
            "upset_logit": None,
            "probability": None,
        }


class TokenBucket:
    def __init__(self, rate=1.0, burst=20):
        self.rate = rate
        self.burst = burst
        self.buckets = {}
        self.lock = threading.Lock()

    def allow(self, key):
        now = time.monotonic()
        with self.lock:
            tokens, updated = self.buckets.get(key, (self.burst, now))
            tokens = min(self.burst, tokens + (now - updated) * self.rate)
            if tokens < 1.0:
                self.buckets[key] = (tokens, now)
                return False
            self.buckets[key] = (tokens - 1.0, now)
            return True


def _validate_sample(sample, model):
    if not isinstance(sample, dict):
        raise ValueError("sample must be an object")
    if sample.get("state") not in (0, 1):
        raise ValueError("state must be 0 or 1")
    if not isinstance(sample.get("source_off", False), bool):
        raise ValueError("source_off must be boolean")
    device = sample.get("device")
    if not isinstance(device, dict):
        raise ValueError("device must be an object")
    if (
        device.get("structure_family") is not None
        and str(device["structure_family"]) not in model.categories["structure_family"]
    ):
        raise ValueError("unsupported structure_family")
    for name in DEVICE_FIELDS:
        value = _finite_number(device.get(name), name)
        if name == "capacitance_fF" and value <= 0:
            raise ValueError(f"{name} must be positive")
        if name != "capacitance_fF" and name in {"gate_length_nm", "fin_width_nm", "oxide_thickness_nm", "junction_depth_nm", "acceptor_scale", "donor_scale"} and value <= 0:
            raise ValueError(f"{name} must be positive")
    particle = sample.get("particle") or {}
    if not isinstance(particle, dict):
        raise ValueError("particle must be an object")
    if (
        particle.get("species") is not None
        and str(particle["species"]) not in model.categories["particle"]
    ):
        raise ValueError("unsupported particle species")
    direction = particle.get("direction")
    if direction is not None:
        if not isinstance(direction, list) or len(direction) != 3:
            raise ValueError("direction must have three components")
        vector = [_finite_number(v, "direction") for v in direction]
        norm = sum(v * v for v in vector)
        if not (
            math.isclose(norm, 1.0, abs_tol=1e-6)
            or (sample.get("source_off") and math.isclose(norm, 0.0, abs_tol=1e-12))
        ):
            raise ValueError("direction must have unit norm")
    for name in ("incident_energy_MeV", *SOURCE_FIELDS):
        if name not in particle:
            if not sample.get("source_off"):
                raise ValueError(f"{name} is required")
            continue
        value = _finite_number(particle[name], name)
        if value < 0 or (name == "incident_energy_MeV" and value <= 0 and not sample.get("source_off")):
            raise ValueError(f"{name} must be nonnegative")
    if not sample.get("source_off") and direction is None:
        raise ValueError("direction is required")


def catalog(model):
    return {
        "version": 1,
        "mode": "public_predictor_preview",
        "codex_enabled": False,
        "prediction_enabled": True,
        "models": {
            "R": {
                "status": "ready",
                "stage": "development_candidate",
                "scientific_accuracy_claim": False,
                "simulation_revision": model.value.get("simulation_revision"),
                "domain": model.value.get("training_domains", []),
                "sample_times_ns": model.times,
                "source_time_ns": model.value.get("source_time_ns"),
                "trained_heads": sorted(model.trained_heads),
                "masked_heads": [head for head in ("port_charge_fC", "upset") if head not in model.trained_heads],
                "artifact_fingerprint": model.value.get("artifact_fingerprint"),
                "feature_bounds": model.feature_bounds,
            },
            "F": {"status": "model_pending", "reason": "Awaiting native flip counts or three-fold proxy supervision"},
        },
        "archive_ids": ["WHR-01"],
        "archives": [{"archive_id": "WHR-01", "device": "D2", "stored_state": "b0", "source": "zero", "href": "/desk/api/v1/archives/WHR-01"}],
    }


class PredictHandler(BaseHTTPRequestHandler):
    server_version = "dram-see-predictor/1"

    def _send(self, status, value):
        data = json.dumps(value, ensure_ascii=False, separators=(",", ":")).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(data)

    def _client_key(self):
        return self.headers.get("X-Desk-Client-IP", self.client_address[0])

    def do_HEAD(self):
        self.do_GET()

    def do_GET(self):
        if not self.server.limiter.allow(self._client_key()):
            return self._send(429, {"version": 1, "status": "rate_limited"})
        if self.path == "/healthz":
            return self._send(200, {"status": "ok", "r_model_loaded": self.server.model is not None})
        if self.path == "/api/v1/catalog":
            return self._send(200, catalog(self.server.model))
        if any(self.path == prefix or self.path.startswith(prefix + "/") for prefix in FORBIDDEN_PREFIXES):
            return self._send(403, {"version": 1, "status": "codex_disabled", "message": "Codex natural language endpoint is not publicly enabled."})
        return self._send(404, {"version": 1, "status": "not_found"})

    def do_POST(self):
        if not self.server.limiter.allow(self._client_key()):
            return self._send(429, {"version": 1, "status": "rate_limited"})
        if any(self.path == prefix or self.path.startswith(prefix + "/") for prefix in FORBIDDEN_PREFIXES):
            return self._send(403, {"version": 1, "status": "codex_disabled", "message": "Codex natural language endpoint is not publicly enabled."})
        if self.path == "/api/v1/predict-f":
            return self._send(503, {"version": 1, "status": "model_pending", "placeholder": True, "prediction": None, "unit": None})
        if self.path != "/api/v1/predict-r":
            return self._send(404, {"version": 1, "status": "not_found"})
        length = self.headers.get("Content-Length")
        if length is None or not length.isdigit() or int(length) > MAX_BODY:
            return self._send(413, {"version": 1, "status": "request_too_large"})
        try:
            payload = json.loads(self.rfile.read(int(length)))
            samples = payload["samples"]
            if not isinstance(samples, list) or len(samples) > MAX_SAMPLES:
                raise ValueError("samples must contain at most 16 items")
            for sample in samples:
                _validate_sample(sample, self.server.model)
            predictions = [self.server.model.predict(sample) for sample in samples]
            return self._send(200, {"version": 1, "status": "ok", "model": {"name": "R", "artifact_fingerprint": self.server.model.value.get("artifact_fingerprint"), "scientific_accuracy_claim": False}, "predictions": predictions})
        except (ValueError, KeyError, TypeError, json.JSONDecodeError) as exc:
            return self._send(400, {"version": 1, "status": "invalid_request", "message": str(exc)})

    def log_message(self, *_args):
        return


class PredictServer(ThreadingHTTPServer):
    def __init__(self, address, model):
        super().__init__(address, PredictHandler)
        self.model = model
        self.limiter = TokenBucket()


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--host", default="127.0.0.1")
    parser.add_argument("--port", type=int, default=8765)
    parser.add_argument("--r-model", type=Path, required=True)
    parser.add_argument("--f-model", type=Path)
    args = parser.parse_args()
    model = PortableR.load(args.r_model)
    server = PredictServer((args.host, args.port), model)
    server.serve_forever()


if __name__ == "__main__":
    main()
