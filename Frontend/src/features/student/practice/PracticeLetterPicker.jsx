import { useId } from 'react';
import { HandIllustration } from '../recognition/HandIllustration.jsx';
import { letterResource } from '../resources/letter-resources.js';

/**
 * Selector visual con el comportamiento de teclado nativo de un grupo de opciones.
 * @param {{letters: readonly string[], selected: string, hand: string, canRecognize: Function,
 * onSelect: Function}} props Inventario, referencia y cobertura actual.
 * @returns {import('react').ReactElement} Fichas autorizadas y modo de práctica por letra.
 */
export function PracticeLetterPicker({ letters, selected, hand, canRecognize, onSelect }) {
  const name = useId();
  return (
    <fieldset className="sign-practice-selector">
      <legend>Letra para practicar</legend>
      <div className="sign-practice-picker">
        {letters.map((letter) => {
          const resource = letterResource(letter);
          const supported = canRecognize(letter);
          return (
            <label className="sign-practice-option" key={letter} data-letter={letter}>
              <input
                className="sr-only"
                type="radio"
                name={name}
                value={letter}
                aria-label={`Letra ${letter}`}
                aria-describedby={`${name}-${letter}`}
                checked={selected === letter}
                onChange={() => onSelect(letter)}
              />
              <span className="sign-practice-choice">
                {resource.url && (
                  <HandIllustration
                    resource={resource}
                    letter={letter}
                    hand={hand}
                    showLabel={false}
                    loading="lazy"
                  />
                )}
                <strong>{letter}</strong>
                <span
                  id={`${name}-${letter}`}
                  className="sign-practice-mode"
                  data-supported={supported}
                >
                  {supported ? 'Experimental' : 'Observación'}
                </span>
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
