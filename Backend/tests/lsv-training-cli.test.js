import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, writeFile, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve, sep } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { readTrainingDataset } from '../scripts/lsv/dataset.js';
import { syntheticDataset } from './fixtures/lsv-synthetic.js';
import { syntheticVideoRecording } from './fixtures/lsv-video-synthetic.js';
import { createLabDataset } from '../../shared/lsv/lab-dataset.js';

test('CLI: entrena únicamente archivos explícitos y produce modelo/evaluación locales, sin API ni base de datos', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'vs-lsv-training-test-'));
  try {
    const input = join(directory, 'software-fixture.json');
    const samples = syntheticDataset().map((sample, index) =>
      syntheticVideoRecording(
        sample.label,
        sample.partition,
        [0, 0, 0.002, 0.002, 0.001, 0.001][index],
      ),
    );
    await writeFile(input, JSON.stringify({ version: 1, samples }));
    const data = await readTrainingDataset([input]);
    assert.equal(data.records.length, 6);
    assert.equal(data.sources.length, 1);
    assert.deepEqual(data.records[0].source, samples[0].source);
    const outcome = spawnSync(
      process.execPath,
      [
        fileURLToPath(new URL('../scripts/train-lsv.js', import.meta.url)),
        input,
        '--output',
        join(directory, 'model'),
        '--labels',
        'A,NONE',
      ],
      { encoding: 'utf8', windowsHide: true },
    );
    assert.equal(outcome.status, 0, outcome.stderr);
    const model = JSON.parse(await readFile(join(directory, 'model/lsv-model.json'), 'utf8'));
    const report = JSON.parse(await readFile(join(directory, 'model/evaluation.json'), 'utf8'));
    assert.equal(model.status, 'EXPERIMENTAL');
    assert.equal(report.total, 2);
    assert.equal(model.sources[0], data.sources[0]);
    await writeFile(
      input,
      JSON.stringify({
        version: 1,
        samples: syntheticDataset().map((sample) => ({
          ...sample,
          reviewStatus: 'PENDING_LSV_REVIEW',
        })),
      }),
    );
    await assert.rejects(readTrainingDataset([input]), /pendientes/);
  } finally {
    const verified = resolve(directory);
    assert.ok(
      verified.startsWith(resolve(tmpdir()) + sep) && verified.includes('vs-lsv-training-test-'),
    );
    await rm(verified, { recursive: true, force: true });
  }
});

test('CLI v2: idéntico modelo e informe al invertir lotes, originales y salidas previas intactos', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'vs-lsv-training-test-'));
  try {
    const samples = syntheticDataset();
    const batches = [samples.slice(0, 2), samples.slice(2)].map((samples, index) =>
      JSON.stringify(
        createLabDataset(samples, {
          datasetId: `550e8400-e29b-41d4-a716-44665544000${index}`,
          exportedAt: '2026-01-01T00:00:00.000Z',
        }),
      ),
    );
    const inputs = batches.map((_, index) => join(directory, `batch-${index}.json`));
    await Promise.all(inputs.map((input, index) => writeFile(input, batches[index])));
    const run = (paths, output, labels = 'A,NONE') =>
      spawnSync(
        process.execPath,
        [
          fileURLToPath(new URL('../scripts/train-lsv.js', import.meta.url)),
          ...paths,
          '--labels',
          labels,
          '--output',
          output,
        ],
        { encoding: 'utf8', windowsHide: true },
      );
    const first = join(directory, 'first');
    const second = join(directory, 'second');
    const initial = run(inputs, first);
    const reordered = run([...inputs].reverse(), second);
    assert.equal(initial.status, 0, initial.stderr);
    assert.equal(reordered.status, 0, reordered.stderr);
    const again = run(inputs, first);
    assert.equal(again.status, 1);
    assert.match(again.stderr, /no sobrescribir/);
    for (const name of ['lsv-model.json', 'evaluation.json'])
      assert.deepEqual(await readFile(join(first, name)), await readFile(join(second, name)));
    for (const [index, input] of inputs.entries())
      assert.equal(await readFile(input, 'utf8'), batches[index]);

    const publicOutput = fileURLToPath(
      new URL('../../Frontend/public/lsv-software-test', import.meta.url),
    );
    const publish = run(inputs, publicOutput);
    assert.equal(publish.status, 1);
    assert.match(publish.stderr, /fuera de Frontend\/public/);

    const pilotOutput = join(directory, 'pilot');
    const pilot = run(inputs, pilotOutput, 'A,E,I,O,U,NONE');
    assert.equal(pilot.status, 1);
    assert.match(pilot.stderr, /Faltan muestras revisadas de E en train/);
    await assert.rejects(readFile(join(pilotOutput, 'lsv-model.json')), { code: 'ENOENT' });

    const invalid = join(directory, 'invalid.json');
    await writeFile(invalid, '{');
    const failed = run([invalid], join(directory, 'invalid-output'));
    assert.equal(failed.status, 1);
    assert.match(failed.stderr, /JSON válido/);
    await assert.rejects(readFile(join(directory, 'invalid-output/lsv-model.json')), {
      code: 'ENOENT',
    });
  } finally {
    const verified = resolve(directory);
    assert.ok(
      verified.startsWith(resolve(tmpdir()) + sep) && verified.includes('vs-lsv-training-test-'),
    );
    await rm(verified, { recursive: true, force: true });
  }
});
