import { predictSequence } from './classifier.js';
import { classificationMetrics } from './metrics.js';
import { LSV_MOTION_LETTERS } from './labels.js';

function captureType(label) {
  if (label === 'NONE') return 'background';
  return LSV_MOTION_LETTERS.includes(label) ? 'dynamic' : 'static';
}

function captureMetrics(observations, labels) {
  return Object.fromEntries(
    ['static', 'dynamic', 'background'].map((type) => {
      const rows = observations.filter((row) => row.captureType === type);
      const { total, correct, errors, abstained, accuracy } = classificationMetrics(rows, labels);
      return [type, { total, correct, errors, abstained, accuracy }];
    }),
  );
}

/**
 * Evalúa el DTW en test sin ajustar prototipos, radios ni etiquetas a partir de sus resultados.
 * @param {object} model Modelo experimental.
 * @param {object[]} records Registros preparados con identidad seudónima y secuencia validada.
 * @returns {object} Métricas globales, por lateralidad y tipo de seña, y predicciones sin landmarks.
 * @throws {Error} Hay clases de prueba ajenas al modelo.
 */
export function evaluateLsvModel(model, records) {
  const observations = records
    .filter((sample) => sample.partition === 'test')
    .sort((a, b) => a.id.localeCompare(b.id, 'en'))
    .map((sample) => {
      const prediction = predictSequence(model, sample.sequence, sample.hand);
      return {
        id: sample.id,
        participantId: sample.participantId,
        hand: sample.hand,
        expected: sample.label,
        captureType: captureType(sample.label),
        observedFrames: sample.frames.length,
        observedDurationMs: sample.frames.at(-1).t - sample.frames[0].t,
        predicted: prediction.label ?? (prediction.reason === 'BACKGROUND' ? 'NONE' : 'UNSURE'),
        reason: prediction.reason,
      };
    });
  return {
    ...classificationMetrics(observations, model.labels),
    byCaptureType: captureMetrics(observations, model.labels),
    byHand: Object.fromEntries(
      ['Left', 'Right'].map((hand) => [
        hand,
        classificationMetrics(
          observations.filter((sample) => sample.hand === hand),
          model.labels,
        ),
      ]),
    ),
    observations,
  };
}
