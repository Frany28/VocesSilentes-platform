import { useContext, useState } from 'react';
import { RecognitionModelContext } from '../recognition/model-context.js';
import { HandIllustration } from '../recognition/HandIllustration.jsx';
import { Link } from 'react-router';
import { CameraPracticeLoader } from '../recognition/CameraPracticeLoader.jsx';
import { Button } from '../../../components/ui/Button.jsx';
import { Select } from '../../../components/ui/Select.jsx';
import { LSV_LETTERS } from '../../../../../shared/lsv/labels.js';
import { letterResource } from '../resources/letter-resources.js';
import { vowelPracticeLetters } from '../recognition/recognition-support.js';
import './sign-practice.css';

/**
 * Reúne las referencias autorizadas y la cámara real en la misma página de práctica.
 * Ofrece todas las letras del abecedario y acceso directo a las fichas de vocales.
 * Cambiar de letra desmonta la cámara anterior y conserva el modelo compartido del estudiante.
 * @returns {import('react').ReactElement} Selector de imágenes y práctica local; cámara solo por acción explícita.
 */
export function SignPracticeWorkspace() {
  const { referenceHand } = useContext(RecognitionModelContext);
  const letters = LSV_LETTERS;
  const [letter, setLetter] = useState(letters[0]);
  const [completed, setCompleted] = useState([]);
  const [finished, setFinished] = useState(false);
  const selectLetter = (value) => {
    setLetter(value);
    setFinished(false);
  };
  const next = () => {
    setCompleted((current) => [...new Set([...current, letter])]);
    const following = letters[letters.indexOf(letter) + 1];
    if (following) setLetter(following);
    else setFinished(true);
  };
  return (
    <section className="sign-practice education-card" aria-label="Área de práctica de señas">
      <div className="flex flex-col gap-2">
        <h2 className="[font:var(--type-h3)]">Elige una seña y practica</h2>
        <p className="text-muted">
          Elige una letra del abecedario. Consulta su ficha cuando esté disponible y activa la
          cámara para practicar.
        </p>
      </div>
      <Select
        label="Elegir letra del abecedario"
        value={letter}
        onChange={(event) => selectLetter(event.target.value)}
      >
        {letters.map((value) => (
          <option key={value} value={value}>
            {value}
          </option>
        ))}
      </Select>
      <div className="sign-practice-picker" role="group" aria-label="Elegir vocal para practicar">
        {vowelPracticeLetters.map((value) => (
          <button
            key={value}
            className="sign-practice-choice"
            type="button"
            aria-label={`Practicar vocal ${value}`}
            aria-pressed={letter === value}
            onClick={() => selectLetter(value)}
          >
            <HandIllustration
              resource={letterResource(value)}
              letter={value}
              hand={referenceHand}
              showLabel={false}
            />
            <span>Vocal {value}</span>
          </button>
        ))}
      </div>
      <p className="text-muted" role="status">
        Letra {letter} · {letters.indexOf(letter) + 1} de {letters.length} · {completed.length}{' '}
        {completed.length === 1 ? 'letra recorrida' : 'letras recorridas'} en esta visita
      </p>
      {finished ? (
        <section className="practice-result" aria-label="Fin de la práctica">
          <h3>Terminaste este recorrido de práctica.</h3>
          <p>Puedes volver a la lección o elegir otra letra para seguir practicando.</p>
          <Button variant="secondary" icon={null} onClick={() => setFinished(false)}>
            Practicar otra vez
          </Button>
        </section>
      ) : (
        <CameraPracticeLoader
          key={letter}
          letter={letter}
          onContinue={next}
          trackAlphabetProgress
        />
      )}
      <Link
        className="education-back inline-flex min-h-11 items-center"
        to="/student/modules/vowels"
      >
        Ir a la lección de vocales
      </Link>
      <Link
        className="education-back inline-flex min-h-11 items-center"
        to="/student/practice/model-lab"
      >
        Preparar un modelo con muestras propias
      </Link>
    </section>
  );
}
