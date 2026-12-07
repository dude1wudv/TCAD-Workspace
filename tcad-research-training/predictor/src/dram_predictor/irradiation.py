"""Recompute observed DDR5 irradiation metrics from a local exposure CSV."""
from __future__ import annotations

import csv
import hashlib
import math
from pathlib import Path

from scipy.stats import chi2

from .data import DataError

REQUIRED_COLUMNS = (
    "exposure_id", "device_id", "batch_id", "particle", "energy_or_spectrum",
    "pattern", "ecc", "state", "fluence_cm2", "n_bits", "live_time_s",
    "bit_errors", "source_log", "counting_basis", "count_model",
)
EVENT_COLUMNS = ("event_count", "event_counting_basis")
COUNT_MODELS = ("poisson", "correlated", "overdispersed", "unknown")


def _hashed_lines(source, digest):
    # newline="" preserves the original line endings, including inside quoted fields.
    for number, line in enumerate(source, start=1):
        digest.update(line.encode("utf-8"))
        yield line.removeprefix("\ufeff") if number == 1 else line


def _check_header(header):
    columns = set(header)
    if len(columns) != len(header):
        raise DataError("duplicate CSV column names")
    missing = set(REQUIRED_COLUMNS) - columns
    extra = columns - set(REQUIRED_COLUMNS) - set(EVENT_COLUMNS)
    if missing:
        raise DataError(f"missing CSV columns: {', '.join(sorted(missing))}")
    if extra:
        raise DataError(f"unexpected CSV columns: {', '.join(sorted(extra))}")
    if columns.intersection(EVENT_COLUMNS) and not columns.issuperset(EVENT_COLUMNS):
        raise DataError("event_count and event_counting_basis must both be present in the header")


def _integer(text, field):
    if not text.isascii() or not text.isdecimal():
        raise DataError(f"{field} must be a nonnegative integer")
    try:
        return int(text)
    except ValueError as exc:
        raise DataError(f"{field} is too large") from exc


def _positive(value, field):
    try:
        value = float(value)
    except (ValueError, OverflowError) as exc:
        raise DataError(f"{field} must be finite and positive") from exc
    if not math.isfinite(value) or value <= 0:
        raise DataError(f"{field} must be finite and positive")
    return value


def _per_exposure(count, denominator, field):
    try:
        estimate = count / denominator
    except OverflowError as exc:
        raise DataError(f"{field} is outside the supported numeric range") from exc
    if not math.isfinite(estimate) or (count > 0 and estimate == 0):
        raise DataError(f"{field} is outside the supported numeric range")
    return estimate


def _poisson_limits(count, confidence):
    if count == 0:
        return "one_sided_poisson_upper", (0.0, -math.log1p(-confidence))
    tail = (1 - confidence) / 2
    return "garwood_central", (
        float(chi2.ppf(tail, 2.0 * count) / 2),
        float(chi2.isf(tail, 2.0 * (count + 1)) / 2),
    )


