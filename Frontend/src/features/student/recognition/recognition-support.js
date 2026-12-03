import { hasRealHandExamples } from './practice-hand-support.js';

/** Vocales del recorrido educativo, independientes de la cobertura del modelo activo. */
export const vowelPracticeLetters = Object.freeze(['A', 'E', 'I', 'O', 'U']);

/**
 * El modelo propio tiene prioridad. La demo se habilita desde el panel de práctica.
 * @param {object|null} active Modelo activado en el laboratorio.
 * @param {object|null} demo Demostración activada para practicar.
 * @returns {object|null} Modelo del intento en la práctica actual.
 */
export function practiceModel(active, demo) {
  return active && active.usage !== 'EDUCATIONAL_DEMONSTRATION' ? active : (demo ?? null);
}

/**
 * Indica si existe clasificación experimental para una letra objetivo.
 * @param {string | undefined} letter Letra que practica el estudiante.
 * @param {object | null} [model] Modelo activo.
 * @returns {boolean} true si el modelo tiene ejemplos de esa letra.
 */
export function recognitionSupports(letter, model) {
  return (
    letter !== 'NONE' && ['Left', 'Right'].some((hand) => hasRealHandExamples(model, letter, hand))
  );
}

/**
 * Lateralidades (según MediaPipe) con ejemplos en el modelo.
 * @param {object | null} model Modelo validado.
 * @returns {string[]} Por ejemplo ['Right'].
 */
export function modelHands(model) {
  return [...new Set((model?.prototypes ?? []).map((prototype) => prototype.hand))];
}

/**
 * Explica una abstención con una acción concreta para el siguiente intento.
 * @param {string} reason Motivo devuelto por predictSequence.
 * @returns {string} Indicación para el estudiante, sin culparle ni calificar.
 */
export function abstentionAdvice(reason) {
  return (
    {
      UNSUPPORTED_HAND:
        'El modelo no tiene ejemplos suficientes de esta letra con la mano detectada. Puedes continuar o consultar su ficha.',
      OUT_OF_DISTRIBUTION:
        'La captura no se parece a los ejemplos del modelo. Compara con la ficha y repite si quieres.',
      BACKGROUND:
        'El modelo no reconoció una letra. Comprueba tu encuadre y repite el intento si quieres.',
      SINGLE_HAND_REQUIRED: 'Deja una sola mano visible para formar esta letra.',
      MOTION_REQUIRED: 'Registra el movimiento completo de la seña cuando empiece la captura.',
      AMBIGUOUS: 'El intento se parece a varias letras. Compara las fichas antes de repetir.',
    }[reason] ?? 'El modelo no tiene suficiente evidencia para este intento. Repite la captura.'
  );
}
