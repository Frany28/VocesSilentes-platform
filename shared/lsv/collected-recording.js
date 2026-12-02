import {
  validateExperimentalRecording,
  validateLabelConfirmation,
} from './experimental-recording.js';
import { validateRecording } from './recording.js';
import { validateReviewEvidence } from './review-evidence.js';
import { trainingSequence } from './sequence-quality.js';
import { assertExperimentalConsent } from './training-eligibility.js';

/**
 * Acepta ambos contratos de exportación del laboratorio, sin promover su estado de revisión.
 * @param {unknown} input Ejecución exportada.
 * @param {boolean} [confirmed] Exige confirmación documentada antes de entrenar.
 * @returns {object} Registro validado para el flujo de práctica.
 */
export function validateCollectedRecording(input, confirmed = false) {
  if (input?.type === 'LOCAL_EXPERIMENTAL_SAMPLE')
    return validateExperimentalRecording(input, confirmed);
  const sample = validateRecording(input);
  const confirmation = validateLabelConfirmation(input.labelConfirmation ?? null, sample.label);
  if (confirmed && !confirmation) {
    if (sample.reviewStatus !== 'APPROVED_LSV')
      throw new Error('Confirma la etiqueta tras observar la ejecución original.');
    validateReviewEvidence(sample.reviewEvidence, sample.label);
  }
  return confirmation ? { ...sample, labelConfirmation: confirmation } : sample;
}

/**
 * Comprueba la elegibilidad individual con las mismas reglas del entrenador de muestras propias.
 * @param {object} input Ejecución registrada o importada.
 * @returns {object} Muestra validada con partición, mano y características calculadas.
 */
export function prepareCollectedRecording(input) {
  const sample = validateCollectedRecording(input, true);
  if (sample.dataOrigin === 'LEGACY_UNSPECIFIED')
    throw new Error('Documenta si la muestra original procede de cámara o video autorizado.');
  const sequence =
    sample.type === 'LOCAL_EXPERIMENTAL_SAMPLE'
      ? assertExperimentalConsent(sample, { allowOperatorDeclaration: true })
      : trainingSequence(sample);
  return {
    ...sample,
    hand: sample.frames[0].hand,
    partition: sample.evaluationPartition ?? sample.partition,
    sequence,
  };
}
