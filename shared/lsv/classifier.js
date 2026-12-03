import { LSV_LABELS, LSV_MOTION_LETTERS } from './labels.js';
import { sequenceDistance, sequenceHasMotion } from './sequence.js';
import { validFeatureSequence } from './feature-sequence.js';
import {
  staticPose,
  poseDistance,
  STATIC_ALGORITHM,
  STATIC_FEATURE_VERSION,
} from './static-pose.js';

/**
 * Valida el modelo experimental importado; no acepta reglas, notas ni código ejecutable en un JSON.
 * @param {unknown} model Artefacto entrenado localmente con muestras reales.
 * @returns {object} Modelo de prototipos compatible con esta versión.
 * @throws {Error} Formato, valores o cobertura de etiquetas incompatibles.
 */
export function validateModel(model) {
  const isStatic = model?.algorithm === STATIC_ALGORITHM;
  if (
    !model ||
    model.version !== 1 ||
    (!isStatic && model.algorithm !== 'LSV_DTW_1NN') ||
    model.status !== 'EXPERIMENTAL' ||
    model.featureVersion !== (isStatic ? STATIC_FEATURE_VERSION : 'screen-pose-wrist-v1') ||
    !Array.isArray(model.labels) ||
    model.labels.length < 2 ||
    !model.labels.includes('NONE') ||
    new Set(model.labels).size !== model.labels.length ||
    model.labels.some((label) => !LSV_LABELS.includes(label)) ||
    !Array.isArray(model.prototypes) ||
    !model.prototypes.length ||
    model.prototypes.length > 168
  )
    throw new Error('Modelo LSV incompatible o sin categoría de abstención');
  if (
    isStatic &&
    (model.labels.some((label) => LSV_MOTION_LETTERS.includes(label)) ||
      model.trainingMode !== undefined ||
      model.usage !== 'LOCAL_RESEARCH_ONLY' ||
      model.academicGrading !== false ||
      !model.radiiByHand)
  )
    throw new Error('El modelo estático requiere posturas revisadas y calibración por mano');
  if (
    model.trainingMode !== undefined &&
    (model.trainingMode !== 'LOCAL_PROVISIONAL' ||
      ![
        'LOCAL_DEVELOPMENT_ONLY',
        'EDUCATIONAL_DEMONSTRATION',
        'COLLECTED_SESSION_PRACTICE',
      ].includes(model.usage) ||
      model.linguisticValidation !== 'PENDING_LSV_REVIEW' ||
      model.partitions !== null ||
      model.metrics !== null ||
      model.abstention?.method !==
        (model.usage === 'COLLECTED_SESSION_PRACTICE'
          ? 'COLLECTED_PER_HAND'
          : 'UNCALIBRATED_HEURISTIC') ||
      model.abstention.minimumRelativeMargin !== 0.15)
  )
    throw new Error('Metadatos del modelo provisional incompatibles');
  if (
    model.usage === 'EDUCATIONAL_DEMONSTRATION' &&
    (model.releaseId !== 'vowels-demo-v1' ||
      model.documentation?.academicGrading !== false ||
      model.documentation.independentEvaluation !== false ||
      model.documentation.expertLsvReview !== 'PENDING')
  )
    throw new Error('La demostración debe conservar sus límites documentados');
  for (const prototype of model.prototypes) {
    if (
      !model.labels.includes(prototype.label) ||
      !['Left', 'Right'].includes(prototype.hand) ||
      (isStatic
        ? !Array.isArray(prototype.pose) ||
          prototype.pose.length !== 67 ||
          !prototype.pose.every((value) => Number.isFinite(value) && Math.abs(value) <= 4000) ||
          !model.prototypes.some((other) => other.label === 'NONE' && other.hand === prototype.hand)
        : !validFeatureSequence(prototype.sequence))
    )
      throw new Error('Prototipo de modelo inválido');
    if (
      model.radiiByHand !== undefined &&
      (!Number.isFinite(model.radiiByHand[prototype.label]?.[prototype.hand]) ||
        model.radiiByHand[prototype.label][prototype.hand] < 0)
    )
      throw new Error('Falta calibración por etiqueta y mano');
  }
  for (const label of model.labels) {
    if (
      !model.prototypes.some((prototype) => prototype.label === label) ||
      !Number.isFinite(model.radii?.[label]) ||
      model.radii[label] < 0
    )
      throw new Error('Faltan ejemplos o calibración por etiqueta');
  }
  return model;
}

/**
 * Clasifica secuencias aprendidas; se abstiene ante material desconocido, otra mano o categoría NONE.
 * @param {object} model Modelo validado y calibrado, siempre experimental.
 * @param {number[][]} sequence Características del intento real.
 * @param {string} hand Lateralidad observada por el detector, sin inferirla desde la letra objetivo.
 * @returns {object} Hipótesis experimental o abstención con motivo, nunca acierto académico.
 */
export function predictSequence(model, sequence, hand) {
  if (!validFeatureSequence(sequence))
    return { label: null, distance: null, reason: 'INVALID_SEQUENCE' };
  const prototypes = model.prototypes.filter((prototype) => prototype.hand === hand);
  if (model.algorithm === STATIC_ALGORITHM) {
    // Tres observaciones de una misma ejecución. No cuentan como muestras independientes.
    const votes = [0.25, 0.5, 0.75].map((fraction) => {
      const pose = staticPose(sequence[Math.floor(sequence.length * fraction)]);
      return nearest(
        model,
        hand,
        prototypes.map((p) => ({ label: p.label, distance: poseDistance(pose, p.pose) })),
      );
    });
    if (votes.every((vote) => vote.label === votes[1].label && vote.reason === votes[1].reason))
      return votes[1];
    return { label: null, distance: null, reason: 'AMBIGUOUS' };
  }
  const result = nearest(
    model,
    hand,
    prototypes.map((p) => ({ label: p.label, distance: sequenceDistance(sequence, p.sequence) })),
  );
  if (LSV_MOTION_LETTERS.includes(result.label) && !sequenceHasMotion(sequence))
    return { label: null, distance: result.distance, reason: 'MOTION_REQUIRED' };
  return result;
}

function nearest(model, hand, candidates) {
  candidates.sort((left, right) => left.distance - right.distance);
  const best = candidates[0];
  if (!best) return { label: null, distance: null, reason: 'UNSUPPORTED_HAND' };
  const radius = model.radiiByHand?.[best.label]?.[hand] ?? model.radii[best.label];
  if (best.distance > radius)
    return { label: null, distance: best.distance, reason: 'OUT_OF_DISTRIBUTION' };
  if (best.label === 'NONE') return { label: null, distance: best.distance, reason: 'BACKGROUND' };
  const competing = candidates.find((candidate) => candidate.label !== best.label);
  const margin =
    model.trainingMode === 'LOCAL_PROVISIONAL' ? model.abstention.minimumRelativeMargin : 0;
  if (
    !competing ||
    competing.distance - best.distance <= Math.max(0.000001, competing.distance * margin)
  )
    return { label: null, distance: best.distance, reason: 'AMBIGUOUS' };
  return { label: best.label, distance: best.distance, reason: 'CANDIDATE' };
}
