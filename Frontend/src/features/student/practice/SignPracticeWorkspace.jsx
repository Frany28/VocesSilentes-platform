import { useContext, useState } from 'react';
import { RecognitionModelContext } from '../recognition/model-context.js';
import { StudentContext } from '../data/student-context.js';
import { Link } from 'react-router';
import { CameraPracticeLoader } from '../recognition/CameraPracticeLoader.jsx';
import { ConsonantPilotPractice } from '../recognition/ConsonantPilotPractice.jsx';
import { pilotConsonants } from '../recognition/pilot-consonant-letters.js';
import { ConsonantPilotSetup } from '../recognition/ConsonantPilotSetup.jsx';
import { Button } from '../../../components/ui/Button.jsx';
import { letterResource } from '../resources/letter-resources.js';
import { vowelGuides } from '../curriculum/vowel-lesson.js';
import { studentLessonCopy } from '../lesson/student-lesson-copy.js';
import { PracticeLetterPicker } from './PracticeLetterPicker.jsx';
import { cameraPracticeLetters, nextCameraLetter } from './camera-practice-letters.js';
import { PracticeDemonstration } from './PracticeDemonstration.jsx';
import './sign-practice.css';

/**
 * Reúne las referencias autorizadas y la cámara real en la misma página de práctica.
 * Ofrece las fichas del abecedario con el mismo panel de cámara de las lecciones.
 * Cambiar de letra desmonta la cámara anterior y conserva el modelo compartido del estudiante.
 * @returns {import('react').ReactElement} Selector de imágenes y práctica local; cámara solo por acción explícita.
 */
export function SignPracticeWorkspace() {
  const { referenceHand, model, demo } = useContext(RecognitionModelContext);
  const student = useContext(StudentContext);
  const [letter, setLetter] = useState('A');
  const [completed, setCompleted] = useState([]);
  const [finished, setFinished] = useState(false);
  const [pilotModel, setPilotModel] = useState(null);
  const availableLetters = cameraPracticeLetters({ model, demo, pilotModel });
  const guide = vowelGuides.find((item) => item.letter === letter);
  const lesson = student?.snapshot?.modules
    ?.flatMap((module) => module.lessons ?? [])
    .find((item) => item.content?.letterCards?.some((card) => card.letter === letter));
  const hint = lesson?.content.letterCards.find((card) => card.letter === letter)?.studyHint;
  const description =
    guide?.description ??
    (hint
      ? studentLessonCopy(hint)
      : 'Fíjate en la orientación de la mano y en la posición de los dedos en la ficha.');
  const resource = letterResource(letter);
  const canRecognize = (value) => availableLetters.includes(value);
  const selectLetter = (value) => {
    setLetter(value);
    setFinished(false);
  };
  const next = () => {
    setCompleted((current) => [...new Set([...current, letter])]);
    const following = nextCameraLetter(availableLetters, letter);
    if (following) setLetter(following);
    else setFinished(true);
  };
  return (
    <section className="sign-practice education-card" aria-label="Área de práctica de señas">
      <p className="sign-practice-availability" role="note">
        Aquí aparecen únicamente las letras que se pueden practicar con reconocimiento por cámara.
        Las vocales están disponibles; para activar las consonantes estáticas, carga el modelo piloto
        de consonantes más abajo.
      </p>
      <PracticeLetterPicker
        letters={availableLetters}
        selected={letter}
        hand={referenceHand}
        canRecognize={canRecognize}
        onSelect={selectLetter}
      />
      <p className="text-muted" role="status">
        Letra {letter} ·{' '}
        Reconocimiento con cámara disponible{' '}
        · {completed.length} {completed.length === 1 ? 'letra recorrida' : 'letras recorridas'} en
        esta visita
      </p>
      <ConsonantPilotSetup model={pilotModel} onModel={setPilotModel} />
      {finished ? (
        <section className="practice-result" aria-label="Fin de la práctica">
          <h3>Terminaste este recorrido de práctica.</h3>
          <p>Puedes volver a la lección o elegir otra letra para seguir practicando.</p>
          <Button variant="secondary" icon={null} onClick={() => setFinished(false)}>
            Practicar otra vez
          </Button>
        </section>
      ) : pilotModel && pilotConsonants.includes(letter) ? (
        <ConsonantPilotPractice key={letter} letter={letter} model={pilotModel} onContinue={next} />
      ) : (
        <CameraPracticeLoader
          key={letter}
          letter={letter}
          variant="workspace"
          onContinue={next}
          trackAlphabetProgress
          referenceDetails={
            <>
              {resource.url && <p>{description}</p>}
              {resource.url && resource.credit && (
                <details className="practice-source">
                  <summary>Fuentes y créditos</summary>
                  <p>{resource.credit}</p>
                  {resource.linguisticReview === 'PENDING_LSV_REVIEW' && (
                    <p>Revisión lingüística LSV pendiente.</p>
                  )}
                </details>
              )}
            </>
          }
        />
      )}
      <PracticeDemonstration
        key={`demo-${letter}`}
        letter={letter}
        vowel={Boolean(guide)}
        lessonId={lesson?.id}
      />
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
