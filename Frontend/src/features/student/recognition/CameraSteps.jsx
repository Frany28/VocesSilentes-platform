/**
 * Instrucciones del intento en orden. Para letras sin modelo, la práctica es de comparación visual.
 * @param {{letter?: string, supported: boolean, handsFree?: boolean}} props Letra objetivo y modo de captura.
 * @returns {import('react').ReactElement} Lista ordenada de pasos.
 */
export function CameraSteps({ letter, supported, handsFree }) {
  const steps = [
    letter
      ? `Observa la posición de los dedos en la ${letter}.`
      : 'Forma una letra disponible en el modelo activo.',
    'Coloca una mano dentro del recuadro.',
    !supported
      ? 'Forma la seña y compárala con la referencia.'
      : LSV_MOTION_LETTERS.includes(letter)
        ? 'Pulsa «Analizar mi seña» y completa el movimiento cuando empiece la captura.'
        : handsFree
          ? 'Pulsa «Analizar mi seña» o mantén la seña quieta para la captura automática.'
          : 'Realiza la seña dentro del recuadro y pulsa «Analizar mi seña».',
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
