/**
 * Inferencia local de la SVM RBF multiclase de scikit-learn/libsvm.
 * Solo investigación. No representa corrección lingüística ni habilita
 * reconocimiento educativo sin negativos y evaluación independiente.
 */
import { normalizeUnimetWorldPose } from './unimet-world-pose.js';

export const PORTABLE_SVM_FORMAT = 'VOCESSILENTES_UNIMET_SVM_RBF_RESEARCH_V1';

export function validatePortableSvm(model) {
  if (
    !model ||
    model.format !== PORTABLE_SVM_FORMAT ||
    model.status !== 'RESEARCH_NOT_FOR_PRACTICE' ||
    model.featureConvention !== 'MEDIAPIPE_WORLD_CENTROID_RADIUS_NORMALIZED' ||
    model.independentEvaluation !== false ||
    model.noneCalibrated !== false ||
    !Array.isArray(model.labels) ||
    model.labels.length !== 19 ||
    !Array.isArray(model.mean) ||
    model.mean.length !== 63 ||
    !Array.isArray(model.scale) ||
    model.scale.length !== 63 ||
    !Array.isArray(model.supportVectors) ||
    !model.supportVectors.length ||
    model.supportVectors.length > 2000 ||
    !Array.isArray(model.nSupport) ||
    model.nSupport.length !== 19 ||
    !Array.isArray(model.dualCoef) ||
    model.dualCoef.length !== 18 ||
    !Array.isArray(model.intercept) ||
    model.intercept.length !== 171 ||
    !(Number.isFinite(model.gamma) && model.gamma > 0)
  )
    throw new Error('SVM de investigación incompatible');
  const expected = Array.from('BCDFGHKLMNPQRSTVWXY');
  if (model.labels.some((label, i) => label !== expected[i]))
    throw new Error('Etiquetas incompatibles');
  const n = model.supportVectors.length;
  if (
    model.nSupport.some((count) => !Number.isSafeInteger(count) || count <= 0) ||
    model.nSupport.reduce((a, b) => a + b, 0) !== n ||
    model.scale.some((v) => !Number.isFinite(v) || v <= 0) ||
    model.mean.some((v) => !Number.isFinite(v)) ||
    model.supportVectors.some(
      (row) => !Array.isArray(row) || row.length !== 63 || row.some((v) => !Number.isFinite(v)),
    ) ||
    model.dualCoef.some(
      (row) => !Array.isArray(row) || row.length !== n || row.some((v) => !Number.isFinite(v)),
    ) ||
    model.intercept.some((v) => !Number.isFinite(v))
  )
    throw new Error('Coeficientes de SVM inválidos');
  return model;
}

/**
 * Predicción geométrica de investigación; nunca emitir como confirmación de seña.
 * Los puntos deben provenir de worldLandmarks (no landmarks de imagen).
 */
export function predictUnimetSvmResearch(model, worldPoints) {
  validatePortableSvm(model);
  const points = normalizeUnimetWorldPose(worldPoints);
  const x = points.flat().map((v, i) => (v - model.mean[i]) / model.scale[i]);
  const kernels = model.supportVectors.map((sv) => {
    let squared = 0;
    for (let k = 0; k < 63; k += 1) squared += (x[k] - sv[k]) ** 2;
    return Math.exp(-model.gamma * squared);
  });
  const starts = [0];
  for (const count of model.nSupport) starts.push(starts.at(-1) + count);
  const votes = Array(19).fill(0);
  let p = 0;
  for (let i = 0; i < 19; i += 1) {
    for (let j = i + 1; j < 19; j += 1) {
      let sum = model.intercept[p++];
      for (let k = starts[i]; k < starts[i + 1]; k += 1)
        sum += model.dualCoef[j - 1][k] * kernels[k];
      for (let k = starts[j]; k < starts[j + 1]; k += 1) sum += model.dualCoef[i][k] * kernels[k];
      votes[sum > 0 ? i : j] += 1;
    }
  }
  const first = votes.indexOf(Math.max(...votes));
  return {
    candidate: model.labels[first],
    votes: votes[first],
    status: 'RESEARCH_NOT_FOR_PRACTICE',
    accepted: false,
    reason: 'NONE_NOT_CALIBRATED',
  };
}
