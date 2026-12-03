"""Entrena prototipos de investigación para 19 consonantes estáticas UNIMET.

python Backend/scripts/train-unimet-consonants.py DATOS --output .local/unimet-consonants.json

No genera un modelo para Práctica: faltan NONE, lateralidad, datos por
participante y evaluación independiente. Los dibujos LSV no son muestras.
"""
import argparse
from collections import Counter
import hashlib
import json
from pathlib import Path

import numpy as np

CONSONANTS = tuple(c for c in "BCDFGHJKLMNÑPQRSTVWXYZ" if c not in "JÑZ")


def load_pose(path):
    if path.is_symlink() or not path.is_file() or path.stat().st_size > 8192:
        raise ValueError("unsafe source file")
    with path.open("rb") as handle:
        pose = np.load(handle, allow_pickle=False)
    if pose.shape != (21, 3) or pose.dtype.kind != "f" or pose.dtype.itemsize not in (4, 8):
        raise ValueError("expected 21x3 floating point landmarks")
    if not np.isfinite(pose).all():
        raise ValueError("nonfinite landmarks")
    pose = pose.astype(np.float64)
    if np.linalg.norm(pose[9] - pose[0]) < 1e-6:
        raise ValueError("degenerate palm")
    centered = pose - pose.mean(axis=0)
    radius = np.linalg.norm(centered, axis=1).max()
    if radius < 1e-8:
        raise ValueError("degenerate landmarks")
    return centered / radius


def train(directory, *, max_per_label=3, minimum=4):
    if not directory.is_dir():
        raise ValueError("dataset directory not found")
    if not (1 <= max_per_label <= 10 and minimum >= 2):
        raise ValueError("invalid selection parameters")
    rows, rejected, seen = [], [], set()
    for label in CONSONANTS:
        for path in sorted((directory / label.lower()).glob("*.npy")):
            try:
                pose = load_pose(path)
                fingerprint = hashlib.sha256(np.round(pose, 7).tobytes()).hexdigest()
                if fingerprint in seen:
                    raise ValueError("duplicate geometry")
                seen.add(fingerprint)
                rows.append((label, fingerprint, pose))
            except (ValueError, OSError, EOFError) as exc:
                rejected.append({"letter": label, "filename": path.name, "reason": str(exc)})
    counts = Counter(label for label, _, _ in rows)
    missing = [letter for letter in CONSONANTS if counts[letter] < minimum]
    if missing:
        raise ValueError("insufficient real poses for: " + ", ".join(missing))
    prototypes = []
    for letter in CONSONANTS:
        pool = sorted(((sha, pose) for label, sha, pose in rows if label == letter),
                      key=lambda item: item[0])
        selected = [pool.pop(0)]
        while pool and len(selected) < max_per_label:
            distances = [min(np.linalg.norm(pose - own) / np.sqrt(63)
                             for _, own in selected) for _, pose in pool]
            index = max(range(len(distances)), key=lambda i: (distances[i], -i))
            selected.append(pool.pop(index))
        for fingerprint, pose in selected:
            prototypes.append({"label": letter, "sourceSha256": fingerprint,
                               "points": pose.tolist()})
    return {
        "format": "VOCESSILENTES_UNIMET_CONSONANTS_RESEARCH_V1",
        "source": "https://github.com/Han-Montilla/Traductor-LSV",
        "coordinates": "MEDIAPIPE_WORLD_CENTROID_RADIUS_NORMALIZED",
        "status": "RESEARCH_NOT_FOR_PRACTICE",
        "letters": list(CONSONANTS),
        "prototypes": prototypes,
        "coverage": {letter: counts[letter] for letter in CONSONANTS},
        "rejected": rejected,
        "evaluation": None,
        "independentEvaluation": False,
        "abstentionCalibrated": False,
        "missing": ["J", "Ñ", "Z", "NONE", "handedness", "signer-IDs",
                    "sessions", "independent test"],
        "warning": "Research only; not validated recognition or deployable practice model.",
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("directory", type=Path)
    parser.add_argument("--output", required=True, type=Path)
    args = parser.parse_args()
    try:
        report = train(args.directory)
        if args.output.exists():
            raise ValueError("output exists; do not overwrite an experiment")
        args.output.parent.mkdir(parents=True, exist_ok=True)
        args.output.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n",
                               encoding="utf-8")
    except (ValueError, OSError) as exc:
        parser.error(str(exc))
    print(json.dumps({"status": report["status"], "prototypes": len(report["prototypes"]),
                      "letters": len(report["letters"]), "output": str(args.output)}))


if __name__ == "__main__":
    main()
