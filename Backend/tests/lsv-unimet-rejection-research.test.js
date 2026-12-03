import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  assessUnimetRejectionResearch,
  validateUnimetRejectionResearch,
  UNIMET_REJECTION_FORMAT,
} from '../../shared/lsv/unimet-rejection-research.js';

const labels = [...'BCDFGHKLMNPQRSTVWXY'];
const model = () => ({
  format: 'VOCESSILENTES_UNIMET_SVM_RBF_RESEARCH_V1',
  status: 'RESEARCH_NOT_FOR_PRACTICE',
  sourceSha256: 'a'.repeat(64),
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
const calibration = () => ({
  format: UNIMET_REJECTION_FORMAT,
  status: 'RESEARCH_NOT_FOR_PRACTICE',
  source_zip_sha256: 'a'.repeat(64),
  rejection: {
    thresholds: Object.fromEntries(labels.map((letter) => [letter, 0.2])),
    noneCalibrated: false,
    independentEvaluation: false,
  },
});
const points = Array.from({ length: 21 }, (_, i) => [i * 0.01, Math.sin(i / 3) * 0.1, i * 0.002]);

test('el rechazo calibrado funciona como medición y nunca confirma acierto educativo', () => {
  const specimen = model();
  const report = calibration();
  assert.equal(validateUnimetRejectionResearch(specimen, report), report);
  const predicted = assessUnimetRejectionResearch(specimen, report, points);
  assert.ok(labels.includes(predicted.candidate));
  assert.ok(Number.isFinite(predicted.distance));
  assert.ok(Number.isFinite(predicted.threshold));
  assert.equal(predicted.accepted, false);
  assert.equal(predicted.status, 'RESEARCH_NOT_FOR_PRACTICE');
});

test('el rechazo geométrico indica abstención ante puntos alejados', () => {
  const specimen = model();
  const report = calibration();
  for (const letter of labels) report.rejection.thresholds[letter] = 0.00001;
  const predicted = assessUnimetRejectionResearch(specimen, report, points);
  assert.equal(predicted.withinCalibratedDistance, false);
  assert.equal(predicted.reason, 'GEOMETRIC_REJECTION');
  assert.equal(predicted.accepted, false);
});

test('rechaza calibraciones sin procedencia, umbrales completos o negativos reales', () => {
  const specimen = model();
  for (const patch of [
    { source_zip_sha256: 'b'.repeat(64) },
    { rejection: { ...calibration().rejection, thresholds: { B: 0.2 } } },
    { rejection: { ...calibration().rejection, noneCalibrated: true } },
    { rejection: { ...calibration().rejection, independentEvaluation: true } },
  ])
    assert.throws(
      () => validateUnimetRejectionResearch(specimen, { ...calibration(), ...patch }),
      /Calibración/,
    );
});
