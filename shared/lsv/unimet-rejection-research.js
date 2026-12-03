import { normalizeUnimetWorldPose } from './unimet-world-pose.js';
import { predictUnimetSvmResearch, validatePortableSvm } from './unimet-svm-research.js';

export const UNIMET_REJECTION_FORMAT = 'VOCESSILENTES_UNIMET_REJECTION_RESEARCH_V1';

/**
 * Rechazo geométrico basado en letras externas A/E/I/O/U, no en NONE real.
 * Mantiene el artefacto exclusivamente como investigación.
 * @param {object} model SVM portable original.
 * @param {object} calibration Reporte de calibración de rechazo.
 * @returns {object} Calibración validada.
 */
export function validateUnimetRejectionResearch(model, calibration) {
  validatePortableSvm(model);
  const thresholds = calibration?.rejection?.thresholds ?? calibration?.thresholds;
  const source = calibration?.source_zip_sha256 ?? calibration?.sourceSha256;
  if (
    !calibration ||
    (calibration.format !== UNIMET_REJECTION_FORMAT &&
      calibration.format !== 'VOCESSILENTES_UNIMET_REJECTION_RESEARCH_V1') ||
    calibration.status !== 'RESEARCH_NOT_FOR_PRACTICE' ||
    source !== model.sourceSha256 ||
    !thresholds ||
    Object.keys(thresholds).length !== model.labels.length ||
    model.labels.some(
      (letter) => !Number.isFinite(thresholds[letter]) || thresholds[letter] <= 0,
    ) ||
    (calibration.rejection?.noneCalibrated ?? calibration.noneCalibrated) !== false ||
    (calibration.rejection?.independentEvaluation ?? calibration.independentEvaluation) !== false
  )
    throw new Error('Calibración de rechazo UNIMET incompatible o sin procedencia');
  return calibration;
}

/**
 * Comprueba si la candidata de la SVM supera el umbral medido para su clase.
 * Este resultado NO se conecta a Práctica: faltan negativos NONE reales,
 * cobertura por mano y prueba independiente de participantes.
 * @param {object} model SVM de investigación.
 * @param {object} calibration Umbrales basados en datos UNIMET reales.
 * @param {number[][]} worldPoints Puntos tridimensionales WORLD de la cámara.
 * @returns {object} Evidencia técnica sin confirmar acierto educativo.
 */
export function assessUnimetRejectionResearch(model, calibration, worldPoints) {
  validateUnimetRejectionResearch(model, calibration);
  const prediction = predictUnimetSvmResearch(model, worldPoints);
  const normalized = normalizeUnimetWorldPose(worldPoints);
  const scaled = normalized
    .flat()
    .map((value, index) => (value - model.mean[index]) / model.scale[index]);
  const position = model.labels.indexOf(prediction.candidate);
  const start = model.nSupport.slice(0, position).reduce((sum, count) => sum + count, 0);
  const end = start + model.nSupport[position];
  let squaredNearest = Infinity;
  for (let i = start; i < end; i += 1) {
    let squared = 0;
    for (let k = 0; k < 63; k += 1) squared += (scaled[k] - model.supportVectors[i][k]) ** 2;
    squaredNearest = Math.min(squaredNearest, squared);
  }
  const distance = Math.sqrt(squaredNearest / 63);
  const threshold = (calibration.rejection?.thresholds ?? calibration.thresholds)[
    prediction.candidate
  ];
  const withinCalibratedDistance = distance <= threshold;
  return {
    candidate: prediction.candidate,
    distance,
    threshold,
    withinCalibratedDistance,
    // Nunca aceptar académicamente a partir de negativos de vocales únicamente.
    accepted: false,
    status: 'RESEARCH_NOT_FOR_PRACTICE',
    reason: withinCalibratedDistance ? 'NONE_NOT_CALIBRATED' : 'GEOMETRIC_REJECTION',
  };
}
