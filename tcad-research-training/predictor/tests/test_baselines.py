from contextlib import redirect_stdout
from io import StringIO
import math
import tempfile
from pathlib import Path
import unittest

from dram_predictor.baselines import ablations, constant_native_baseline, tree_baselines
from dram_predictor.cli import main
from dram_predictor.config import Config
from dram_predictor.data import Snapshot, read_json, write_json
from dram_predictor.splits import grouped_folds, split_manifest
from fixtures import make_fixture, read_rows, rewrite_table


class BaselineTests(unittest.TestCase):
    def test_constant_count_baseline_and_four_response_ablations(self):
        with tempfile.TemporaryDirectory() as directory:
            snapshot = Snapshot.load(make_fixture(Path(directory), profiles=6, conditions_per_profile=1))
            view = snapshot.view(snapshot.development_conditions)
            fold = grouped_folds(view)[0]
            baseline = constant_native_baseline(fold.train, fold.validation)
            self.assertAlmostEqual(baseline["native_poisson_nll"], 1.)
            self.assertEqual(baseline["infinite_nll_rows"], 0)
            result = ablations(snapshot, Config(max_epochs=1, patience=1, r_hidden=(4, 4)))
            self.assertFalse(result["sealed_labels_read"])
            for entry in result["folds"]:
                for name in ("mechanism_only", "plain_mlp", "hybrid_no_regularizer",
                             "hybrid_selected_regularizer"):
                    self.assertEqual(entry[name]["status"], "ready")
                    self.assertIn("delta_voltage_V", entry[name]["R_metrics"]["heads"])
                self.assertNotIn("upset", entry["mechanism_only"]["R_metrics"]["heads"])

    def test_tree_baselines_use_frozen_folds_and_exclude_masked_upsets(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            manifest = make_fixture(root, profiles=6, conditions_per_profile=1)
            responses = read_rows(root / "responses.jsonl")
            for row in responses:
                if row["response_id"].endswith(":primary:0003:state:0"):
                    row["masks"]["upset"] = False
            rewrite_table(manifest, "responses.jsonl", responses)

            snapshot = Snapshot.load(manifest)
            view = snapshot.view(snapshot.development_conditions)
            frozen = split_manifest(view, seed=1729)
            split_path = root / "splits.json"
            write_json(split_path, frozen)
            result = tree_baselines(snapshot, Config(), split_path=split_path)

            self.assertEqual(result["kind"], "synthetic_fixture")
            self.assertFalse(result["sealed_labels_read"])
            self.assertEqual(len(result["folds"]), len(frozen["folds"]))
            for actual, expected in zip(result["folds"], frozen["folds"]):
                with self.subTest(fold=expected["fold"]):
                    self.assertEqual(actual["fold"], expected["fold"])
                    for scope in ("train", "validation"):
                        for field in ("condition_ids", "profile_ids"):
                            self.assertEqual(actual[scope][field], expected[scope][field])

                    response = actual["R_tree"]
                    self.assertEqual(response["status"], "ready")
                    upset = response["heads"]["upset"]
                    self.assertEqual(upset["n"], 22)
                    self.assertEqual(upset["positive"], 10)
                    self.assertTrue(0 <= upset["brier"] <= 1)

                    tree_count = actual["F_tree"]
                    self.assertEqual(tree_count["status"], "ready")
                    self.assertEqual(tree_count["scored_rows"], 4)
                    self.assertEqual(tree_count["infinite_nll_rows"], 0)
                    self.assertTrue(math.isfinite(tree_count["native_poisson_nll"]))

                    constant = actual["F_constant"]
                    self.assertAlmostEqual(constant["native_poisson_nll"], 1.)
                    self.assertEqual(constant["sigma_cm2_per_bit"], [1 / 3e8, 1 / 3e8])
                    self.assertNotIn("training_footprint", constant)

    def test_cli_fits_a_count_tree_at_small_rates_and_preserves_zero_counts(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            manifest = make_fixture(root / "snapshot", profiles=6, conditions_per_profile=2)
            counts = read_rows(manifest.parent / "counts.jsonl")
            for row in counts:
                high_energy = row["condition_id"].endswith(":01")
                row["fluence_cm2"] = 2e12 if high_energy else 1e12
                row["bit_errors"] = (4 if high_energy else 1) if row["state"] == 0 else 0
            rewrite_table(manifest, "counts.jsonl", counts)
            prepared, output = root / "prepared", root / "run"

            with redirect_stdout(StringIO()):
                self.assertEqual(main(["prepare", str(manifest), "--out", str(prepared)]), 0)
                self.assertEqual(main(["train", str(manifest), "--prepared", str(prepared), "--out",
                                       str(output), "--stage", "tree-baselines", "--execute"]), 0)

            result = read_json(output / "tree_baselines.json")
            self.assertEqual(result["kind"], "synthetic_fixture")
            for fold in result["folds"]:
                tree, constant = fold["F_tree"], fold["F_constant"]
                self.assertEqual(tree["fits"], 1)
                self.assertEqual(tree["state_methods"]["1"], "zero training counts")
                self.assertLess(tree["native_poisson_nll"], constant["native_poisson_nll"])
