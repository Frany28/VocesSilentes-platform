import { abstentionAdvice, vowelPracticeLetters } from './recognition-support.js';

// Mensajes confirmados reservados para una revisión competente del intento.
// Ninguna predicción del clasificador experimental habilita CORRECT o INCORRECT.
export const practiceMessages = Object.freeze({
  NO_HAND: 'No podemos ver tu mano. Colócala dentro del encuadre.',
  PARTIAL_HAND: 'Asegúrate de que todos tus dedos estén visibles.',
  RAPID_MOVEMENT: 'Realiza la seña más despacio para observar el movimiento.',
  UNCERTAIN:
    'El modelo no pudo distinguir una letra en este intento. Consulta la ficha si está disponible y repite si quieres.',
  REFERENCE_ONLY:
    'Observa la referencia y practica a tu ritmo. Puedes volver a consultarla cuando quieras.',
  INCORRECT:
    'La seña realizada no coincide con la letra solicitada. Observa la referencia e inténtalo nuevamente.',
  CORRECT: '¡Muy bien! Has realizado correctamente la seña.',
});

/**
 * Separa evidencia de captura, cobertura y predicciones experimentales; nunca confirma corrección LSV.
 * @param {object} result Resultado local con captureIssue geométrico opcional.
 * @returns {string} Estado educativo; CORRECT/INCORRECT necesitan una futura fuente de verificación.
 */
export function practiceOutcome(result) {
  if (['NO_HAND', 'PARTIAL_HAND', 'RAPID_MOVEMENT'].includes(result.captureIssue))
    return result.captureIssue;
  if (result.reason === 'UNSUPPORTED_LETTER') return 'REFERENCE_ONLY';
  return 'UNCERTAIN';
}

/**
 * Traduce resultados a acciones observables; una candidata o abstención no demuestra un error del alumno.
 * @param {object} result Predicción o evidencia de captura.
 * @returns {string} Siguiente acción, sin diagnósticos de entrenamiento ni correcciones inventadas.
 */
export function practiceAdvice(result) {
  if (result.reason === 'SINGLE_HAND_REQUIRED')
    return 'Deja una sola mano visible para formar esta letra.';
  return practiceMessages[practiceOutcome(result)];
}

/**
 * Acepta una coincidencia técnica solo después de completar la captura y sus comprobaciones.
 * @param {object} result Evidencia de captura y salida del clasificador.
 * @returns {string|null} Letra candidata o ausencia de evidencia suficiente.
 */
export function practiceCandidate(result) {
  return !result.captureIssue && result.reason === 'CANDIDATE' ? (result.label ?? null) : null;
}

/**
 * Presenta la misma evidencia en las dos composiciones educativas.
 * @param {object} result Evidencia de captura o salida del clasificador.
 * @param {string} [target] Letra de la práctica.
 * @returns {{id: string, title: string, guidance: string, detail?: string, label?: string}} Mensaje.
 */
export function practiceResult(result, target) {
  // Una captura de otra letra no es evidencia para el ejercicio actual.
  if (result.target != null && result.target !== target)
    return {
      id: 'uncertain',
      title: 'Nuevo intento necesario',
      guidance: `La letra solicitada ahora es ${target}. Realiza una nueva captura para analizarla.`,
    };
  const label = practiceCandidate(result);
  const vowel = vowelPracticeLetters.includes(target);
  const kind = vowel ? 'vocal' : 'letra';
  if (label && label === target)
    return {
      id: 'match',
      label,
      title: 'Coincidencia experimental',
      guidance: `¡Muy bien! El modelo reconoció una coincidencia con la ${kind} ${target}.`,
      detail: 'Resultado experimental; no constituye una validación lingüística definitiva.',
    };
  if (label) {
    const candidate = vowelPracticeLetters.includes(label) && vowel ? 'vocal' : 'letra';
    return {
      id: 'different',
      label,
      title: target ? `Sin coincidencia con ${target}` : 'Candidata experimental',
      guidance: target
        ? `El modelo no encontró coincidencia con la ${kind} ${target} en este intento; propuso ${label} como posible ${candidate}. Observa la referencia e inténtalo nuevamente.`
        : `El modelo propuso la ${label} como candidata experimental.`,
      detail: 'Resultado experimental; una predicción distinta no demuestra por sí sola que la seña se haya realizado incorrectamente.',
    };
  }
  const hand = { Left: 'izquierda', Right: 'derecha' }[result.hand];
  const detail = result.captureIssue
    ? practiceAdvice(result)
    : result.reason === 'UNSUPPORTED_HAND'
      ? `El modelo no tiene cobertura${target ? ` para ${target}` : ''} con ${hand ? `la mano ${hand}` : 'la mano detectada'}.`
      : result.reason === 'CAPTURE_ERROR'
        ? 'La captura no reunió una secuencia suficiente. Mantén una mano completa en el encuadre.'
        : result.reason === 'ANALYSIS_ERROR'
          ? 'No se pudo analizar la captura.'
          : abstentionAdvice(result.reason);
  return {
    id: 'uncertain',
    title: 'Resultado incierto',
    guidance: `No pudimos reconocer la ${kind} en este intento. Ajusta la mano y vuelve a probar.`,
    detail,
  };
}

/**
 * Distingue un problema de captura de un error al ejecutar el modelo.
 * @param {object} capture Captura y evidencia disponible.
 * @param {object} operation Operación de inferencia.
 * @returns {object|null} Resultado de fallo para el intento actual, si existe.
 */
export function attemptFailure(capture, operation) {
  if (operation.error) return { reason: 'ANALYSIS_ERROR' };
  if (capture.error) return { reason: 'CAPTURE_ERROR', captureIssue: capture.feedback };
  return null;
}

/**
 * Resume el intento sin convertir una coincidencia experimental en logro ni progreso académico.
 * @param {object} attempt Estado de useModelAttempt.
 * @param {boolean} [failed] Captura o análisis fallidos, con indicaciones para volver a intentar.
 * @returns {string} Fase visual; las hipótesis experimentales permanecen en revisión del intento.
 */
export function practicePhase(attempt, failed = false) {
  if (attempt.busy) return 'capturing';
  if (failed || attempt.shown) return 'retry';
  if (!attempt.live) return 'observe';
  return 'practice';
}
