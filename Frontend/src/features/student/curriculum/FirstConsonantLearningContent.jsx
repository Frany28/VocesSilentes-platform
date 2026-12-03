import { useState } from 'react';
import { Button } from '../../../components/ui/Button.jsx';
import { ManualReference } from '../recognition/ManualReference.jsx';
import { LessonIllustration } from './LessonIllustration.jsx';
import { LessonActivity, LessonContent, LessonIntroduction } from './LessonExperience.jsx';
import { firstConsonants } from './first-consonants.js';
import { studentLessonCopy } from '../lesson/student-lesson-copy.js';

const movingConsonants = ['J', 'Ñ'];

/**
 * Bienvenida del mismo sistema visual de introducción y vocales.
 * @param {{lesson: object}} props Lección y objetivos académicos.
 * @returns {import('react').ReactElement} Objetivos y mapa de aprendizaje.
 */
export function FirstConsonantWelcome({ lesson, letters = firstConsonants }) {
  return (
    <LessonIntroduction
      id="consonant-welcome-title"
      eyebrow="TU RECORRIDO GUIADO"
      title={
        letters[0] === 'B' ? 'Conozcamos las primeras consonantes' : 'Sigamos con las consonantes'
      }
      description={`Aprende a observar y distinguir ${letters.join(', ')} con las imágenes del alfabeto manual de la Lengua de Señas Venezolana.`}
      objectives={lesson.content.objectives}
      route={['Descubre', 'Explora imágenes', 'Compara', 'Comprueba', 'Repasa']}
      media={<LessonIllustration lessonId={lesson.id} />}
      lead={
        <div className="consonant-letter-row" aria-label="Cinco consonantes de esta lección">
          {letters.map((letter) => (
            <span key={letter}>{letter}</span>
          ))}
        </div>
      }
      footer={
        <p className="text-muted">
          Utilizaremos las ilustraciones disponibles. No necesitas un video para explorar y comparar
          las fichas; la ejecución exacta continúa pendiente de revisión LSV.
        </p>
      }
    />
  );
}

/**
 * Explicación breve a partir del contenido de la lección, con sus propias imágenes.
 * @param {{lesson: object}} props Contenido académico.
 * @returns {import('react').ReactElement} Etapa de observación.
 */
export function FirstConsonantObserve({ lesson, letters = firstConsonants }) {
  const sections = lesson.content.sections;
  return (
    <LessonContent
      id="consonant-observe-title"
      eyebrow="ETAPA 2 · DESCUBRE"
      title={sections[0]?.heading ?? 'Cinco consonantes nuevas'}
      body={`Conoce ${letters.join(', ')} mediante sus fichas visuales. Estudia una letra cada vez y observa sus diferencias antes de responder.`}
      visual={
        <div className="consonant-observe-preview" aria-label="Ejemplo de referencia visual">
          <ManualReference letter={letters[0]} compact educational />
          <span className="consonant-observe-cue">{letters[0]} · Primera consonante</span>
        </div>
      }
    >
      <div className="consonant-observe-advice">
        <h3>En qué fijarte</h3>
        <p>{studentLessonCopy(sections[1]?.body)}</p>
        <p className="text-muted">
          Observa la orientación de la mano y la posición de los dedos. Las imágenes son referencias
          de estudio, no una evaluación de ejecución manual.
        </p>
      </div>
    </LessonContent>
  );
}

/**
 * Biblioteca interactiva con las cinco imágenes autorizadas y ninguna dependencia de video.
 * @param {{lesson: object}} props Tarjetas publicadas por la API.
 * @returns {import('react').ReactElement} Selector accesible con imagen ampliada.
 */
