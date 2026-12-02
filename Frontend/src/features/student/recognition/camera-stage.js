import { abstentionAdvice } from './recognition-support.js';
import { LSV_MOTION_LETTERS } from '../../../../../shared/lsv/labels.js';
import { practiceCandidate } from './practice-feedback.js';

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
  analyzing: 'capture',
  match: 'result',
  different: 'result',
  uncertain: 'result',
};

const captureAdvice = {
  NO_HAND:
    'La captura no encontró tu mano en suficientes cuadros. Colócala completa dentro del recuadro y repite.',
  PARTIAL_HAND:
    'Parte de la mano quedó fuera del encuadre. Aléjala un poco de la cámara para que se vea completa.',
  RAPID_MOVEMENT:
    'La mano se movió durante la captura. Forma la vocal primero y mantenla quieta los tres segundos.',
};

function stage(id, title, guidance, extra = {}) {
  return { id, milestone: milestoneOf[id], title, guidance, ...extra };
}

function resultStage(result, target) {
  if (captureAdvice[result.captureIssue])
    return stage('uncertain', 'Captura insuficiente', captureAdvice[result.captureIssue]);
  const candidate = practiceCandidate(result);
  if (candidate && candidate === target)
    return stage(
      'match',
      'Predicción coincidente',
      `El modelo propuso la ${candidate}, la letra que practicas. Esta coincidencia no certifica que la seña esté bien ejecutada. Consulta la ficha si está disponible.`,
      { label: candidate },
    );
  if (candidate)
    return stage(
      'different',
      `El modelo propuso la ${candidate}`,
      `Practicas la ${target}. Consulta la ficha si está disponible y vuelve a intentarlo.`,
      { label: candidate },
    );
  if (result.reason === 'SINGLE_HAND_REQUIRED')
    return stage('uncertain', 'Usa una sola mano', 'Deja visible solo la mano que forma la vocal.');
  return stage(
    'uncertain',
    'Sin evidencia suficiente',
    `El modelo no tiene evidencia suficiente para proponer una letra. ${abstentionAdvice(result.reason)}`,
  );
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
      attempt.countdown?.count != null ? `Capturando en ${attempt.countdown.count}…` : 'Capturando',
      motion
        ? 'Al empezar la captura, realiza el movimiento completo dentro del recuadro.'
        : 'Mantén la seña quieta dentro del recuadro durante tres segundos.',
    );
  if (attempt.sameSession && (operation.error || capture.error))
    return stage(
      'uncertain',
      'Captura insuficiente',
      'No reunimos suficientes cuadros de una mano. Mantén la mano completa y quieta, y repite.',
    );
  if (attempt.shown) return resultStage(operation.result, target);
  if (attempt.sameSession && capture.frames)
    return stage('analyzing', 'Analizando', 'Comparando el intento en tu dispositivo…');
  if (attempt.handUnsupported)
    return stage('observation', 'Practica por observación', abstentionAdvice('UNSUPPORTED_HAND'));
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
        : 'Puedes comparar tu mano con la ficha. Para analizar intentos, activa en el laboratorio un modelo entrenado con nuestras muestras.',
    );
  return stage(
    'detected',
    'Mano detectada',
    motion
      ? 'Pulsa «Capturar ahora» para registrar el movimiento completo.'
      : 'Forma la seña y mantenla quieta: la captura empieza sola.',
  );
}
