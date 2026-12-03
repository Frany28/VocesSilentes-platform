"""Pruebas sintéticas del entrenador; no miden precisión de señas reales."""
import importlib.util
from pathlib import Path
import tempfile
import unittest
import numpy as np

SOURCE = Path(__file__).resolve().parents[1] / "scripts" / "train-unimet-consonants.py"
spec = importlib.util.spec_from_file_location("unimet_consonant_research", SOURCE)
module = importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)


class TrainingResearchTests(unittest.TestCase):
    def test_all_static_consonants_only_and_reproducible(self):
        with tempfile.TemporaryDirectory() as root:
            base = Path(root)
            for class_index, letter in enumerate(module.CONSONANTS):
                folder = base / letter.lower()
                folder.mkdir()
                for index in range(4):
                    pose = np.array(
                        [[np.sin((point + 1) * (class_index + 1) * .2),
                          point * .03 + index * .002,
                          np.cos(point * .1 + index * .03)] for point in range(21)],
                        dtype=np.float32,
                    )
                    np.save(folder / f"{index}.npy", pose)
            first, second = module.train(base), module.train(base)
            self.assertEqual(first, second)
            self.assertEqual(len(first["letters"]), 19)
            self.assertEqual(len(first["prototypes"]), 57)
            self.assertEqual(first["status"], "RESEARCH_NOT_FOR_PRACTICE")
            self.assertIsNone(first["evaluation"])
            for letter in ("J", "Ñ", "Z"):
                self.assertNotIn(letter, first["letters"])

    def test_missing_data_is_not_silently_filled(self):
        with tempfile.TemporaryDirectory() as root:
            with self.assertRaisesRegex(ValueError, "insufficient real poses"):
                module.train(Path(root))

    def test_invalid_pose_rejected(self):
        with tempfile.TemporaryDirectory() as root:
            path = Path(root) / "bad.npy"
            np.save(path, np.full((21, 3), np.nan, dtype=np.float32))
            with self.assertRaisesRegex(ValueError, "nonfinite"):
                module.load_pose(path)


if __name__ == "__main__":
    unittest.main()
