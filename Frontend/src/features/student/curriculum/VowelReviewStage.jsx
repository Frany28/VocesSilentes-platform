import { useMemo, useState } from 'react';
import { Button } from '../../../components/ui/Button.jsx';
import { VowelActivity } from './VowelActivity.jsx';
import { VowelCameraJourney } from './VowelCameraJourney.jsx';
import { VowelMixedReview } from './VowelMixedReview.jsx';
import { VowelReferenceLibrary } from './VowelLearningContent.jsx';
import {
  guidedVowelActivities,
  vowelActivities,
  vowelGuides,
  vowelLetters,
} from './vowel-lesson.js';

function needsReview(progress, letter) {
  return guidedVowelActivities.some(
    (activity) => (progress.activities[activity.id]?.answers?.[letter]?.attempts ?? 0) > 1,
  );
}

/**
 * Cierra el aprendizaje guiado sin imponer otra serie. Señala únicamente las vocales que costaron
 * más de un intento y conserva las prácticas completas detrás de acciones voluntarias y explícitas.
 * @param {{formative: object}} props Estado formativo y acciones de registro existentes.
 * @returns {import('react').ReactElement} Repaso adaptativo y puerta a práctica libre.
 */
export function VowelReviewStage({ formative }) {
  const [practice, setPractice] = useState(null);
  const weakLetters = useMemo(
    () => vowelLetters.filter((letter) => needsReview(formative.progress, letter)),
    [formative.progress],
  );
  const recall = vowelActivities.find((activity) => activity.id === 'recall');

  if (practice === 'recall')
    return (
      <div className="vowel-free-practice">
        <Button variant="secondary" icon={null} onClick={() => setPractice(null)}>
          Volver al repaso
        </Button>
        <VowelActivity
          activity={recall}
          saved={formative.progress.activities.recall}
          onAnswer={formative.recordAnswer}
          onReset={formative.resetActivity}
          onReferenceViewed={formative.markViewed}
        />
      </div>
    );

  if (practice === 'memory')
    return (
      <div className="vowel-free-practice">
        <Button variant="secondary" icon={null} onClick={() => setPractice(null)}>
          Volver al repaso
        </Button>
        <VowelCameraJourney
          mode="memory"
          saved={formative.progress.camera.memory}
          onVisit={formative.visitCamera}
          onAttempt={formative.recordCamera}
          onReferenceViewed={formative.markViewed}
        />
      </div>
    );

  if (practice === 'mixed')
    return (
      <div className="vowel-free-practice">
        <Button variant="secondary" icon={null} onClick={() => setPractice(null)}>
          Volver al repaso
        </Button>
        <VowelMixedReview
          progress={formative.progress}
          onAnswer={formative.recordAnswer}
          onComplete={formative.completeMixed}
          onAttempt={formative.recordCamera}
        />
      </div>
    );

  return (
    <section className="education-card vowel-review" aria-labelledby="vowel-review-title">
      <header className="vowel-section-heading">
        <p className="journey-eyebrow text-action">REPASO GUIADO</p>
        <h2 id="vowel-review-title">Repasa sólo lo que lo necesita</h2>
        <p>
          Las actividades ya superadas no se repiten. Aquí aparecen únicamente las vocales que
          necesitaron más de un intento; la práctica adicional queda a tu elección.
        </p>
      </header>

      {weakLetters.length ? (
        <ul className="vowel-targeted-review" aria-label="Vocales sugeridas para repasar">
          {weakLetters.map((letter) => {
            const guide = vowelGuides.find((item) => item.letter === letter);
            return (
              <li key={letter}>
                <b>{letter}</b>
                <span>{guide.focus}</span>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="vowel-review-clear" role="status">
          Superaste identificación y diferenciación sin repeticiones pendientes. Puedes continuar al
          resumen o elegir una práctica libre.
        </p>
      )}

      <VowelReferenceLibrary
        initialLetter={weakLetters[0] ?? 'A'}
        onViewed={formative.markViewed}
      />

      <section className="vowel-free-practice-options" aria-labelledby="free-practice-title">
        <div>
          <p className="journey-eyebrow text-action">PRÁCTICA LIBRE</p>
          <h3 id="free-practice-title">Elige si quieres seguir practicando</h3>
          <p>Ninguna de estas opciones cambia tu calificación ni bloquea el resumen.</p>
        </div>
        <div className="vowel-free-practice-actions">
          <Button variant="secondary" icon={null} onClick={() => setPractice('recall')}>
            Recordar rasgos sin pistas
          </Button>
          <Button variant="secondary" icon={null} onClick={() => setPractice('memory')}>
            Desafío de cámara de memoria
          </Button>
          <Button variant="secondary" icon={null} onClick={() => setPractice('mixed')}>
            Repaso combinado completo
          </Button>
        </div>
      </section>
    </section>
  );
}
