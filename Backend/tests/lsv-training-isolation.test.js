import { test } from 'node:test';
import assert from 'node:assert/strict';
import { prepareTrainingData } from '../../shared/lsv/training-data.js';
import { trainLsvModel } from '../../shared/lsv/train.js';
import { trainingFingerprint } from '../scripts/lsv/training-fingerprint.js';
import { syntheticDataset } from './fixtures/lsv-synthetic.js';
import { syntheticVideoRecording } from './fixtures/lsv-video-synthetic.js';
import { mirrorFrames } from '../../shared/lsv/handedness.js';

test('test no selecciona prototipos ni calibra radios; su huella identifica el mismo conjunto reservado', () => {
  const samples = syntheticDataset();
  const original = prepareTrainingData(samples);
  const first = trainLsvModel(original, ['A', 'NONE']);
  const altered = structuredClone(samples);
  for (const sample of altered.filter((record) => record.partition === 'test'))
    for (const frame of sample.frames) frame.points[20][1] += 0.1;
  const changed = prepareTrainingData(altered);
  const second = trainLsvModel(changed, ['A', 'NONE']);
  assert.deepEqual(first.model, second.model);
  assert.notEqual(first.report.accuracy, second.report.accuracy);
  assert.notEqual(
    trainingFingerprint(original, first.model).testSetSha256,
    trainingFingerprint(changed, second.model).testSetSha256,
  );
  const reordered = prepareTrainingData([...samples].reverse());
  assert.deepEqual(
    trainLsvModel(reordered, ['A', 'NONE']).model.prototypes,
    first.model.prototypes,
  );
  assert.equal(
    trainingFingerprint(reordered, first.model).testSetSha256,
    trainingFingerprint(original, first.model).testSetSha256,
  );
  assert.equal(first.report.byHand.Left.total, 0);
  assert.equal(first.report.byHand.Left.accuracy, null);
  assert.equal(first.report.byCaptureType.dynamic.accuracy, null);
  assert.equal(first.report.byCaptureType.static.total, 1);
  assert.equal(first.report.byCaptureType.background.total, 1);
  assert.equal(first.report.dataReadiness[0].status, 'INSUFFICIENT_DATA');
});

test('el entrenador revisado separa sesiones y videos incluso con personas e intervalos distintos', () => {
  const samples = syntheticDataset();
  const validation = samples.find((row) => row.partition === 'validation');
  validation.sessionId = samples[0].sessionId;
  assert.throws(() => prepareTrainingData(samples), /grabación o sesión/);

  const first = syntheticVideoRecording('A', 'train');
  const next = syntheticVideoRecording('NONE', 'validation');
  next.source.sha256 = first.source.sha256;
  assert.ok(next.source.startMs > first.source.endMs);
  assert.throws(() => prepareTrainingData([first, next]), /grabación o sesión/);
});

test('el flujo revisado v1 también rechaza reflejos y exige NONE calibrado y probado por mano', () => {
  const samples = syntheticDataset();
  const first = samples[0];
  const reflected = {
    ...first,
    id: 'reflected',
    frames: mirrorFrames(first.frames),
  };
  assert.throws(() => prepareTrainingData([...samples, reflected]), /repetidas o copiadas/);

  for (const row of samples.filter((sample) => sample.label === 'NONE'))
    for (const frame of row.frames) frame.hand = 'Left';
  const prepared = prepareTrainingData(samples);
  assert.throws(() => trainLsvModel(prepared, ['A', 'NONE']), /Falta NONE \(Right\)/);
});
