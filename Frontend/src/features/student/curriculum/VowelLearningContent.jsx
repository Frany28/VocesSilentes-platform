import { useEffect, useState } from 'react';
import { ManualReference } from '../recognition/ManualReference.jsx';
import { LazyVowelMicroclass } from '../microclass/LazyVowelMicroclass.jsx';
import { vowelGuides, vowelLetters } from './vowel-lesson.js';
import { VowelDemonstration } from './VowelDemonstration.jsx';
import { LessonIntroduction } from './LessonExperience.jsx';

/**
 * @param {{objectives: string[]}} props Objetivos publicados de la lección.
 * @returns {import('react').ReactElement} Bienvenida y vista previa del recorrido.
 */
export function VowelIntroduction({ objectives }) {
  return (
    <LessonIntroduction
      id="vowel-welcome-title"
      eyebrow="TU RECORRIDO GUIADO"
      title="Aprendamos las cinco vocales"
      description="Observa, compara, recuerda y practica A, E, I, O y U en el alfabeto manual de la Lengua de Señas Venezolana."
      objectives={objectives}
      route={['Microclase', 'Identifica', 'Diferencia', 'Cámara guiada', 'Repaso adaptativo']}
      variant="vowel"
      lead={
        <div className="vowel-letter-row" aria-label="Vocales de esta lección">
          {vowelLetters.map((letter) => (
            <span key={letter}>{letter}</span>
          ))}
        </div>
      }
      footer={
        <p className="text-muted">
          El alfabeto manual permite representar letras y ayuda a deletrear determinados nombres y
          términos. Es una herramienta dentro de la LSV: no sustituye su vocabulario ni su
          gramática.
        </p>
      }
    />
  );
}

/**
 * @param {{onViewed?: Function}} props Registro de referencias opcionales consultadas.
 * @returns {import('react').ReactElement} Microclase recuperada dentro del recorrido unificado.
 */
export function VowelMicroclassStep({ onViewed }) {
  return (
    <div className="vowel-microclass-step">
      <LazyVowelMicroclass />
      <VowelReferenceLibrary onViewed={onViewed} />
    </div>
  );
}

function VowelReferenceMaterial({ guide, headingLevel = 'h3' }) {
  const Heading = headingLevel;
  const other = vowelGuides.find((item) => item.letter === guide.compareWith);
  return (
    <>
      <div className="vowel-study-material">
        <div className="vowel-study-grid">
          <div className="vowel-study-reference">
            <ManualReference letter={guide.letter} educational />
          </div>
          <div className="vowel-study-copy">
            <p className="journey-reading">{guide.description}</p>
            <section>
              <Heading>En qué fijarte</Heading>
              <p>{guide.focus}</p>
            </section>
            <section className="vowel-compare-copy">
              <Heading>Compárala con {guide.compareWith}</Heading>
              <p>{guide.comparison}</p>
            </section>
          </div>
        </div>
        {other && (
          <div
            className="vowel-mini-compare"
            aria-label={`Comparación entre ${guide.letter} y ${other.letter}`}
          >
            {[guide, other].map((item) => (
              <div key={item.letter}>
                <span>Vocal {item.letter}</span>
                <ManualReference letter={item.letter} compact educational />
              </div>
            ))}
          </div>
        )}
      </div>
      <VowelDemonstration letter={guide.letter} />
    </>
  );
}

/**
 * Conserva las cinco fichas como consulta opcional dentro de cualquier etapa del recorrido. El
 * contenido pesado y la demostración animada sólo se montan cuando la persona abre la referencia.
 * @param {{initialLetter?: string, onViewed?: Function}} props Vocal inicial y registro formativo.
 * @returns {import('react').ReactElement} Biblioteca desplegable operable con teclado.
 */
export function VowelReferenceLibrary({ initialLetter = 'A', onViewed }) {
  const validInitial = vowelLetters.includes(initialLetter) ? initialLetter : 'A';
  const [letter, setLetter] = useState(validInitial);
  const [open, setOpen] = useState(false);
  const guide = vowelGuides.find((item) => item.letter === letter);
  useEffect(() => {
    if (open) onViewed?.(letter);
  }, [letter, onViewed, open]);
  return (
    <details
      className="vowel-reference-library"
      onToggle={(event) => setOpen(event.currentTarget.open)}
    >
      <summary>Consultar fichas y explicaciones de las vocales</summary>
      {open && (
        <div className="vowel-reference-library-content">
          <header>
            <p className="journey-eyebrow text-action">REFERENCIA OPCIONAL</p>
            <h3 id={`vowel-reference-${letter}`}>Conoce la vocal {letter}</h3>
            <p>
              Consulta la imagen, los rasgos, la comparación y la explicación animada cuando la
              necesites. Esta referencia no añade un paso obligatorio.
            </p>
          </header>
          <div className="vowel-reference-tabs" role="group" aria-label="Elegir ficha de vocal">
            {vowelLetters.map((item) => (
              <button
                key={item}
                type="button"
                aria-pressed={item === letter}
                onClick={() => setLetter(item)}
              >
                {item}
              </button>
            ))}
          </div>
          <article aria-labelledby={`vowel-reference-${letter}`}>
            <VowelReferenceMaterial guide={guide} headingLevel="h4" />
          </article>
        </div>
      )}
    </details>
  );
}

/**
 * Presenta una vocal con referencia, rasgos, comparación y capítulo audiovisual reutilizado.
 * @param {{guide: object, onViewed: Function}} props Contenido verificado contra los recursos existentes.
 * @returns {import('react').ReactElement} Segmento educativo completo de una vocal.
 */
export function VowelStudy({ guide, onViewed }) {
  const position = vowelLetters.indexOf(guide.letter) + 1;
  useEffect(() => onViewed(guide.letter), [guide.letter, onViewed]);
  return (
    <article className="education-card vowel-study" aria-labelledby={`vowel-study-${guide.letter}`}>
      <header className="vowel-study-heading">
        <div>
          <p className="journey-eyebrow text-action">VOCAL {position} DE 5</p>
          <h2 id={`vowel-study-${guide.letter}`}>Conoce la vocal {guide.letter}</h2>
        </div>
        <div className="vowel-study-track" aria-label={`Vocal ${position} de 5`}>
          {vowelLetters.map((letter, index) => (
            <span
              key={letter}
              data-state={
                index < position - 1 ? 'done' : index === position - 1 ? 'now' : undefined
              }
            >
              {letter}
            </span>
          ))}
        </div>
      </header>
      <VowelReferenceMaterial guide={guide} />
    </article>
  );
}
