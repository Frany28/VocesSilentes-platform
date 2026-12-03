import { LSV_MOTION_LETTERS } from '../../../../../shared/lsv/labels.js';

/**
 * Guía de captura automática para todas las actividades educativas.
 * El laboratorio conserva controles de grabación independientes.
 * @param {{letter?: string, supported: boolean}} props
 */
export function CameraSteps({ letter, supported }) {
  const steps = [
    letter
      ? `Observa la posición de los dedos en la ${letter}.`
      : 'Observa la seña de referencia.',
    'Activa la cámara y coloca una sola mano dentro del recuadro.',
    !supported
      ? 'El reconocimiento de esta letra todavía no está disponible; consulta su referencia.'
      : LSV_MOTION_LETTERS.includes(letter)
        ? 'Mantén la mano visible y realiza el movimiento al comenzar la captura automática.'
        : 'Mantén la seña en el recuadro; el análisis comenzará automáticamente.',
  ];
  return (
    <ol className="camera-steps" aria-label="Cómo hacer el intento">
      {steps.map((step) => (
        <li key={step}>{step}</li>
      ))}
    </ol>
  );
}
