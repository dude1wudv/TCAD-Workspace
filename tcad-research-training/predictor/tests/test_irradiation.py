"""Local irradiation recomputation tests with synthetic exposure CSVs."""
import csv
import hashlib
import json
from pathlib import Path
import tempfile
import unittest

from dram_predictor.data import DataError
from dram_predictor.irradiation import summarize_exposures


EXPOSURE = {
    "exposure_id": "exposure-01",
    "device_id": "sample-1",
    "batch_id": "batch-a",
    "particle": "proton",
    "energy_or_spectrum": "100 MeV",
    "pattern": "all-zero",
    "ecc": "off",
    "state": "0",
    "fluence_cm2": "200",
    "n_bits": "128",
    "live_time_s": "2",
    "bit_errors": "2",
    "source_log": "原始日志.csv#样片1",
    "counting_basis": "Independent logged bit flips",
    "count_model": "poisson",
}


class IrradiationTests(unittest.TestCase):
    def setUp(self):
        directory = tempfile.TemporaryDirectory()
        self.addCleanup(directory.cleanup)
        self.path = Path(directory.name) / "exposures.csv"

    def write_csv(self, *rows, columns=tuple(EXPOSURE), encoding="utf-8"):
        with self.path.open("w", encoding=encoding, newline="") as stream:
            writer = csv.DictWriter(stream, fieldnames=columns)
            writer.writeheader()
            writer.writerows(rows)
        return self.path

    def test_observed_formulas_and_exact_poisson_interval(self):
        summary = summarize_exposures(self.write_csv(EXPOSURE))
        row, = summary["exposures"]
        self.assertEqual(row["sigma_bit"], 2 / (200 * 128))
        self.assertEqual(row["bit_error_rate"], 2 / (2 * 128))
        self.assertEqual(row["source_log"], EXPOSURE["source_log"])
        self.assertEqual(row["state"], "0")
        self.assertNotIn("sigma_device", row)
        interval = row["bit_uncertainty"]
        self.assertEqual(interval["method"], "garwood_central")
        self.assertAlmostEqual(interval["sigma_bit"][0] * 200 * 128, 0.2422092785)
        self.assertAlmostEqual(interval["sigma_bit"][1] * 200 * 128, 7.2246876677)
        self.assertAlmostEqual(interval["bit_error_rate"][1] * 2 * 128, 7.2246876677)
        self.assertEqual(summary["units"]["fluence_cm2"], "particles/cm^2")
        json.dumps(summary, allow_nan=False)

    def test_zero_counts_and_one_sided_upper_bound(self):
        columns = (*EXPOSURE, "event_count", "event_counting_basis")
        row = EXPOSURE | {
            "bit_errors": "0",
            "event_count": "0",
            "event_counting_basis": "One event per deduplicated trigger",
        }
        summary = summarize_exposures(self.write_csv(row, columns=columns), confidence=0.90)
        result, = summary["exposures"]
        self.assertEqual(result["bit_errors"], 0)
        self.assertEqual(result["sigma_bit"], 0)
        self.assertEqual(result["bit_error_rate"], 0)
        self.assertEqual(result["sigma_device"], 0)
        self.assertEqual(result["event_uncertainty"]["status"], "pending_sample_level_evidence")
        interval = result["bit_uncertainty"]
        self.assertEqual(interval["method"], "one_sided_poisson_upper")
        self.assertEqual(interval["sigma_bit"][0], 0)
        self.assertAlmostEqual(interval["sigma_bit"][1] * 200 * 128, 2.302585093)
        self.assertAlmostEqual(interval["bit_error_rate"][1] * 2 * 128, 2.302585093)

    def test_mixed_clustered_and_repeated_exposures_stay_separate(self):
        columns = (*EXPOSURE, "event_count", "event_counting_basis")
        first = EXPOSURE | {
            "state": "mixed",
            "pattern": "checkerboard",
            "bit_errors": "4",
            "count_model": "correlated",
            "counting_basis": "Four bit flips in a single trigger",
            "event_count": "1",
            "event_counting_basis": "One event per deduplicated trigger",
        }
        repeat = first | {"exposure_id": "exposure-02", "fluence_cm2": "250"}
        other = EXPOSURE | {"exposure_id": "exposure-03", "device_id": "sample-2", "state": "1"}
        rows = summarize_exposures(self.write_csv(first, repeat, other, columns=columns))["exposures"]
        self.assertEqual([row["exposure_id"] for row in rows], [
            "exposure-01", "exposure-02", "exposure-03",
        ])
        self.assertEqual([row["state"] for row in rows], ["mixed", "mixed", "1"])
        self.assertEqual([row["device_id"] for row in rows], ["sample-1", "sample-1", "sample-2"])
        self.assertEqual(rows[0]["sigma_bit"], 4 / (200 * 128))
        self.assertEqual(rows[0]["sigma_device"], 1 / 200)
        self.assertEqual(rows[1]["sigma_device"], 1 / 250)
        self.assertNotIn("sigma_device", rows[2])
        pending = rows[0]["bit_uncertainty"]
        self.assertEqual(pending["status"], "pending_sample_level_evidence")
        self.assertNotIn("sigma_bit", pending)

    def test_raw_byte_hash_bom_and_multiline_record(self):
        multiline = EXPOSURE | {"source_log": "日志一.csv\r\n日志二.csv"}
        repeat = EXPOSURE | {"exposure_id": "exposure-02"}
        path = self.write_csv(multiline, repeat, encoding="utf-8-sig")
        summary = summarize_exposures(path)
        self.assertEqual(summary["input_sha256"], hashlib.sha256(path.read_bytes()).hexdigest())
        self.assertEqual(summary["exposures"][0]["source_log"], multiline["source_log"])
        self.assertEqual([row["csv_line"] for row in summary["exposures"]], [2, 4])

    def test_rejects_missing_and_invalid_row_values(self):
        for key, value in (
            ("fluence_cm2", ""), ("fluence_cm2", "0"), ("fluence_cm2", "inf"),
            ("fluence_cm2", "1e308"), ("live_time_s", "-1"), ("live_time_s", "NaN"),
            ("n_bits", "0"), ("n_bits", "1.5"), ("bit_errors", "-1"),
            ("state", "2"), ("count_model", "assumed_poisson"), ("source_log", " "),
        ):
            with self.subTest(key=key, value=value):
                path = self.write_csv(EXPOSURE | {key: value})
                with self.assertRaisesRegex(DataError, rf"exposures\.csv:2:.*{key}"):
                    summarize_exposures(path)

    def test_event_count_requires_matched_grouping(self):
        columns = (*EXPOSURE, "event_count", "event_counting_basis")
        for count, basis in (("1", ""), ("", "per trigger"), ("3", "per trigger"), ("0", "per trigger")):
            with self.subTest(count=count, basis=basis):
                row = EXPOSURE | {"event_count": count, "event_counting_basis": basis}
                with self.assertRaisesRegex(DataError, "event_count"):
                    summarize_exposures(self.write_csv(row, columns=columns))

    def test_rejects_duplicate_identity_and_empty_or_malformed_csv(self):
        with self.assertRaisesRegex(DataError, r"csv:3: duplicate exposure_id"):
            summarize_exposures(self.write_csv(EXPOSURE, EXPOSURE))
        with self.assertRaisesRegex(DataError, "at least one exposure"):
            summarize_exposures(self.write_csv())
        with self.assertRaisesRegex(DataError, "missing CSV columns: live_time_s"):
            columns = tuple(key for key in EXPOSURE if key != "live_time_s")
            summarize_exposures(self.write_csv(columns=columns))
        with self.assertRaisesRegex(DataError, "duplicate CSV column names"):
            summarize_exposures(self.write_csv(columns=(*EXPOSURE, "state")))
        with self.assertRaisesRegex(DataError, "expected 15 CSV fields"):
            self.write_csv()
            with self.path.open("a", encoding="utf-8") as stream:
                stream.write("exposure-01,only-two-fields\n")
            summarize_exposures(self.path)

    def test_rejects_bad_encoding_and_confidence(self):
        self.path.write_bytes(b"\xff")
        with self.assertRaisesRegex(DataError, "utf-8"):
            summarize_exposures(self.path)
        for value in (0, 1, -0.1, float("nan"), "0.95"):
            with self.subTest(value=value), self.assertRaisesRegex(DataError, "confidence"):
                summarize_exposures(self.path, confidence=value)
