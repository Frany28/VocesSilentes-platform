import { mkdir, writeFile } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { parseArgs } from 'node:util';
import { readAuditBatches } from './lsv/audit-batches.js';
import { READINESS_CRITERIA } from '../../shared/lsv/readiness.js';
import { summarizeTrainingReadiness } from '../../shared/lsv/dataset-readiness.js';
import { auditTrainingSamples } from '../../shared/lsv/sample-audit.js';
import { DATA_PARTITIONS } from '../../shared/lsv/coverage.js';
import { LSV_LABELS } from '../../shared/lsv/labels.js';

// Sin argumentos informa ausencia de datos. No busca muestras privadas ni las deduce desde el modelo publicado.
try {
  const { values, positionals: paths } = parseArgs({
    options: { output: { type: 'string' }, labels: { type: 'string' }, json: { type: 'boolean' } },
    allowPositionals: true,
  });
  const { output, json } = values;
  const labels = values.labels?.split(',').map((label) => label.trim()) ?? LSV_LABELS;
  if (
    output === '' ||
    labels.length < 2 ||
    !labels.includes('NONE') ||
    new Set(labels).size !== labels.length ||
    labels.some((label) => !LSV_LABELS.includes(label))
  )
    throw new Error(
      'Usa letras LSV distintas con NONE: pnpm lsv:readiness [lote.json ...] [--labels "A,E,I,O,U,NONE"] [--json] [--output .local/auditoria.json]',
    );
  if (output && paths.some((path) => resolve(path) === resolve(output)))
    throw new Error('El informe no puede sobrescribir un lote de muestras.');
  const { samples, sourceSha256 } = await readAuditBatches(paths);
  const scoped = samples.filter(
    (sample) => labels.includes(sample?.label) || !LSV_LABELS.includes(sample?.label),
  );
  const audit = auditTrainingSamples(scoped, labels);
  const classes = summarizeTrainingReadiness(audit);
  const participantsByPartition = Object.fromEntries(
    DATA_PARTITIONS.map((partition) => [
      partition,
      new Set(
        audit.accepted
          .filter((item) => item.partition === partition)
          .map((item) => item.participantId),
      ).size,
    ]),
  );
  const report = {
    version: 1,
    trainingExecuted: false,
    metrics: null,
    samples: samples.length,
    outOfScope: samples.length - scoped.length,
    eligible: audit.accepted.length,
    rejected: audit.rejected,
    participantsByPartition,
    sourceSha256,
    criteria: READINESS_CRITERIA,
    classes,
    blockingReasons: audit.errors,
    warning:
      'Disponibilidad y declaraciones documentales; no certifica personas, derechos ni competencia LSV.',
  };
  if (output) {
    await mkdir(dirname(resolve(output)), { recursive: true });
    try {
      await writeFile(resolve(output), JSON.stringify(report, null, 2), {
        flag: 'wx',
        mode: 0o600,
      });
    } catch (error) {
      if (error.code !== 'EEXIST') throw error;
      throw new Error('Indica una ruta nueva para no sobrescribir un informe o lote.', {
        cause: error,
      });
    }
  }
  if (json) console.log(JSON.stringify(report, null, 2));
  else {
    console.log(
      `Muestras: ${report.samples}. Fuera de alcance: ${report.outOfScope}. Elegibles: ${report.eligible}. No se entrenó.`,
    );
    for (const row of classes)
      console.log(
        `${row.label}\t${row.status}\t${row.available} disponibles\t${row.missing.join('; ')}`,
      );
    console.log(
      `Listas para evaluar: ${classes.filter((row) => row.status === 'READY_FOR_EVALUATION').length}/${classes.length}.`,
    );
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
