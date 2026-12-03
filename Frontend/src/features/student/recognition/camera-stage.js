import { LSV_MOTION_LETTERS } from '../../../../../shared/lsv/labels.js';
import { attemptFailure, practiceResult } from './practice-feedback.js';

// Orden visible del recorrido de un intento; los estados de resultado comparten el último hito.
export const cameraMilestones = Object.freeze([
  { id: 'camera', label: 'Cámara' },
  { id: 'hand', label: 'Mano' },
  { id: 'capture', label: 'Captura' },
  { id: 'result', label: 'Resultado' },
]);

const milestoneOf = {
  off: 'camera',
  preparing: 'camera',
  error: 'camera',
  searching: 'hand',
  detected: 'hand',
  aligning: 'hand',
  observation: 'hand',
  capturing: 'capture',
  match: 'result',
  different: 'result',
  uncertain: 'result',
};

function stage(id, title, guidance, extra = {}) {
  return { id, milestone: milestoneOf[id], title, guidance, ...extra };
}

function resultStage(result, target) {
  const feedback = practiceResult(result, target);
  return { ...feedback, milestone: 'result' };
}

/**
 * Traduce el estado real de cámara, captura e inferencia en una etapa comprensible. No inventa
 * aciertos: una coincidencia es sólo la salida del modelo experimental y nunca una calificación.
 * @param {{camera: object, attempt: object, operation: object, capture: object, target?: string}} sources
 * Estados de useHandCamera, useModelAttempt, useLocalModel y useSequenceCapture.
 * @returns {{id: string, milestone: string, title: string, guidance: string, label?: string}} Etapa actual.
 */
export function cameraStage({ camera, attempt, operation, capture, target }) {
  if (camera.state === 'error')
    return stage(
      'error',
      camera.errorCode === 'DETECTOR_ERROR'
        ? 'Error del detector de manos'
        : 'La cámara no está disponible',
      camera.error || 'Vuelve a activarla.',
    );
  if (camera.state === 'off')
    return stage(
      'off',
      'Cámara desactivada',
      'Actívala cuando estés listo. El video se procesa en tu dispositivo y no se envía al servidor.',
    );
  if (camera.state !== 'live')
    return stage('preparing', 'Preparando la cámara', 'Permite el acceso y espera unos segundos.');
  const motion = LSV_MOTION_LETTERS.includes(target);
  if (attempt.busy)
    return stage(
      'capturing',
      attempt.countdown?.count != null
        ? `Capturando en ${attempt.countdown.count}…`
        : 'Capturando para analizar',
      motion
        ? 'Al empezar la captura, realiza el movimiento completo dentro del recuadro.'
        : 'Mantén la seña quieta dentro del recuadro durante tres segundos.',
    );
  const failure = attempt.sameSession && attemptFailure(capture, operation);
  if (failure) return resultStage(failure, target);
  if (attempt.shown) return resultStage(operation.result, target);
  if (attempt.handUnsupported) {
    const { detail } = practiceResult({ reason: 'UNSUPPORTED_HAND', hand: camera.hand }, target);
    return stage('observation', 'Mano detectada · practica por observación', detail);
  }
  if (!camera.hands)
    return stage(
      'searching',
      'Buscando tu mano',
      'Coloca una mano completa dentro del recuadro, con buena luz y sin otra mano a la vista.',
    );
  const alignment = camera.detection?.guidance;
  if (alignment && !alignment.ready)
    return stage('aligning', 'Ajusta el encuadre', alignment.message);
  if (!operation.model || !attempt.supported)
    return stage(
      'observation',
      'Mano detectada · practica por observación',
      operation.model
        ? `El modelo activo aún no tiene ejemplos de ${target}. Compara tu mano con la ficha.`
        : 'No hay un modelo activo. Puedes comparar tu mano con la ficha.',
    );
  return stage(
    'detected',
    'Mano detectada',
    motion
      ? 'Pulsa «Analizar mi seña» para registrar el movimiento completo.'
      : attempt.handsFree
        ? 'Pulsa «Analizar mi seña» o mantén la seña quieta para la captura automática.'
        : 'Forma la seña y pulsa «Analizar mi seña».',
  );
}
