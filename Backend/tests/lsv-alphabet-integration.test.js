import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { alphabetCoverage } from '../../shared/lsv/alphabet-coverage.js';
import { trainCollectedModel } from '../../shared/lsv/collected-training.js';
import { predictSequence, validateModel } from '../../shared/lsv/classifier.js';
import { LSV_LABELS, LSV_LETTERS, LSV_MOTION_LETTERS } from '../../shared/lsv/labels.js';
import { sequenceFeatures } from '../../shared/lsv/sequence.js';
import { syntheticRecording, syntheticDataset } from './fixtures/lsv-synthetic.js';
import { trainLsvModel } from '../../shared/lsv/train.js';

test('posturas revisadas: predice una clase o NONE por mano, rechaza desacuerdo y modelos dañados', () => {
  const records = syntheticDataset();
  const dataset = { records, sources: [] };
  const { model, report } = trainLsvModel(dataset, ['A', 'NONE'], 'static');
  assert.equal(model.algorithm, 'LSV_STATIC_1NN');
  assert.equal(report.byHand.Right.total, 2);
  assert.deepEqual(report.partitions.test.participants, ['test_test']);
  assert.equal(validateModel(JSON.parse(JSON.stringify(model))).prototypes[0].pose.length, 67);
  const [positive, negative] = records.slice(0, 2).map((record) => sequenceFeatures(record.frames));
  assert.equal(predictSequence(model, positive, 'Right').label, 'A');
  assert.equal(predictSequence(model, negative, 'Right').reason, 'BACKGROUND');
  assert.equal(predictSequence(model, positive, 'Left').reason, 'UNSUPPORTED_HAND');
  assert.equal(predictSequence(model, positive.slice(1), 'Right').reason, 'INVALID_SEQUENCE');
  const inconsistent = positive.map((frame, index) => (index < 6 ? negative[index] : frame));
  assert.equal(predictSequence(model, inconsistent, 'Right').reason, 'AMBIGUOUS');
  const far = positive.map((frame) => frame.map((value) => value + 5));
  assert.equal(predictSequence(model, far, 'Right').reason, 'OUT_OF_DISTRIBUTION');
  const corrupt = structuredClone(model);
  corrupt.prototypes[0].pose[0] = null;
  assert.throws(() => validateModel(corrupt), /inválido/);
  for (const letter of LSV_MOTION_LETTERS) {
    assert.throws(() => trainLsvModel(dataset, [letter, 'NONE'], 'static'), /DTW/);
    assert.throws(() => validateModel({ ...model, labels: [...model.labels, letter] }), /estático/);
  }
});

test('el inventario de las lecciones y las tarjetas coincide con el recopilador y la matriz', () => {
  const content = JSON.parse(
    readFileSync(new URL('../content/alphabet/module-01.json', import.meta.url), 'utf8'),
  );
  assert.equal(content.letterCards.length, 27);
  assert.deepEqual(new Set(content.letterCards.map(({ letter }) => letter)), new Set(LSV_LETTERS));
  assert.deepEqual(
    new Set(content.lessons.flatMap((lesson) => lesson.letters)),
    new Set(LSV_LETTERS),
  );
  assert.deepEqual(
    alphabetCoverage([]).map(({ letter }) => letter),
    LSV_LETTERS,
  );
  assert.ok(alphabetCoverage([]).every((row) => row.available === 0 && row.state === 'NO_SAMPLES'));
});

test('un lote bilateral de más de 168 ejecuciones mantiene todo el alcance con un modelo acotado', () => {
  // Valores numéricos de prueba. El conteo verifica capacidad, no precisión de señas reales.
  const samples = ['Left', 'Right'].flatMap((hand, side) =>
    LSV_LABELS.flatMap((label, index) =>
      Array.from({ length: 4 }, (_, repeat) => {
        const original = syntheticRecording(
          label,
          'train',
          index * 0.011 + repeat * 0.0009 + side * 0.4,
        );
        return {
          ...original,
          id: `${original.id}-${hand}-${repeat}`,
          frames: original.frames.map((frame) => ({ ...frame, hand })),
        };
      }),
    ),
  );
  const { model, report } = trainCollectedModel(samples);
  assert.equal(report.samples, 224);
  assert.deepEqual(model.labels, LSV_LABELS);
  assert.equal(model.prototypes.length, 168);
  assert.deepEqual(report.alphabet[14].modelHands, ['Left', 'Right']);
  assert.ok(report.alphabet.every((row) => row.available === 8 && row.state === 'MODEL_AVAILABLE'));
  assert.ok(
    alphabetCoverage(samples, { activeModel: model }).every((row) => row.state === 'ENABLED'),
  );
});

test('una secuencia congelada se abstiene aunque su candidata sea una letra con movimiento', () => {
  for (const label of LSV_MOTION_LETTERS) {
    const motion = syntheticRecording(label, 'train');
    const { model } = trainCollectedModel([motion, syntheticRecording('NONE', 'train')]);
    const features = sequenceFeatures(motion.frames);
    assert.equal(predictSequence(model, features, 'Right').label, label);
    const repeated = features.map(() => features[0]);
    const prediction = predictSequence(model, repeated, 'Right');
    assert.equal(prediction.label, null);
    assert.equal(prediction.reason, 'MOTION_REQUIRED');
  }
});

test('el entrenador revisado evalúa las 28 clases, ambas manos y los tipos de captura', () => {
  const records = ['train', 'validation', 'test'].flatMap((partition, group) =>
    ['Left', 'Right'].flatMap((hand, side) =>
      LSV_LABELS.map((label, index) => {
        const record = syntheticRecording(
          label,
          partition,
          index * 0.001 + side * 0.04 + group * 0.0001,
        );
        return {
          ...record,
          id: `${record.id}-${hand}`,
          frames: record.frames.map((frame) => ({ ...frame, hand })),
        };
      }),
    ),
  );
  const { model, report } = trainLsvModel({ records, sources: [] }, LSV_LABELS);
  assert.deepEqual(model.labels, LSV_LABELS);
  assert.equal(model.prototypes.length, 56);
  assert.equal(model.academicGrading, false);
  assert.equal(report.total, 56);
  assert.equal(report.byHand.Left.total, 28);
  assert.equal(report.byHand.Right.total, 28);
  assert.equal(report.byCaptureType.dynamic.total, 6);
  assert.equal(report.byCaptureType.static.total, 48);
  assert.equal(report.byCaptureType.background.total, 2);
  const enye = report.observations.find((row) => row.expected === 'Ñ');
  assert.equal(enye.observedDurationMs, 1900);
  assert.equal(enye.observedFrames, 20);
  assert.equal(report.dataReadiness[14].byHand.Left.test.samples, 1);
});
