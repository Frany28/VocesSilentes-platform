import { LSV_MOTION_LETTERS } from '../../../../../shared/lsv/labels.js';
import { manualLetterNotes } from '../resources/manual-letter-notes.js';
import { ManualReference } from './ManualReference.jsx';

/**
 * Acompaña la etiqueta del editor con una única ficha publicada y las observaciones de las fuentes.
 * @param {{letter: string}} props Clase seleccionada en el lote.
 * @returns {import('react').ReactElement} Referencia para cámara o video, independiente del detector.
 */
export function TrainingLetterReference({ letter }) {
  if (letter === 'NONE')
    return (
      <p>
        NONE · Registra una ejecución real con una mano visible. Revisa que sea negativa para las
        letras de este lote.
      </p>
    );
  const notes = manualLetterNotes[letter];
  return (
    <section
      className="flex min-w-0 flex-col gap-2"
      aria-label={`Referencia para recopilar ${letter}`}
    >
      <ManualReference letter={letter} hand="Right" compact laboratory />
      <p>{notes.pose}</p>
      {LSV_MOTION_LETTERS.includes(letter) && (
        <p>
          Registra la ejecución temporal completa de {letter}, desde el inicio hasta el final del
          movimiento.
        </p>
      )}
      <details className="practice-source text-muted">
        <summary>Comparación con el manual de Mérida</summary>
        <p>{notes.comparison}</p>
        <p>
          Isabella González Giordano, enero de 2023, con la colaboración de CEAPDIS Mérida. Lámina
          de abecedario, página impresa 124 (135 del PDF).
        </p>
      </details>
    </section>
  );
}
