import { validateRecording } from '../../../../../shared/lsv/recording.js';
import { validateCollectedRecording } from '../../../../../shared/lsv/collected-recording.js';
import { experimentalCandidates } from '../../../../../shared/lsv/experimental-candidates.js';
import { createSampleRegistry } from '../../../../../shared/lsv/sample-conflicts.js';
import { validateReviewEvidence } from '../../../../../shared/lsv/review-evidence.js';
import {
  DATASET_BATCH_LIMIT,
  readLabDatasetSamples,
} from '../../../../../shared/lsv/lab-dataset.js';

/**
 * Selecciona contratos separados para reutilizar la colección sin relajar el entrenador revisado.
 * @param {boolean} experimental Flujo provisional local.
 * @param {readonly string[]} [labels] Opcional, alcance fijo del piloto.
 * @returns {object} Validación, captura, confirmación e importación atómica de muestras.
 */
export function samplePolicy(experimental, labels) {
  const validate = experimental ? validateCollectedRecording : validateRecording;
  const unique = (samples) => {
    if (samples.length > DATASET_BATCH_LIMIT)
      throw new Error(`Exporta este lote antes de superar ${DATASET_BATCH_LIMIT} muestras`);
    const registry = createSampleRegistry({
      rejectReflections: true,
      isolateRecordings: !experimental,
    });
    for (const sample of samples) {
      if (labels && !labels.includes(sample.label))
        throw new Error(
          'El lote del piloto admite A, E, I, O, U y NONE. Usa el flujo de abecedario para otras letras.',
        );
      registry.add({
        ...sample,
        participantId: sample.participantId ?? sample.observedSignant ?? 'unknown',
        partition: sample.evaluationPartition ?? sample.partition,
      });
    }
    return samples;
  };
  return {
    validate,
    unique,
    create: (metadata, frames, sessionId) =>
      validate({
        ...metadata,
        version: 1,
        id: crypto.randomUUID(),
        sessionId,
        frames,
        ...(!metadata.source ? { captureOrigin: 'LIVE_CAMERA' } : {}),
        reviewStatus: 'PENDING_LSV_REVIEW',
        reviewerId: null,
        ...(experimental
          ? {
              type: 'LOCAL_EXPERIMENTAL_SAMPLE',
              partition: null,
              evaluationPartition: metadata.partition,
              observedSignant: null,
              source: metadata.source
                ? {
                    type: 'LOCAL_VIDEO',
                    sha256: metadata.source.sha256,
                    executionId: metadata.source.executionId,
                    origin: metadata.source.origin,
                    startMs: metadata.source.startMs,
                    endMs: metadata.source.endMs,
                    authorizationStatus: metadata.source.authorized
                      ? 'DECLARED_BY_OPERATOR'
                      : 'PENDING',
                    authorizationReference: metadata.source.authorization,
                    evidenceReference: null,
                  }
                : { type: 'CAMERA' },
              labelConfirmation: null,
            }
          : {}),
      }),
    review: (sample, reviewerId, reviewEvidence) =>
      validate(
        experimental
          ? {
              ...sample,
              labelConfirmation: {
                status: 'MANUALLY_CONFIRMED',
                label: sample.label,
                reviewerId,
                confirmedAt: new Date().toISOString(),
              },
            }
          : {
              ...sample,
              reviewerId,
              reviewStatus: 'APPROVED_LSV',
              reviewEvidence: validateReviewEvidence(
                reviewEvidence ?? sample.reviewEvidence,
                sample.label,
              ),
            },
      ),
    read: (data) => {
      if (experimental && data?.type === 'QUARANTINE_NOT_TRAINING_DATA')
        return experimentalCandidates(data);
      const samples = readLabDatasetSamples(data);
      if (!samples.length) throw new Error('El archivo no contiene muestras.');
      return samples.map((sample, index) => {
        try {
          return validate(sample);
        } catch (failure) {
          throw new Error(`Muestra ${index + 1}: ${failure.message}`, { cause: failure });
        }
      });
    },
  };
}
