import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  PORTABLE_SVM_FORMAT,
  predictUnimetSvmResearch,
  validatePortableSvm,
} from '../../shared/lsv/unimet-svm-research.js';
import { validateModel } from '../../shared/lsv/classifier.js';

const labels = [...'BCDFGHKLMNPQRSTVWXY'];
const pose = Array.from({ length: 21 }, (_, i) => [i * 0.01, Math.sin(i / 3) * 0.1, i * 0.002]);
const fixture = () => ({
  format: PORTABLE_SVM_FORMAT,
  status: 'RESEARCH_NOT_FOR_PRACTICE',
  featureConvention: 'MEDIAPIPE_WORLD_CENTROID_RADIUS_NORMALIZED',
  independentEvaluation: false,
  noneCalibrated: false,
  labels,
  mean: Array(63).fill(0),
  scale: Array(63).fill(1),
  gamma: 1 / 63,
  nSupport: Array(19).fill(1),
  supportVectors: Array.from({ length: 19 }, () => Array(63).fill(0)),
  dualCoef: Array.from({ length: 18 }, () => Array(19).fill(0)),
  intercept: Array(171).fill(1),
});

test('SVM portable: predicción geométrica nunca confirma una seña', () => {
  const model = fixture();
  assert.equal(validatePortableSvm(model), model);
  const result = predictUnimetSvmResearch(model, pose);
  assert.ok(labels.includes(result.candidate));
  assert.equal(result.accepted, false);
  assert.equal(result.reason, 'NONE_NOT_CALIBRATED');
  assert.equal(result.status, 'RESEARCH_NOT_FOR_PRACTICE');
  assert.throws(() => validateModel(model), /incompatible/);
});

test('SVM portable: no admite clases ajenas, dimensiones falsas ni resultados públicos', () => {
  const model = fixture();
  assert.throws(
    () => validatePortableSvm({ ...model, labels: [...labels.slice(0, -1), 'Ñ'] }),
    /Etiquetas/,
  );
  assert.throws(() => validatePortableSvm({ ...model, noneCalibrated: true }), /incompatible/);
  assert.throws(
    () => validatePortableSvm({ ...model, independentEvaluation: true }),
    /incompatible/,
  );
  assert.throws(() => validatePortableSvm({ ...model, supportVectors: [[0]] }), /Coeficientes/);
  assert.throws(() => predictUnimetSvmResearch(model, [[0, 0, 0]]), /21 puntos/);
});
