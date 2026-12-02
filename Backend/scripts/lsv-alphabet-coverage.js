import { alphabetCoverage } from '../../shared/lsv/alphabet-coverage.js';
import { validateCollectedRecording } from '../../shared/lsv/collected-recording.js';
import { readAuditBatches } from './lsv/audit-batches.js';
import { createSampleRegistry } from '../../shared/lsv/sample-conflicts.js';
import { datasetCoverage } from '../../shared/lsv/dataset-coverage.js';
import { LSV_LABELS } from '../../shared/lsv/labels.js';

const args = process.argv.slice(2);
const markdown = args.includes('--markdown');
const paths = args.filter((arg) => arg !== '--markdown');
try {
  const { samples, sourceSha256 } = await readAuditBatches(paths);
  const accepted = [];
  const rejected = [];
  const registry = createSampleRegistry({ rejectReflections: true });
  for (const [index, sample] of samples.entries()) {
    try {
      const validated = validateCollectedRecording(sample);
      registry.add({
        ...validated,
        participantId: validated.participantId ?? validated.observedSignant ?? 'unknown',
        partition: validated.evaluationPartition ?? validated.partition,
      });
      accepted.push(validated);
    } catch (failure) {
      rejected.push({
        sample: index + 1,
        label: LSV_LABELS.includes(sample?.label) ? sample.label : null,
        problem: failure.message,
      });
    }
  }
  const alphabet = alphabetCoverage(accepted);
  if (markdown) {
    console.log(
      '| Letra | Muestras disponibles (izq./der.) | Clasificador integrado¹ | Evaluación real | Estado |',
    );
    console.log('| --- | ---: | --- | --- | --- |');
    for (const { letter, byHand, available } of alphabet) {
      const state = available ? 'Pendiente de entrenamiento' : 'Pendiente de muestras';
      console.log(
        `| ${letter} | ${available} (${byHand.Left}/${byHand.Right}) | Sí | Sin medición | ${state} |`,
      );
    }
  } else {
    console.log(
      JSON.stringify(
        {
          samples: accepted.length,
          excluded: rejected.length,
          rejected,
          sourceSha256,
          alphabet,
          datasetCoverage: datasetCoverage(accepted),
        },
        null,
        2,
      ),
    );
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
