import { parseArgs } from 'node:util';
import { readTrainingDataset } from './lsv/dataset.js';
import { trainLsvModel } from '../../shared/lsv/train.js';
import { LSV_LABELS } from '../../shared/lsv/labels.js';
import { trainingFingerprint } from './lsv/training-fingerprint.js';
import { writeTrainingRun } from './lsv/write-training-run.js';

// Entrenamiento deliberado local: sin .env, cámaras, red, Prisma ni datos de estudiantes de la API.
try {
  if (process.env.NODE_ENV === 'production')
    throw new Error('El entrenamiento revisado se ejecuta en local, fuera de producción.');
  const { values, positionals: files } = parseArgs({
    options: {
      output: { type: 'string', default: '.local/lsv-model' },
      labels: { type: 'string', default: LSV_LABELS.join(',') },
      method: { type: 'string', default: 'dtw' },
    },
    allowPositionals: true,
  });
  if (!files.length || !values.output.trim())
    throw new Error(
      'Uso: pnpm lsv:train muestras.json [otras.json] --output .local/modelo [--labels A,E,I,O,U,NONE]',
    );
  const labels = values.labels.split(',').map((label) => label.trim());
  const dataset = await readTrainingDataset(files, labels);
  const { model, report } = trainLsvModel(dataset, labels, values.method);
  report.reproducibility = trainingFingerprint(dataset, model);
  const directory = await writeTrainingRun(values.output, model, report);
  console.log(
    JSON.stringify({
      model: 'EXPERIMENTAL',
      algorithm: model.algorithm,
      labels: labels.length,
      samples: dataset.records.length,
      testSamples: report.total,
      accuracy: report.accuracy,
      macroF1: report.macroF1,
      noneFalsePositiveRate: report.noneFalsePositiveRate,
      abstained: report.abstained,
      output: directory,
    }),
  );
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
