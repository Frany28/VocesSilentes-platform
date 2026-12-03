"""Pruebas locales del importador GestureFlow sin conexión a internet."""
import importlib.util
import json
from pathlib import Path
import unittest


SCRIPT = Path(__file__).resolve().parents[1] / "scripts" / "harvest-gestureflow-candidates.py"
spec = importlib.util.spec_from_file_location("gestureflow_candidates", SCRIPT)
module = importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)


def sample_data(gesture="OkSign", person="Jules", count=24):
    rows = []
    for i in range(count):
        points = {}
        for j, name in enumerate(module.POINT_NAMES):
            points[name] = {"x": j * 0.001 + i * 0.00001,
                            "y": j * 0.002, "z": j * 0.0005}
        rows.append({f"{gesture}_{person}_{i + 1}": points})
    return json.dumps({"result": rows}).encode("utf-8")


class GestureflowCandidatesTest(unittest.TestCase):
    def test_original_labels_remain_unreviewed(self):
        records = module.import_records("OkSign_Jules.json", sample_data())
        self.assertEqual(len(records), 24)
        self.assertTrue(all(row["label"] is None for row in records))
        self.assertTrue(all(row["negativeFor"] is None for row in records))
        self.assertTrue(all(row["status"] == "CANDIDATE_PENDING_LSV_REVIEW" for row in records))
        self.assertEqual(len(records[0]["points"]), 21)

    def test_rejects_corrupt_or_short_landmarks(self):
        wrong = json.loads(sample_data().decode("utf-8"))
        first = next(iter(wrong["result"][0].values()))
        first.pop("WRIST")
        with self.assertRaises(ValueError):
            module.import_records("OkSign_Jules.json", json.dumps(wrong).encode("utf-8"))

    def test_quarantine_pack_never_declares_none(self):
        def fake_fetch(gesture, person):
            name = f"{gesture}_{person}.json"
            return name, sample_data(gesture, person)
        pack = module.build_pack(fake_fetch)
        self.assertEqual(pack["status"], "QUARANTINE_NOT_TRAINING_DATA")
        self.assertEqual(len(pack["records"]), 480)
        self.assertFalse(pack["labelsValidatedByLsv"])
        self.assertEqual(len(pack["provenance"]), 20)


if __name__ == "__main__":
    unittest.main()
