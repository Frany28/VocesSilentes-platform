"""Pruebas del exportador UNIMET usando ejemplos geométricos sintéticos."""
import importlib.util
from pathlib import Path
import tempfile
import unittest

import numpy as np

MODULE = Path(__file__).resolve().parents[1] / "scripts" / "export-unimet-static.py"
spec = importlib.util.spec_from_file_location("unimet_static_export", MODULE)
exporter = importlib.util.module_from_spec(spec)
spec.loader.exec_module(exporter)


class ExportUnimetStaticTests(unittest.TestCase):
    def test_exports_static_without_fake_sequences_or_identity(self):
        with tempfile.TemporaryDirectory() as root:
            path = Path(root) / "b"
            path.mkdir()
            data = np.zeros((21, 3), dtype=np.float32)
            data[9] = [0.1, 0.2, 0.3]
            np.save(path / "pose.npy", data)
            result = exporter.export(Path(root))
            self.assertEqual(result["coverage"]["B"], 1)
            self.assertEqual(result["coverage"]["A"], 0)
            self.assertEqual(result["samples"][0]["label"], "B")
            self.assertEqual(len(result["samples"][0]["points"]), 21)
            for field in ["frames", "participantId", "observedHand", "partition", "consent"]:
                self.assertNotIn(field, result["samples"][0])
            self.assertNotIn("Ñ", result["labels"])
            self.assertNotIn("J", result["labels"])

    def test_rejects_invalid_npy_and_skips_dynamic(self):
        with tempfile.TemporaryDirectory() as root:
            root = Path(root)
            (root / "a").mkdir()
            (root / "j").mkdir()
            np.save(root / "a" / "bad.npy", np.zeros((21, 3), dtype=np.float32))
            np.save(root / "j" / "movementless.npy", np.ones((21, 3), dtype=np.float32))
            result = exporter.export(root)
            self.assertEqual(result["samples"], [])
            self.assertEqual(len(result["rejected"]), 1)


if __name__ == "__main__":
    unittest.main()
