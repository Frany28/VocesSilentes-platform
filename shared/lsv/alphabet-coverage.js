import { LSV_LETTERS, LSV_MOTION_LETTERS } from './labels.js';

const hands = ['Left', 'Right'];

/**
 * Comprueba si una mano puede practicar una letra con ejemplos propios y una clase de fondo.
 * @param {object|null} model Modelo de práctica, si existe.
 * @param {string|undefined} letter Letra solicitada o cualquier clase si no hay objetivo.
 * @param {string} hand Lateralidad observada.
 * @param {{allowDemo?: boolean}} [options] Incluye la demo solo en la práctica que la activó.
 * @returns {boolean} Cobertura operativa, independiente de la exactitud.
 */
export function hasAlphabetExamples(model, letter, hand, { allowDemo = false } = {}) {
  if (!model || (model.usage === 'EDUCATIONAL_DEMONSTRATION' && !allowDemo)) return false;
  const examples =
    model.augmentation || model.augmentedAudit?.length
      ? (model.sampleAudit ?? []).filter((sample) => sample.sampleKind === 'REAL')
      : model.prototypes;
  return Boolean(
    examples?.some((sample) => sample.hand === hand && sample.label === 'NONE') &&
    examples.some(
      (sample) =>
        sample.hand === hand && (letter ? sample.label === letter : sample.label !== 'NONE'),
    ),
  );
}

/**
 * Crea las 27 filas a partir de ejecuciones originales y la evidencia del modelo de la sesión.
 * @param {object[]} samples Lote validado, incluidas las etiquetas aún pendientes de confirmación.
 * @param {{model?: object, activeModel?: object, evaluation?: object, allowActiveDemo?: boolean}} [options] Artefactos y evaluación del entrenamiento mostrado.
 * @returns {object[]} Cobertura, soporte operacional y métricas observadas por letra y mano.
 */
export function alphabetCoverage(
  samples,
  { model, activeModel, evaluation, allowActiveDemo = false } = {},
) {
  const counts = new Map(LSV_LETTERS.map((letter) => [letter, { Left: 0, Right: 0, unknown: 0 }]));
  for (const sample of samples) {
    const counter = counts.get(sample.label);
    const hand = sample.frames?.[0]?.hand;
    if (counter) counter[hands.includes(hand) ? hand : 'unknown'] += 1;
  }
  return LSV_LETTERS.map((letter) => {
    const byHand = counts.get(letter);
    const available = byHand.Left + byHand.Right + byHand.unknown;
    const activeHands = hands.filter((hand) =>
      hasAlphabetExamples(activeModel, letter, hand, { allowDemo: allowActiveDemo }),
    );
    const modelHands = hands.filter((hand) =>
      hasAlphabetExamples(model ?? activeModel, letter, hand),
    );
    const metrics = Object.fromEntries(
      hands.map((hand) => {
        const row = evaluation?.byHand?.[hand]?.perLetter?.[letter];
        return [hand, row?.support || row?.falsePositives ? row : null];
      }),
    );
    return {
      letter,
      motion: LSV_MOTION_LETTERS.includes(letter),
      available,
      byHand,
      activeHands,
      modelHands,
      metrics,
      state: activeHands.length
        ? 'ENABLED'
        : modelHands.length
          ? 'MODEL_AVAILABLE'
          : available
            ? 'PENDING_TRAINING'
            : 'NO_SAMPLES',
    };
  });
}
