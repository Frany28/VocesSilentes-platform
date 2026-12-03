import { validatePortableSvm } from './unimet-svm-research.js';
import { validateUnimetRejectionResearch } from './unimet-rejection-research.js';

const STATIC_CONSONANTS = Object.freeze([...'BCDFGHKLMNPQRSTVWXY']);
const REQUIRED_PARTITIONS = Object.freeze(['train', 'validation', 'test']);
const REQUIRED_HANDS = Object.freeze(['Left', 'Right']);

/**
 * Comprueba los requisitos mínimos para publicar reconocimiento de consonantes.
 * La certificación de permisos y revisión LSV es externa a este cálculo.
 * @param {object} evidence Evidencia verificable del modelo y evaluación.
 * @returns {{ready: boolean, blockers: string[]}} Bloqueos concretos.
 */
export function consonantActivationReadiness(evidence = {}) {
  const blockers = [];
  let model = null;
  try {
    model = validatePortableSvm(evidence.model);
  } catch {
    blockers.push('Falta el modelo SVM portable de las 19 consonantes.');
  }
  if (model) {
    try {
      validateUnimetRejectionResearch(model, evidence.calibration);
    } catch {
      blockers.push('Falta una calibración de rechazo con procedencia compatible.');
    }
  }
  if (
    evidence.license?.redistributionAllowed !== true ||
    !/^[a-z0-9_-]{4,64}$/i.test(evidence.license?.permissionReference ?? '')
  )
    blockers.push('Falta comprobar el permiso para distribuir el modelo derivado de UNIMET.');

  const rows = evidence.independentTest?.rows;
  if (
    !Array.isArray(rows) ||
    rows.length !== STATIC_CONSONANTS.length ||
    STATIC_CONSONANTS.some(
      (label) =>
        !rows.some(
          (row) =>
            row.label === label &&
            row.testParticipants >= 3 &&
            row.correct >= 18 &&
            row.total >= 20 &&
            row.correct <= row.total &&
            row.reviewedByLsv === true,
        ),
    )
  )
    blockers.push('Falta una prueba independiente, revisada en LSV, por cada consonante.');

  const negatives = evidence.noneCaptures;
  if (!Array.isArray(negatives) || !negatives.length) {
    blockers.push('Faltan capturas reales NONE de gestos que no son letras.');
  } else {
    const peoplePartitions = new Map();
    let invalid = false;
    for (const sample of negatives) {
      if (
        !sample ||
        sample.label !== 'NONE' ||
        sample.reviewStatus !== 'APPROVED_LSV' ||
        sample.reviewEvidence?.negativeFor?.length !== 27 ||
        !REQUIRED_PARTITIONS.includes(sample.partition) ||
        !REQUIRED_HANDS.includes(sample.hand) ||
        !/^[a-z0-9_-]{1,64}$/i.test(sample.participantId ?? '')
      ) {
        invalid = true;
        break;
      }
      const prior = peoplePartitions.get(sample.participantId);
      if (prior && prior !== sample.partition) invalid = true;
      peoplePartitions.set(sample.participantId, sample.partition);
    }
    if (invalid)
      blockers.push('Hay negativos sin revisión LSV, alcance alfabético o separación por persona.');
    for (const partition of REQUIRED_PARTITIONS)
      for (const hand of REQUIRED_HANDS) {
        const matching = negatives.filter(
          (row) => row.partition === partition && row.hand === hand,
        );
        const people = new Set(matching.map((row) => row.participantId));
        if (matching.length < 20 || people.size < 3)
          blockers.push(
            `Faltan negativos NONE para ${partition}, mano ${hand}: mínimo 20 gestos de 3 personas.`,
          );
      }
  }
  const falsePositiveRate = evidence.independentTest?.noneFalsePositiveRate;
  if (!Number.isFinite(falsePositiveRate) || falsePositiveRate < 0 || falsePositiveRate > 0.05)
    blockers.push(
      'Falta demostrar una tasa de falsos positivos NONE de 5 % o menos en prueba independiente.',
    );
  if (evidence.independentTest?.separateParticipants !== true)
    blockers.push('El conjunto de prueba no acredita participantes distintos del entrenamiento.');
  return { ready: blockers.length === 0, blockers };
}
