import { useContext, useState } from 'react';
import { RecognitionModelContext } from '../recognition/model-context.js';
import { StudentContext } from '../data/student-context.js';
import { Link } from 'react-router';
import { CameraPracticeLoader } from '../recognition/CameraPracticeLoader.jsx';
import { ConsonantPilotPractice, pilotConsonants } from '../recognition/ConsonantPilotPractice.jsx';
import { ConsonantPilotSetup } from '../recognition/ConsonantPilotSetup.jsx';
import { Button } from '../../../components/ui/Button.jsx';
import { LSV_LETTERS } from '../../../../../shared/lsv/labels.js';
import { letterResource } from '../resources/letter-resources.js';
import { practiceModel, recognitionSupports } from '../recognition/recognition-support.js';
import { vowelGuides } from '../curriculum/vowel-lesson.js';
import { studentLessonCopy } from '../lesson/student-lesson-copy.js';
import { PracticeLetterPicker } from './PracticeLetterPicker.jsx';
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
  const [letter, setLetter] = useState(LSV_LETTERS[0]);
  const [completed, setCompleted] = useState([]);
  const [finished, setFinished] = useState(false);
  const [pilotModel, setPilotModel] = useState(null);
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
  const canRecognize = (value) =>
    (Boolean(pilotModel) && pilotConsonants.includes(value)) ||
    recognitionSupports(value, practiceModel(model, demo));
  const selectLetter = (value) => {
    setLetter(value);
    setFinished(false);
  };
  const next = () => {
    setCompleted((current) => [...new Set([...current, letter])]);
    const following = LSV_LETTERS[LSV_LETTERS.indexOf(letter) + 1];
    if (following) setLetter(following);
    else setFinished(true);
  };
  return (
    <section className="sign-practice education-card" aria-label="Área de práctica de señas">
      <PracticeLetterPicker
        letters={LSV_LETTERS}
        selected={letter}
        hand={referenceHand}
        canRecognize={canRecognize}
        onSelect={selectLetter}
      />
      <p className="text-muted" role="status">
        Letra {letter} ·{' '}
        {canRecognize(letter) ? 'Reconocimiento con cámara disponible' : 'Práctica por observación'}{' '}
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
        <ConsonantPilotPractice
          key={letter}
          letter={letter}
          model={pilotModel}
          onContinue={next}
        />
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
