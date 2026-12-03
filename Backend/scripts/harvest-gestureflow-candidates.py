"""Descarga GestureFlow WORLD como candidatos a negativos LSV SIN etiquetar NONE.

Uso (solo investigación): python Backend/scripts/harvest-gestureflow-candidates.py --output .local/gestureflow-world-candidates.json

El origen documenta 735 posturas de 4 personas, SOLO mano derecha, y 5 gestos
que pueden coincidir con letras LSV. El resultado se mantiene en cuarentena.
No se puede importar como NONE ni usar en los ejercicios del alumnado.
"""
import argparse
from datetime import datetime, timezone
import hashlib
import json
from pathlib import Path
import re
from urllib.request import Request, urlopen

SOURCE_REPO = "Laidwin/GestureFlow"
SOURCE_COMMIT = "0a0a53849deb0ca83cbe8327b21f67207ebfe3c5"
SOURCE_URL = "https://github.com/Laidwin/GestureFlow"
GESTURES = ("CloseFist", "IndexUp", "OkSign", "OpenHand", "ThumbsUp")
PARTICIPANTS = ("Jules", "Martin", "Matthias", "William")
POINT_NAMES = (
    "WRIST", "THUMB_CMC", "THUMB_MCP", "THUMB_IP", "THUMB_TIP",
    "INDEX_FINGER_MCP", "INDEX_FINGER_PIP", "INDEX_FINGER_DIP",
    "INDEX_FINGER_TIP", "MIDDLE_FINGER_MCP", "MIDDLE_FINGER_PIP",
    "MIDDLE_FINGER_DIP", "MIDDLE_FINGER_TIP", "RING_FINGER_MCP",
    "RING_FINGER_PIP", "RING_FINGER_DIP", "RING_FINGER_TIP",
    "PINKY_MCP", "PINKY_PIP", "PINKY_DIP", "PINKY_TIP",
)
FORMAT = "VOCESSILENTES_WORLD_GESTURE_CANDIDATES_V1"
MAX_BYTES = 1024 * 1024


def fetch_file(gesture, person):
    filename = f"{gesture}_{person}.json"
    url = (f"https://raw.githubusercontent.com/{SOURCE_REPO}/"
           f"{SOURCE_COMMIT}/data/raw/{filename}")
    req = Request(url, headers={"User-Agent": "VocesSilentes-dataset-audit/1.0"})
    with urlopen(req, timeout=30) as response:
        payload = response.read(MAX_BYTES + 1)
    if len(payload) > MAX_BYTES:
        raise ValueError(f"Archivo de origen demasiado grande: {filename}")
    return filename, payload


def import_records(filename, payload):
    parsed = json.loads(payload)
    rows = parsed.get("result")
    if not isinstance(rows, list) or not 1 <= len(rows) <= 400:
        raise ValueError(f"Archivo sin capturas WORLD: {filename}")
    gesture, person = filename[:-5].split("_", 1)
    if gesture not in GESTURES or person not in PARTICIPANTS:
        raise ValueError("Clase o participante inesperado")
    output = []
    for index, entry in enumerate(rows):
        if not isinstance(entry, dict) or len(entry) != 1:
            raise ValueError(f"Muestra inválida {filename} #{index}")
        sample_id, landmarks = next(iter(entry.items()))
        if not re.fullmatch(r"[a-zA-Z0-9_]{4,90}", sample_id) or not isinstance(landmarks, dict):
            raise ValueError("Identificador o puntos inválidos")
        if set(landmarks) != set(POINT_NAMES):
            raise ValueError(f"21 puntos WORLD incompletos: {sample_id}")
        points = []
        for name in POINT_NAMES:
            landmark = landmarks[name]
            if not isinstance(landmark, dict) or set(landmark) != {"x", "y", "z"}:
                raise ValueError(f"Punto inválido {sample_id}:{name}")
            triple = [landmark[axis] for axis in ("x", "y", "z")]
            if any(type(value) not in (float, int) or
                   not (-10 <= value <= 10) for value in triple):
                raise ValueError(f"Valor WORLD inválido {sample_id}:{name}")
            points.append(triple)
        wrist, middle = points[0], points[9]
        if sum((a - b) ** 2 for a, b in zip(wrist, middle)) < 1e-12:
            raise ValueError("Palma degenerada")
        output.append({
            "id": f"{gesture}_{person}_row_{index + 1}",
            "sourceSampleId": sample_id,
            "originalGesture": gesture,
            "participantId": f"gestureflow_{person.lower()}",
            "hand": "Right",
            "points": points,
            "status": "CANDIDATE_PENDING_LSV_REVIEW",
            "label": None,
            "negativeFor": None,
        })
    return output


def build_pack(fetch=fetch_file):
    records = []
    provenance = []
    seen = set()
    for gesture in GESTURES:
        for person in PARTICIPANTS:
            filename, payload = fetch(gesture, person)
            for sample in import_records(filename, payload):
                if sample["id"] in seen:
                    raise ValueError(f"Muestra repetida: {sample['id']}")
                seen.add(sample["id"])
                records.append(sample)
            provenance.append({
                "file": filename,
                "sha256": hashlib.sha256(payload).hexdigest(),
                "url": f"{SOURCE_URL}/blob/{SOURCE_COMMIT}/data/raw/{filename}",
            })
    if len(records) < 400:
        raise ValueError(f"Cantidad inesperadamente baja: {len(records)}")
    return {
        "format": FORMAT,
        "status": "QUARANTINE_NOT_TRAINING_DATA",
        "license": {
            "id": "MIT",
            "original": f"{SOURCE_URL}/blob/{SOURCE_COMMIT}/LICENSE",
            "attribution": "GestureFlow - William Machecourt (2024), contributors Jules, Martin, Matthias, William",
        },
        "source": SOURCE_URL,
        "sourceCommit": SOURCE_COMMIT,
        "coordinateConvention": "MEDIAPIPE_WORLD_UNMIRRORED",
        "labelsValidatedByLsv": False,
        "scope": "FIVE_GESTURES_RIGHT_HAND_ONLY",
        "explanation": (
            "Estas posturas reales pueden coincidir con letras LSV. "
            "NO son NONE y no son aptas para entrenar rechazo hasta su revisión experta."
        ),
        "records": records,
        "provenance": provenance,
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", required=True, type=Path)
    options = parser.parse_args()
    if options.output.exists():
        parser.error("No se sobrescriben paquetes existentes")
    pack = build_pack()
    options.output.parent.mkdir(parents=True, exist_ok=True)
    with options.output.open("x", encoding="utf-8") as handle:
        json.dump(pack, handle, ensure_ascii=False, separators=(",", ":"), allow_nan=False)
        handle.write("\n")
    print(f"{len(pack['records'])} candidatos WORLD en cuarentena; 0 NONE aprobados")


if __name__ == "__main__":
    main()
