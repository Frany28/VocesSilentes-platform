import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { mkdtemp, rm, rmdir, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { syntheticRecording } from './fixtures/lsv-synthetic.js';

const labels = ['A', 'E', 'I', 'O', 'U', 'NONE'];
const cli = fileURLToPath(new URL('../scripts/lsv-readiness.js', import.meta.url));
const audit = (...args) =>
  spawnSync(process.execPath, [cli, '--labels', labels.join(','), '--json', ...args], {
    encoding: 'utf8',
    windowsHide: true,
  });

test('la auditoría de vocales conserva seis clases con cero datos y métricas nulas', () => {
  const result = audit();
  assert.equal(result.status, 0, result.stderr);
  const report = JSON.parse(result.stdout);
  assert.deepEqual(
    report.classes.map((row) => row.label),
    labels,
  );
  assert.deepEqual(report.participantsByPartition, { train: 0, validation: 0, test: 0 });
  assert.ok(report.classes.every((row) => row.status === 'NO_DATA'));
  assert.equal(report.trainingExecuted, false);
  assert.equal(report.metrics, null);
  assert.equal(audit('--labels', 'A,E').status, 1);
  assert.equal(audit('--labels', 'A,A,NONE').status, 1);
});

test('la auditoría distingue alcance, duplicados, permisos pendientes y ejecución NONE sin cobertura', async () => {
  const folder = await mkdtemp(join(tmpdir(), 'vs-lsv-vowel-audit-'));
  try {
    const original = syntheticRecording('A', 'train');
    const pending = syntheticRecording('E', 'train', 0.013);
    delete pending.reviewEvidence;
    pending.reviewStatus = 'PENDING_LSV_REVIEW';
    const scopedNegative = syntheticRecording('NONE', 'validation');
    scopedNegative.reviewEvidence.negativeFor = ['A'];
    const input = join(folder, 'software-test.json');
    await writeFile(
      input,
      JSON.stringify({
        version: 1,
        samples: [
          original,
          { ...original, id: 'copied-test-record' },
          syntheticRecording('B', 'train', 0.08),
          pending,
          scopedNegative,
          syntheticRecording('NONE', 'test', 0.03),
          { label: 'ASL' },
        ],
      }),
    );
    const result = audit(input);
    assert.equal(result.status, 0, result.stderr);
    const report = JSON.parse(result.stdout);
    assert.equal(report.samples, 7);
    assert.equal(report.outOfScope, 1);
    assert.equal(report.eligible, 2);
    assert.equal(report.rejected, 4);
    assert.deepEqual(report.participantsByPartition, { train: 1, validation: 0, test: 1 });
    assert.deepEqual(report.classes[0].byHand.Right.train, {
      samples: 1,
      participants: 1,
      validFrames: 20,
    });
    assert.equal(report.classes[1].permissionDeclared, 0);
    assert.equal(report.classes[1].approvalDeclared, 0);
    assert.equal(report.classes[1].geometryValidFrames, 20);
    assert.equal(report.classes[1].byHand.Right.train.validFrames, 0);
    assert.match(Object.keys(report.blockingReasons).join(' '), /repetidas.+otro alcance/);
    assert.equal(report.metrics, null);
    assert.doesNotMatch(result.stdout, /test_train|"points"|"frames"/);
  } finally {
    await rm(join(folder, 'software-test.json'), { force: true });
    await rmdir(folder);
  }
});
