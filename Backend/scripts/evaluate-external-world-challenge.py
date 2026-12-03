"""Evalúa muestras WORLD externas contra el filtro SVM de UNIMET.

Requiere numpy, scikit-learn, joblib. El archivo GestureFlow es
QUARANTINE_NOT_TRAINING_DATA: ningún ejemplo se aprueba como NONE.
Este informe solo mide similitud geométrica; no recalibra umbrales.
"""
import argparse
from collections import Counter
from hashlib import sha256
from io import BytesIO
import json
from pathlib import Path
import zipfile

import joblib
import numpy as np

LABELS = frozenset("BCDFGHKLMNPQRSTVWXY")
GESTURES = ("CloseFist", "IndexUp", "OkSign", "OpenHand", "ThumbsUp")


def normalize_world(points):
    pose = np.asarray(points, dtype=np.float64)
    if pose.shape != (21, 3) or not np.isfinite(pose).all():
        raise ValueError("Se requieren 21 puntos WORLD tridimensionales finitos")
    centered = pose - pose.mean(axis=0)
    radius = np.linalg.norm(centered, axis=1).max()
    if radius < 1e-8 or np.linalg.norm(pose[9] - pose[0]) < 1e-8:
        raise ValueError("Geometría de mano degenerada")
    return (centered / radius).reshape(63)


def load_candidates(path):
    with zipfile.ZipFile(path) as archive:
        names = [name for name in archive.namelist() if name.endswith("gestureflow-world-candidates.json")]
        if len(names) != 1:
            raise ValueError("Falta el JSON de GestureFlow o está duplicado")
        if archive.getinfo(names[0]).file_size > 16 * 1024 * 1024:
            raise ValueError("Archivo externo demasiado grande")
        data = json.loads(archive.read(names[0]))
    if data.get("status") != "QUARANTINE_NOT_TRAINING_DATA" or (
        data.get("labelsValidatedByLsv") is not False
    ):
        raise ValueError("Solo se admiten candidatas sin revisión lingüística")
    records = data.get("records")
    if not isinstance(records, list) or len(records) > 5000 or not records:
        raise ValueError("Colección vacía o excesiva")
    seen = set()
    for row in records:
        if (row.get("status") != "CANDIDATE_PENDING_LSV_REVIEW"
                or row.get("label") is not None or row.get("negativeFor") is not None
                or row.get("originalGesture") not in GESTURES
                or row.get("hand") != "Right"
                or not isinstance(row.get("participantId"), str)
                or row.get("id") in seen):
            raise ValueError("Se detectaron etiquetas NONE inventadas o muestras repetidas")
        seen.add(row["id"])
        normalize_world(row["points"])
    return records


def evaluate(records, pipeline, calibration):
    thresholds = calibration["rejection"]["thresholds"]
    if (calibration["status"] != "RESEARCH_NOT_FOR_PRACTICE"
            or calibration["rejection"]["noneCalibrated"] is not False
            or calibration["rejection"]["independentEvaluation"] is not False
            or set(thresholds) != LABELS):
        raise ValueError("Calibración de investigación incompatible")
    scaler = pipeline.named_steps["standardscaler"]
    svm = pipeline.named_steps["svc"]
    if set(map(str, svm.classes_)) != LABELS or svm.kernel != "rbf":
        raise ValueError("SVM incompatible con las consonantes estáticas")
    x = np.stack([normalize_world(r["points"]) for r in records])
    predictions = pipeline.predict(x)
    scaled = scaler.transform(x)
    starts = np.r_[0, np.cumsum(svm.n_support_)]
    positions = {str(label): i for i, label in enumerate(svm.classes_)}
    grouped = {}
    accepted_total = 0
    for row, label, point in zip(records, predictions, scaled):
        label = str(label)
        j = positions[label]
        distances = ((svm.support_vectors_[starts[j]:starts[j+1]] - point) ** 2).sum(axis=1)
        distance = float(np.sqrt(distances.min() / 63))
        within = distance <= thresholds[label]
        accepted_total += int(within)
        key = row["originalGesture"]
        entry = grouped.setdefault(key, {"count": 0, "within": 0, "candidates": Counter(),
                                          "withinCandidates": Counter(), "participants": set()})
        entry["count"] += 1
        entry["within"] += int(within)
        entry["candidates"][label] += 1
        if within:
            entry["withinCandidates"][label] += 1
        entry["participants"].add(row["participantId"])
    by_gesture = {}
    for gesture, row in sorted(grouped.items()):
        by_gesture[gesture] = {
            "count": row["count"], "geometricRejections": row["count"] - row["within"],
            "withinThreshold": row["within"], "withinRate": row["within"] / row["count"],
            "candidateCounts": dict(sorted(row["candidates"].items())),
            "withinCandidateCounts": dict(sorted(row["withinCandidates"].items())),
            "participantCount": len(row["participants"]),
        }
    return {
        "format": "VOCESSILENTES_EXTERNAL_WORLD_CHALLENGE_V1",
        "status": "RESEARCH_NOT_FOR_PRACTICE",
        "labeledNoneCount": 0, "linguisticLsvReview": False, "rightHandOnly": True,
        "splitByParticipant": False, "thresholdsModified": False,
        "total": len(records), "geometricRejections": len(records) - accepted_total,
        "withinThreshold": accepted_total, "byGesture": by_gesture,
        "warning": (
            "La prueba muestra solo proximidad geométrica en poses externas. "
            "No son ejemplos NONE verificados, no validan LSV, no habilitan práctica."
        ),
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--candidates", type=Path, required=True)
    parser.add_argument("--model", type=Path, required=True,
                        help="ZIP local propio con modelo_investigacion.joblib")
    parser.add_argument("--calibration", type=Path, required=True,
                        help="ZIP con calibracion_rechazo_unimet.json")
    parser.add_argument("--output", type=Path, required=True)
    args = parser.parse_args()
    if args.output.exists():
        parser.error("El informe ya existe; no se sobrescribe")
    records = load_candidates(args.candidates)
    # joblib usa pickle: abrir SOLO el archivo propio confiable de VocesSilentes.
    with zipfile.ZipFile(args.model) as archive:
        training = joblib.load(BytesIO(archive.read("modelo_investigacion.joblib")))
    with zipfile.ZipFile(args.calibration) as archive:
        calibration = json.loads(archive.read("calibracion_rechazo_unimet.json"))
    if calibration["source_zip_sha256"] != training["source_sha256"]:
        parser.error("Modelo y calibración no corresponden al mismo origen")
    report = evaluate(records, training["estimator"], calibration)
    report["modelSourceSha256"] = calibration["source_zip_sha256"]
    report["candidatesSha256"] = sha256(args.candidates.read_bytes()).hexdigest()
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(json.dumps(report, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"{report['total']} gestos externos: {report['geometricRejections']} "
          f"rechazos geométricos, {report['withinThreshold']} dentro del umbral. "
          "0 ejemplos NONE aprobados")


if __name__ == "__main__":
    main()
