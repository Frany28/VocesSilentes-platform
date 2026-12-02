import { mkdir, writeFile } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { trainExperimentalModel } from '../../shared/lsv/experimental-train.js';
import { trainCollectedModel } from '../../shared/lsv/collected-training.js';
import { readAuditBatches } from './lsv/audit-batches.js';

// CLI deliberada: sin .env, red, Prisma, evaluación académica ni reutilización del entrenador revisado.
const collected = process.argv.includes('--collected');
const args = process.argv.slice(2).filter((arg) => arg !== '--collected');
const outputIndex = args.indexOf('--output');
const output =
  outputIndex < 0
    ? collected
      ? '.local/lsv-collected'
      : '.local/lsv-experimental'
    : args[outputIndex + 1];
const files = args.filter(
  (_, index) => index !== outputIndex && !(outputIndex >= 0 && index === outputIndex + 1),
);
try {
  if (process.env.NODE_ENV === 'production')
    throw new Error('Solo se permite entrenamiento experimental local');
  if (!files.length || !output)
    throw new Error(
      'Indica una o más exportaciones de muestras y, opcionalmente, --output directorio',
    );
  const { samples, sourceSha256 } = await readAuditBatches(files);
  const { model, report } = collected
    ? trainCollectedModel(samples)
    : trainExperimentalModel(samples);
  const directory = resolve(output);
  await mkdir(directory, { recursive: true });
  const modelName = collected ? 'lsv-collected-model.json' : 'lsv-experimental-model.json';
  const reportName = collected ? 'collected-evaluation.json' : 'experimental-summary.json';
  const targets = [join(directory, modelName), join(directory, reportName)];
  const comparable = (file) =>
    process.platform === 'win32' ? resolve(file).toLowerCase() : resolve(file);
  if (files.some((file) => targets.some((target) => comparable(target) === comparable(file))))
    throw new Error('El modelo o informe no puede sobrescribir un lote original.');
  await writeFile(join(directory, modelName), JSON.stringify(model));
  await writeFile(
    join(directory, reportName),
    JSON.stringify(collected ? { ...report, sourceSha256 } : report, null, 2),
  );
  console.log(
    JSON.stringify({
      status: model.status,
      mode: model.trainingMode,
      samples: report.samples,
      labels: model.labels,
      independentEvaluation: report.independentEvaluation,
      testSamples: report.evaluation?.total ?? 0,
      output: directory,
    }),
  );
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
