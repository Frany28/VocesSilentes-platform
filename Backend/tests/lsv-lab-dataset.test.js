import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve, sep } from 'node:path';
import {
  createLabDataset,
  parseLabJson,
  readLabDatasetSamples,
} from '../../shared/lsv/lab-dataset.js';
import { LSV_LABELS } from '../../shared/lsv/labels.js';
import { trainCollectedModel } from '../../shared/lsv/collected-training.js';
import { predictSequence } from '../../shared/lsv/classifier.js';
import { sequenceFeatures } from '../../shared/lsv/sequence.js';
import { readAuditBatches } from '../scripts/lsv/audit-batches.js';
import { readTrainingDataset } from '../scripts/lsv/dataset.js';
import { syntheticDataset, syntheticRecording } from './fixtures/lsv-synthetic.js';
import { syntheticVideoRecording } from './fixtures/lsv-video-synthetic.js';

// Datos numéricos de prueba de software. No son ejecuciones reales de LSV.
const metadata = {
  datasetId: '045d050a-3e16-4fd1-a8c6-666666666666',
  exportedAt: '2026-12-01T00:00:00.000Z',
};

test('v2 agrupa A, Ñ y NONE, conserva los 21 puntos y el tiempo e identifica letras sin datos', () => {
  const media = syntheticVideoRecording('A', 'train', 0.2);
  const motion = syntheticRecording('Ñ', 'train', 0.08);
  motion.frames = motion.frames.map((frame) => ({ ...frame, hand: 'Left' }));
  const input = [motion, syntheticRecording('NONE', 'train'), media];
  const original = JSON.stringify(input);
  const dataset = createLabDataset(input, metadata);
  assert.equal(dataset.version, 2);
  assert.equal(dataset.language, 'LSV');
  assert.deepEqual(dataset.lettersAvailable, ['A', 'Ñ']);
  assert.deepEqual(
    dataset.coverage.map(({ label }) => label),
    LSV_LABELS,
  );
  assert.deepEqual(
    dataset.samples.map(({ label }) => label),
    ['A', 'Ñ', 'NONE'],
  );
  assert.equal(dataset.frameCount, 60);
  const roundTrip = readLabDatasetSamples(
    parseLabJson(new TextEncoder().encode(JSON.stringify(dataset))),
  );
  assert.equal(roundTrip[1].observedHand, 'Left');
  assert.deepEqual(roundTrip[1].frames, motion.frames);
  assert.deepEqual(roundTrip[0].source, media.source);
  assert.deepEqual(dataset.coverage.find((row) => row.label === 'Ñ').hands, { Left: 1, Right: 0 });
  assert.equal(dataset.coverage.find((row) => row.label === 'B').validFrames, 0);
  assert.equal(JSON.stringify(input), original);
});

test('el archivo documenta una etiqueta pendiente sin convertir sus puntos válidos en datos utilizables', () => {
  const draft = { ...syntheticRecording('Ñ', 'train'), reviewStatus: 'PENDING_LSV_REVIEW' };
  const data = createLabDataset([draft], metadata);
  const row = data.coverage.find((item) => item.label === 'Ñ');
  assert.equal(row.validFrames, 20);
  assert.equal(row.eligible.train, 0);
  assert.deepEqual(row.problems, [{ message: 'Falta confirmar la etiqueta observada.', count: 1 }]);
  assert.equal(data.samples[0].reviewStatus, 'PENDING_LSV_REVIEW');
  assert.throws(() => trainCollectedModel(data.samples), /NONE/);
});

test('rechaza geometría, tiempo, etiquetas, duplicados y declaraciones de cobertura incompatibles', () => {
  const sample = syntheticRecording('A', 'train');
  for (const corrupt of [
    (frame) => {
      frame.points.pop();
    },
    (frame) => {
      frame.points[0][0] = Infinity;
    },
    (frame) => {
      frame.t = 0;
    },
    (frame) => {
      frame.hand = 'Left';
    },
  ]) {
    const copy = structuredClone(sample);
    corrupt(copy.frames[1]);
    assert.throws(() => createLabDataset([copy], metadata), /Muestra 1.*fotograma 2/);
  }
  assert.throws(() => createLabDataset([{ ...sample, label: 'AA' }], metadata), /Muestra 1/);
  assert.throws(
    () => createLabDataset([sample, { ...sample, id: 'copy' }], metadata),
    /Muestra 2.*repetidas/,
  );
  const data = createLabDataset([sample], metadata);
  assert.throws(() => readLabDatasetSamples({ ...data, frameCount: 1 }), /conteos/);
  assert.throws(() => readLabDatasetSamples({ ...data, lettersAvailable: [['A']] }), /letras/);
  assert.throws(() => readLabDatasetSamples({ ...data, language: 'ASL' }), /JSON LSV/);
  assert.throws(() => parseLabJson(Uint8Array.of(0xff)), /UTF-8/);
});

test('la CLI lee lotes v1 y v2, y el v2 alimenta calibración, prueba e inferencia', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'vs-lab-dataset-test-'));
  try {
    const path = join(directory, 'dataset-v2-software-only.json');
    const legacy = join(directory, 'dataset-v1-software-only.json');
    const samples = syntheticDataset();
    const dataset = createLabDataset(samples, metadata);
    const original = JSON.stringify(dataset);
    await writeFile(path, original);
    await writeFile(legacy, JSON.stringify({ version: 1, samples }));
    const loaded = await readAuditBatches([path]);
    assert.equal((await readTrainingDataset([legacy])).records.length, 6);
    assert.equal((await readTrainingDataset([path])).records.length, 6);
    const { model, report } = trainCollectedModel(loaded.samples);
    assert.equal(report.evaluation.total, 2);
    assert.equal(predictSequence(model, sequenceFeatures(samples[0].frames), 'Right').label, 'A');
    assert.equal(await readFile(path, 'utf8'), original);
  } finally {
    const verified = resolve(directory);
    assert.ok(
      verified.startsWith(resolve(tmpdir()) + sep) && verified.includes('vs-lab-dataset-test-'),
    );
    await rm(verified, { recursive: true, force: true });
  }
});
