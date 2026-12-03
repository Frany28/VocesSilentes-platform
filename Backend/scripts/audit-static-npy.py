"""Inventario privado de posturas UNIMET. Uso: python .../audit-static-npy.py directorio."""

import argparse
from collections import Counter
import hashlib
import io
import json
from pathlib import Path

import numpy as np


def audit(directory):
    """Lee únicamente matrices numéricas 21x3. El informe no contiene puntos ni nombres."""
    seen = {}
    rows = {}
    for label in [*"ABCDEFGHIJKLMNÑOPQRSTUVWXYZ", "NONE"]:
        counts = Counter(files=0, finite_poses=0, duplicate_poses=0, invalid=0)
        rows[label] = counts
        for path in sorted((directory / label.lower()).glob("*.npy")):
            counts["files"] += 1
            try:
                with path.open("rb") as handle:
                    payload = handle.read(8193)
                if len(payload) > 8192:
                    raise ValueError("size")
                stream = io.BytesIO(payload)
                version = np.lib.format.read_magic(stream)
                if version != (1, 0):
                    raise ValueError("version")
                shape, _, dtype = np.lib.format.read_array_header_1_0(stream)
                if shape != (21, 3) or dtype.kind != "f" or dtype.itemsize not in (4, 8):
                    raise ValueError("shape or dtype")
                if len(payload) - stream.tell() != 63 * dtype.itemsize:
                    raise ValueError("length")
                pose = np.load(io.BytesIO(payload), allow_pickle=False)
                if not np.isfinite(pose).all() or np.linalg.norm(pose[9] - pose[0]) < 1e-6:
                    raise ValueError("geometry")
                counts["finite_poses"] += 1
                key = hashlib.sha256(pose.astype("<f8").tobytes()).digest()
                if key in seen:
                    counts["duplicate_poses"] += 1
                    if seen[key] != label:
                        counts["conflicting_label"] += 1
                else:
                    seen[key] = label
            except (OSError, ValueError, EOFError):
                counts["invalid"] += 1
    return {"format": "unimet-static-inspection-v1", "labels": rows}


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("directory", type=Path)
    args = parser.parse_args()
    if not args.directory.is_dir():
        parser.error("Se necesita un directorio de carpetas por letra.")
    print(json.dumps(audit(args.directory), indent=2))
