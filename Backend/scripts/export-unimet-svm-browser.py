"""Exporta un SVC RBF propio a JSON ejecutable en navegador para investigación.

PRECAUCIÓN: joblib.load ejecuta pickle. Abrir solo modelos propios confiables.
El JSON resultante NO habilita práctica: falta NONE y evaluación independiente.
"""
import argparse
import json
from pathlib import Path

import joblib

LABELS = list("BCDFGHKLMNPQRSTVWXY")


def export_model(source):
    # No abrir archivos joblib desconocidos ni obtenidos desde usuarios web.
    item = joblib.load(source)
    if item.get("format") != "UNIMET_RESEARCH_19_CONSONANTS_V1":
        raise ValueError("Formato del modelo origen no autorizado")
    pipeline = item["estimator"]
    scaler = pipeline.named_steps["standardscaler"]
    svm = pipeline.named_steps["svc"]
    if svm.kernel != "rbf" or list(svm.classes_) != LABELS:
        raise ValueError("SVM o etiquetas incompatibles")
    if svm.support_vectors_.shape[1] != 63:
        raise ValueError("Características incompatibles")
    return {
        "format": "VOCESSILENTES_UNIMET_SVM_RBF_RESEARCH_V1",
        "status": "RESEARCH_NOT_FOR_PRACTICE",
        "sourceSha256": item["source_sha256"],
        "featureConvention": "MEDIAPIPE_WORLD_CENTROID_RADIUS_NORMALIZED",
        "independentEvaluation": False,
        "noneCalibrated": False,
        "labels": LABELS,
        "mean": scaler.mean_.tolist(),
        "scale": scaler.scale_.tolist(),
        "gamma": float(svm._gamma),
        "supportVectors": svm.support_vectors_.tolist(),
        "nSupport": svm.n_support_.tolist(),
        "dualCoef": svm.dual_coef_.tolist(),
        "intercept": svm.intercept_.tolist(),
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("trusted_joblib", type=Path)
    parser.add_argument("--output", required=True, type=Path)
    args = parser.parse_args()
    if args.output.exists():
        parser.error("El destino ya existe; se evita sobrescribir datos")
    try:
        model = export_model(args.trusted_joblib)
    except (KeyError, ValueError, AttributeError) as error:
        parser.error(str(error))
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(json.dumps(model, separators=(",", ":")) + "\n", encoding="utf-8")
    print(f"Exportados {len(model['supportVectors'])} vectores WORLD (solo investigación)")


if __name__ == "__main__":
    main()
