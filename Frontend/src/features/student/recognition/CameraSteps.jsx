/**
 * Instrucciones del intento en orden. Para letras sin modelo, la práctica es de comparación visual.
 * @param {{letter?: string, supported: boolean}} props Letra objetivo y si tiene reconocimiento experimental.
 * @returns {import('react').ReactElement} Lista ordenada de pasos.
 */
export function CameraSteps({ letter, supported }) {
  const steps = [
    letter
      ? `Observa la posición de los dedos en la ${letter}.`
      : 'Forma una letra disponible en el modelo activo.',
    'Coloca una mano dentro del recuadro.',
    !supported
      ? 'Forma la seña y compárala con la referencia.'
      : LSV_MOTION_LETTERS.includes(letter)
        ? 'Pulsa «Capturar intento» y completa el movimiento cuando empiece la captura.'
        : 'Realiza la seña dentro del recuadro: el intento se captura solo.',
  ];
  return (
    <ol className="camera-steps" aria-label="Cómo hacer el intento">
      {steps.map((step) => (
        <li key={step}>{step}</li>
      ))}
    </ol>
  );
}
import { LSV_MOTION_LETTERS } from '../../../../../shared/lsv/labels.js';
