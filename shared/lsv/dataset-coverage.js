import { LSV_LABELS } from './labels.js';
import { prepareCollectedRecording } from './collected-recording.js';

function trainingProblem(sample) {
  if (sample.consent !== true || !sample.participantId)
    return 'Falta consentimiento o código de participante.';
  if (!sample.labelConfirmation && sample.reviewStatus !== 'APPROVED_LSV')
    return 'Falta confirmar la etiqueta observada.';
  try {
    prepareCollectedRecording(sample);
    return null;
  } catch (failure) {
    return failure.message;
  }
}

/**
 * Cuenta muestras y fotogramas validados, incluso cuando quedan pendientes para entrenar.
 * @param {object[]} samples Registros del laboratorio que ya pasaron la validación estructural.
 * @returns {object[]} Cobertura de las 27 letras y NONE, con elegibilidad individual por grupo.
 */
export function datasetCoverage(samples) {
  const byLabel = new Map(
    LSV_LABELS.map((label) => [
      label,
      {
        label,
        sampleCount: 0,
        validFrames: 0,
        hands: { Left: 0, Right: 0 },
        eligible: { train: 0, validation: 0, test: 0 },
        problems: new Map(),
      },
    ]),
  );
  for (const sample of samples) {
    const row = byLabel.get(sample.label);
    row.sampleCount += 1;
    row.validFrames += sample.frames.length;
    row.hands[sample.frames[0].hand] += 1;
    const problem = trainingProblem(sample);
    if (problem) row.problems.set(problem, (row.problems.get(problem) ?? 0) + 1);
    else row.eligible[sample.evaluationPartition ?? sample.partition] += 1;
  }
  return [...byLabel.values()].map(({ problems, ...row }) => ({
    ...row,
    problems: [...problems.entries()].map(([message, count]) => ({ message, count })),
  }));
}