export function FirstConsonantExplore({ lesson, letters = firstConsonants }) {
  const [selected, setSelected] = useState(letters[0]);
  const [explored, setExplored] = useState([letters[0]]);
  const choose = (letter) => {
    setSelected(letter);
    setExplored((current) => [...new Set([...current, letter])]);
  };
  return (
    <LessonActivity
      id="consonant-explore-title"
      eyebrow="ETAPA 3 · OBSERVA LAS SEÑAS"
      title="Explora las cinco consonantes"
      description="Selecciona una letra para ampliar su ficha. Recorre todas las imágenes y observa qué cambia en la mano."
    >
      <div className="consonant-reference-tabs" role="group" aria-label="Elegir consonante">
        {letters.map((letter) => (
          <button
            key={letter}
            type="button"
            aria-pressed={selected === letter}
            onClick={() => choose(letter)}
          >
            <span aria-hidden="true">{letter}</span>
            <small>{explored.includes(letter) ? 'Explorada' : 'Observar'}</small>
          </button>
        ))}
      </div>
      <div className="consonant-explore-detail" aria-live="polite">
        <div className="consonant-reference-image">
          <ManualReference letter={selected} educational />
        </div>
        <div className="consonant-reference-copy">
          <p className="journey-eyebrow text-action">
            LETRA {letters.indexOf(selected) + 1} DE {letters.length}
          </p>
          <h3>Conoce la consonante {selected}</h3>
          <p>
            Observa con calma la forma de la mano en la imagen. Presta atención a los dedos y a la
            orientación antes de pasar a la siguiente letra.
          </p>
          <div className="consonant-study-tip">
            <h4>Tu reto de observación</h4>
            <p>Recuerda esta imagen, mira otra letra y regresa para encontrar las diferencias.</p>
          </div>
          <p className="text-muted" role="status">
            Has explorado {explored.length} de {letters.length} consonantes.
          </p>
          <Button
            variant="secondary"
            icon={null}
            onClick={() => choose(letters[(letters.indexOf(selected) + 1) % letters.length])}
          >
            Siguiente consonante
          </Button>
        </div>
      </div>
      {letters
        .filter((letter) => movingConsonants.includes(letter))
        .map((letter) => (
          <p className="consonant-motion-note" role="note" key={letter}>
            La ilustración de {letter} incluye una flecha de movimiento. La imagen fija ayuda a
            reconocer la referencia visual, pero no muestra toda la trayectoria. Su ejecución
            requiere una demostración LSV revisada.
          </p>
        ))}
      <p className="text-muted">{studentLessonCopy(lesson.content.sections[2]?.body)}</p>
    </LessonActivity>
  );
}

/**
 * Actividad de observación y comparación sin simular una evaluación lingüística.
 * @param {{lesson: object}} props Fuente de las referencias.
 * @returns {import('react').ReactElement} Comparador de imágenes manejable por teclado.
 */
export function FirstConsonantCompare({ lesson, letters = firstConsonants }) {
  const [left, setLeft] = useState(letters[0]);
  const [right, setRight] = useState(letters[1]);
  const [shown, setShown] = useState(false);
  return (
    <LessonActivity
      id="consonant-compare-title"
      eyebrow="ETAPA 4 · PRACTICA"
      title="Encuentra las diferencias"
      description="Elige dos consonantes y compara sus imágenes. Después intenta recordarlas sin mirar."
    >
      <div className="consonant-compare-controls">
        {[
          { key: 'first', title: 'Primera consonante', value: left, change: setLeft },
          { key: 'second', title: 'Segunda consonante', value: right, change: setRight },
        ].map((control) => (
          <label key={control.key}>
            {control.title}
            <select
              value={control.value}
              onChange={(event) => {
                control.change(event.target.value);
                setShown(false);
              }}
            >
              {letters.map((letter) => (
                <option key={letter} value={letter}>
                  {letter}
                </option>
              ))}
            </select>
          </label>
        ))}
      </div>
      <div className="consonant-compare-grid">
        {[left, right].map((letter, index) => (
          <article key={index} className="consonant-compare-card">
            <h3>Consonante {letter}</h3>
            <ManualReference letter={letter} compact educational />
            {movingConsonants.includes(letter) && (
              <p className="text-muted">
                La imagen de {letter} no explica por sí sola toda la trayectoria.
              </p>
            )}
          </article>
        ))}
      </div>
      <div className="consonant-compare-prompt">
        <h3>¿Qué observaste?</h3>
        <p>
          {left === right
            ? 'Elegiste la misma consonante en ambas tarjetas. Cambia una para descubrir diferencias.'
            : 'Compara la forma de los dedos y la orientación. Después identifica cada imagen sin depender solo del nombre.'}
        </p>
        <Button variant="secondary" icon={null} onClick={() => setShown((open) => !open)}>
          {shown ? 'Ocultar consejo' : 'Ver consejo para comparar'}
        </Button>
        {shown && (
          <p role="status" className="consonant-compare-answer">
            No necesitas adivinar: observa una imagen, pasa a la otra y vuelve a la primera. Si la
            diferencia no está clara, amplía la ficha en la etapa anterior.
          </p>
        )}
      </div>
      {letters.some((letter) => movingConsonants.includes(letter)) && (
        <p className="consonant-motion-note" role="note">
          En esta etapa comparamos imágenes. No se evalúa la trayectoria de las letras con
          movimiento mientras no exista una demostración LSV revisada.
        </p>
      )}
      <p className="text-muted">
        {letters.some((letter) => movingConsonants.includes(letter))
          ? `Repasa ${letters.join(', ')} con las imágenes. Para ${letters
              .filter((letter) => movingConsonants.includes(letter))
              .join(' y ')}, estudia solo la referencia visual; el movimiento completo
              requiere una demostración revisada y no se evalúa aquí.`
          : studentLessonCopy(lesson.content.practiceInstructions)}
      </p>
    </LessonActivity>
  );
}