def _summarize_row(row, confidence):
    empty = [key for key in REQUIRED_COLUMNS if not row[key]]
    if empty:
        raise DataError(f"empty required fields: {', '.join(empty)}")
    if row["state"] not in ("0", "1", "mixed"):
        raise DataError("state must be 0, 1, or mixed")
    if row["count_model"] not in COUNT_MODELS:
        raise DataError(f"count_model must be one of {', '.join(COUNT_MODELS)}")

    fluence = _positive(row["fluence_cm2"], "fluence_cm2")
    live_time = _positive(row["live_time_s"], "live_time_s")
    n_bits = _integer(row["n_bits"], "n_bits")
    bit_errors = _integer(row["bit_errors"], "bit_errors")
    if n_bits == 0:
        raise DataError("n_bits must be positive")
    try:
        bit_fluence = _positive(fluence * n_bits, "fluence_cm2 * n_bits")
        bit_time = _positive(live_time * n_bits, "live_time_s * n_bits")
    except OverflowError as exc:
        raise DataError("n_bits is outside the supported numeric range") from exc

    result = {key: row[key] for key in REQUIRED_COLUMNS}
    result.update(
        fluence_cm2=fluence,
        n_bits=n_bits,
        live_time_s=live_time,
        bit_errors=bit_errors,
        bit_fluence=bit_fluence,
        bit_live_time=bit_time,
        sigma_bit=_per_exposure(bit_errors, bit_fluence, "sigma_bit"),
        bit_error_rate=_per_exposure(bit_errors, bit_time, "bit_error_rate"),
    )

    if row["count_model"] == "poisson":
        try:
            method, limits = _poisson_limits(bit_errors, confidence)
        except OverflowError as exc:
            raise DataError("bit_errors is outside the supported Poisson range") from exc
        result["bit_uncertainty"] = {
            "status": "conditional_poisson",
            "method": method,
            "sigma_bit": [_per_exposure(limit, bit_fluence, "sigma_bit interval") for limit in limits],
            "bit_error_rate": [
                _per_exposure(limit, bit_time, "bit_error_rate interval") for limit in limits
            ],
        }
    else:
        result["bit_uncertainty"] = {
            "status": "pending_sample_level_evidence",
            "reason": "An interval requires sample-level counts or documented independent Poisson counts.",
        }

    event_count = row.get("event_count", "")
    event_basis = row.get("event_counting_basis", "")
    if bool(event_count) != bool(event_basis):
        raise DataError("event_count and event_counting_basis must both be supplied or both be blank")
    if event_count:
        events = _integer(event_count, "event_count")
        if events > bit_errors or (events == 0 and bit_errors > 0):
            raise DataError("event_count must group the same bit_errors into distinct events")
        result.update(
            event_count=events,
            event_counting_basis=event_basis,
            sigma_device=_per_exposure(events, fluence, "sigma_device"),
            event_uncertainty={"status": "pending_sample_level_evidence"},
        )
    return result


def summarize_exposures(path: str | Path, *, confidence: float = 0.95) -> dict:
    """Return one summary per traceable exposure in an input UTF-8 CSV.

    Every required field must be populated. ``energy_or_spectrum`` identifies a
    beam energy with its unit or a specific spectrum. ``source_log`` is a log
    reference and ``counting_basis`` describes how bit errors were counted.
    ``poisson`` declares independent Poisson bit-error counts for that exposure.
    Optional event counts group the same recorded bit errors from the same
    device and exposure, under the supplied event grouping rule.
    """
    if not isinstance(confidence, (int, float)) or not 0 < confidence < 1:
        raise DataError("confidence must be strictly between 0 and 1")

    path = Path(path)
    digest = hashlib.sha256()
    exposures = []
    seen_ids = set()
    location = path.name
    try:
        with path.open(encoding="utf-8", newline="") as source:
            reader = csv.reader(_hashed_lines(source, digest), strict=True)
            header = next(reader, [])
            location = f"{path.name}:1"
            _check_header(header)
            while True:
                line_number = reader.line_num + 1
                location = f"{path.name}:{line_number}"
                values = next(reader, None)
                if values is None:
                    break
                if len(values) != len(header):
                    raise DataError(f"expected {len(header)} CSV fields, got {len(values)}")
                row = dict(zip(header, (value.strip() for value in values)))
                result = _summarize_row(row, confidence)
                exposure_id = result["exposure_id"]
                if exposure_id in seen_ids:
                    raise DataError(f"duplicate exposure_id {exposure_id!r}")
                seen_ids.add(exposure_id)
                exposures.append({"csv_line": line_number, **result})
    except (DataError, OSError, UnicodeError, csv.Error) as exc:
        raise DataError(f"{location}: {exc}") from exc
    if not exposures:
        raise DataError(f"{path.name}: expected at least one exposure row")

    return {
        "input_file": path.name,
        "input_sha256": digest.hexdigest(),
        "source": "Exposure CSV and its per-row original log references",
        "confidence": confidence,
        "units": {
            "fluence_cm2": "particles/cm^2",
            "n_bits": "bits",
            "live_time_s": "s",
            "bit_errors": "bit errors",
            "bit_fluence": "bits*particles/cm^2",
            "bit_live_time": "bit*s",
            "event_count": "events",
            "sigma_bit": "cm^2/bit",
            "bit_error_rate": "bit errors/(bit*s)",
            "sigma_device": "cm^2/device",
        },
        "limitations": [
            "Log references and count model declarations come from the input CSV.",
            "Poisson intervals cover counting uncertainty conditional on the declared model "
            "and fixed denominators.",
            "Clustered bit counts and event-count intervals require sample-level evidence. "
            "Device variation and denominator uncertainty are outside these intervals.",
            "Rates apply to the recorded irradiation and operating conditions.",
        ],
        "exposures": exposures,
    }
