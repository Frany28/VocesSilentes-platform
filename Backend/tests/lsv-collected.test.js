import assert from 'node:assert/strict';
import { test } from 'node:test';
import { trainCollectedModel } from '../../shared/lsv/collected-training.js';
import { mirrorFrames } from '../../shared/lsv/handedness.js';
import { predictSequence } from '../../shared/lsv/classifier.js';
import { LSV_LABELS } from '../../shared/lsv/labels.js';
import { sequenceFeatures } from '../../shared/lsv/sequence.js';
import { syntheticRecording } from './fixtures/lsv-synthetic.js';
import { syntheticExperimental } from './fixtures/lsv-experimental-synthetic.js';

// Geometría artificial solo para contratos, inferencia y métricas de software.
test('el formato propio admite las 27 letras y NONE, incluida Ñ con secuencia completa', () => {
  const samples = LSV_LABELS.map((label, index) => ({
    ...syntheticExperimental(label),
    frames: syntheticRecording(label, 'train', index * 0.003).frames,
  }));
  const original = JSON.stringify(samples);
  const { model, report } = trainCollectedModel(samples);
  assert.deepEqual(model.labels, LSV_LABELS);
  assert.equal(model.usage, 'COLLECTED_SESSION_PRACTICE');
  assert.equal(report.evaluation, null);
  assert.equal(
    report.coverage.find((row) => row.label === 'Ñ' && row.hand === 'Right').learned,
    true,
  );
  assert.equal(JSON.stringify(samples), original);
  const enye = samples.find((sample) => sample.label === 'Ñ');
  assert.equal(predictSequence(model, sequenceFeatures(enye.frames), 'Right').label, 'Ñ');
  assert.equal(
    predictSequence(model, sequenceFeatures(enye.frames), 'Left').reason,
    'UNSUPPORTED_HAND',
  );
});

test('el modelo aprende capturas y calibra con otras personas; una mano sin NONE no bloquea la otra', () => {
  const samples = [
    syntheticRecording('A', 'train'),
    syntheticRecording('NONE', 'train'),
    syntheticRecording('A', 'validation', 0.002),
    syntheticRecording('NONE', 'validation', 0.002),
    syntheticRecording('A', 'test', 0.001),
    syntheticRecording('NONE', 'test', 0.001),
    {
      ...syntheticRecording('O', 'train'),
      frames: mirrorFrames(syntheticRecording('O', 'train', 0.04).frames),
    },
    { ...syntheticExperimental('E'), labelConfirmation: null },
  ];
  const { model, report } = trainCollectedModel(samples);
  assert.deepEqual(model.labels, ['A', 'NONE']);
  assert.equal(model.prototypes.length, 2);
  assert.equal(report.excluded.length, 1);
  assert.equal(report.samples, 2);
  assert.equal(report.evaluation.total, 2);
  assert.equal(report.evaluation.byHand.Right.perLetter.A.support, 1);
  assert.equal(
    report.coverage.find((row) => row.label === 'A' && row.hand === 'Right').calibrated,
    true,
  );
  assert.equal(
    report.coverage.find((row) => row.label === 'O' && row.hand === 'Left').learned,
    false,
  );
  assert.throws(
    () =>
      trainCollectedModel([
        ...samples,
        { ...samples[4], id: 'same_person', participantId: 'TEST_TRAIN' },
      ]),
    /partición/,
  );
  assert.throws(
    () =>
      trainCollectedModel([
        ...samples,
        { ...samples[4], id: 'same_reflection', frames: mirrorFrames(samples[0].frames) },
      ]),
    /repetidas/,
  );
});

test('aprovecha un NONE con alcance limitado y exige permiso de video para el uso declarado', () => {
  const a = syntheticRecording('A', 'train');
  const o = syntheticRecording('O', 'train', 0.12);
  const none = syntheticRecording('NONE', 'train');
  none.reviewEvidence.negativeFor = ['A'];
  assert.deepEqual(trainCollectedModel([a, o, none]).model.labels, ['A', 'NONE']);
  const video = {
    ...syntheticExperimental('A'),
    source: {
      type: 'LOCAL_VIDEO',
      sha256: 'a'.repeat(64),
      executionId: 'software_fixture_a',
      origin: 'Prueba de software',
      startMs: 0,
      endMs: 2000,
      authorizationStatus: 'DECLARED_BY_OPERATOR',
      authorizationReference: 'SOFTWARE_ONLY',
    },
  };
  assert.deepEqual(trainCollectedModel([video, none]).model.labels, ['A', 'NONE']);
  assert.throws(
    () =>
      trainCollectedModel([
        { ...video, source: { ...video.source, authorizationStatus: 'PENDING' } },
        none,
      ]),
    /NONE/,
  );
});
