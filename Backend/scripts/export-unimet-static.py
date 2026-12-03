"""Exporta posturas UNIMET como investigación; NO son datasets LSV v2.

Los archivos usan puntos MediaPipe WORLD normalizados por centroide/radio
(según el cuaderno público de Han y Montilla). No se inventan grabaciones,
manos, personas, sesiones, consentimiento, particiones ni etiquetas revisadas.

Uso: python Backend/scripts/export-unimet-static.py DIR --output .local/unimet-static-research.json
"""
import argparse
import hashlib
import json
from pathlib import Path

import numpy as np

STATIC_LABELS = tuple(letter for letter in "ABCDEFGHIJKLMNOPQRSTUVWXYZ" if letter not in "JZ")
MAX_FILE_BYTES = 8192


def read_pose(path: Path):
    if path.is_symlink() or not path.is_file():
        raise ValueError("symlink or not a regular file")
    if path.stat().st_size > MAX_FILE_BYTES:
        raise ValueError("file too large")
    raw = path.read_bytes()
    array = np.load(path, allow_pickle=False)
    if array.shape != (21, 3) or array.dtype.kind != "f" or array.dtype.itemsize not in (4, 8):
        raise ValueError("expected float 21x3")
    if not np.isfinite(array).all():
        raise ValueError("nonfinite points")
    pose = array.astype(np.float64)
    if np.linalg.norm(pose[0] - pose[9]) < 1e-6:
        raise ValueError("degenerate palm")
    if np.max(np.linalg.norm(pose, axis=1)) < 1e-6:
        raise ValueError("empty points")
    return pose, hashlib.sha256(raw).hexdigest()


def export(directory: Path):
    if not directory.is_dir():
        raise ValueError("data directory not found")
    rows, errors, by_label = [], [], {}
    for label in STATIC_LABELS:
        count = 0
        for path in sorted((directory / label.lower()).glob("*.npy")):
            try:
                pose, sha = read_pose(path)
                rows.append({"label": label, "sourceSha256": sha, "points": pose.tolist()})
                count += 1
            except (OSError, ValueError, EOFError) as exc:
                errors.append({"label": label, "filename": path.name, "problem": str(exc)})
        by_label[label] = count
    return {
        "format": "UNIMET_WORLD_STATIC_RESEARCH_V1",
        "source": "https://github.com/Han-Montilla/Traductor-LSV",
        "coordinateConvention": "MEDIAPIPE_WORLD_CENTROID_RADIUS_NORMALIZED",
        "labels": list(STATIC_LABELS),
        "coverage": by_label,
        "samples": rows,
        "rejected": errors,
        "limitations": [
            "No es un dataset JSON LSV v2 ni puede importarse como secuencias temporales.",
            "Mano, participante, sesion, permiso y particion no verificables con estos archivos.",
            "Las coordenadas mundiales normalizadas no equivalen a puntos de imagen de la camara.",
            "J y Z no se exportan: necesitan trayectoria; Ñ y NONE no existen en el indice inspeccionado.",
            "No usar para evaluacion independiente ni publicar un modelo de reconocimiento sin pruebas reales.",
        ],
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("directory", type=Path)
    parser.add_argument("--output", required=True, type=Path)
    args = parser.parse_args()
    report = export(args.directory)
    if not report["samples"]:
        parser.error("No se encontraron posturas estaticas validas; no se creo un archivo vacio")
    args.output.parent.mkdir(parents=True, exist_ok=True)
    if args.output.exists():
        parser.error("El destino existe; elige otro nombre para no sobrescribir datos")
    args.output.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"{len(report['samples'])} posturas exportadas; {len(report['rejected'])} rechazadas. Uso: investigacion, no entrenar LSV v2")


if __name__ == "__main__":
    main()
