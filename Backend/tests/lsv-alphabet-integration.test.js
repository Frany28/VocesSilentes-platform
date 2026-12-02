import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { alphabetCoverage } from '../../shared/lsv/alphabet-coverage.js';
import { trainCollectedModel } from '../../shared/lsv/collected-training.js';
import { predictSequence } from '../../shared/lsv/classifier.js';
import { LSV_LABELS, LSV_LETTERS, LSV_MOTION_LETTERS } from '../../shared/lsv/labels.js';
import { sequenceFeatures } from '../../shared/lsv/sequence.js';
import { syntheticRecording } from './fixtures/lsv-synthetic.js';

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
