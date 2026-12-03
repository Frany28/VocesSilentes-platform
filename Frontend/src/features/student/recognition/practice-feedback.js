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
  // Una captura de otra letra jamás confirma el intento actual.
  if (result.target != null && result.target !== target)
    return {
      id: 'uncertain',
      title: 'No se pudo reconocer la seña',
      guidance: 'Realiza la seña solicitada nuevamente frente a la cámara.',
    };

  const label = practiceCandidate(result);
  const kind = vowelPracticeLetters.includes(target) ? 'vocal' : 'letra';
  if (label && label === target)
    return {
      id: 'match',
      label,
      title: 'Seña reconocida',
      guidance: `Se detectó una coincidencia con la ${kind} ${target}.`,
    };

  // Una predicción de otra letra, un rechazo del modelo o un fallo de captura
  // conducen al mismo mensaje sencillo. No se confunde ausencia de datos con error del alumno.
  const reason = result.captureIssue
    ? practiceAdvice(result)
    : result.reason === 'UNSUPPORTED_HAND' || result.reason === 'UNSUPPORTED_LETTER'
      ? 'El reconocimiento de esta letra no está disponible con la mano detectada.'
      : result.reason === 'MOTION_REQUIRED'
        ? 'Realiza el movimiento completo cuando empiece la captura.'
        : result.reason === 'CAPTURE_ERROR' || result.reason === 'ANALYSIS_ERROR'
          ? 'No se pudo analizar la captura. Mantén la mano dentro del encuadre.'
          : label
            ? 'La seña detectada no coincide con la solicitada. Vuelve a intentarlo.'
            : 'Ajusta la mano dentro del encuadre y vuelve a intentarlo.';
  return {
    id: label ? 'different' : 'uncertain',
    title: 'No se pudo reconocer la seña',
    guidance: `No se pudo confirmar la ${kind} ${target} en este intento.`,
    detail: reason,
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
