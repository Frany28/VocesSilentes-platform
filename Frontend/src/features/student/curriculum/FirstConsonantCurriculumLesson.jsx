import { AssessmentSummary } from './AssessmentSummary.jsx';
import { CurriculumAssessment } from './CurriculumAssessment.jsx';
import { JourneyControls } from './JourneyControls.jsx';
import { JourneyHeader } from './JourneyHeader.jsx';
import {
  FirstConsonantCompare,
  FirstConsonantExplore,
  FirstConsonantObserve,
  FirstConsonantWelcome,
} from './FirstConsonantLearningContent.jsx';
import { firstConsonantSteps, firstConsonants } from './first-consonants.js';
import { useLessonJourney } from './use-lesson-journey.js';
import './curriculum.css';
import './first-consonants.css';

const phaseOrder = [
  { id: 'intro', label: 'Inicio' },
  { id: 'explain', label: 'Descubre' },
  { id: 'demo', label: 'Imágenes' },
  { id: 'practice', label: 'Compara' },
  { id: 'assess', label: 'Comprueba' },
  { id: 'review', label: 'Repaso' },
];

/**
 * Reutiliza el recorrido de introducción y vocales con fichas originales
 * de las primeras consonantes, sin requerir videos.
 * @param {{lesson: object, module: object, onContinue: Function,
 * nextTitle?: string, initialStep?: string}} props Navegación y lección de la API.
 * @returns {import('react').ReactElement} Lección visual con ejercicios reales y cierre.
 */
export function FirstConsonantCurriculumLesson({
  lesson,
  module,
  onContinue,
  nextTitle,
  initialStep,
  letters = firstConsonants,
}) {
  const steps = firstConsonantSteps(lesson);
  const mappedInitial = initialStep === 'resources' ? 'explore' : initialStep;
  const journey = useLessonJourney(lesson, module.id, steps, mappedInitial);
  const { step } = journey;
  const header = (
    <JourneyHeader lesson={lesson} module={module} journey={journey} phaseOrder={phaseOrder} />
  );
  if (!step)
    return (
      <div
        className="learning-journey education-page lesson-experience first-consonant-experience"
        data-position="summary"
      >
        {header}
        <AssessmentSummary
          questions={journey.questions}
          lesson={lesson}
          module={module}
          onContinue={onContinue}
          onReview={journey.restart}
          onBack={journey.back}
          nextTitle={nextTitle}
        />
      </div>
    );
  return (
    <div
      className="learning-journey education-page lesson-experience first-consonant-experience"
      data-position={step.id}
    >
      {header}
      {step.type === 'question' ? (
        <CurriculumAssessment
          key={step.id}
          question={journey.questions.find((item) => item.id === step.questionId)}
          onConfirmed={journey.confirm}
          onContinue={journey.next}
          onBack={journey.back}
        />
      ) : (
        <>
          <div className="journey-stage" data-step={step.type} key={step.id}>
            {step.type === 'consonant-intro' && (
              <FirstConsonantWelcome lesson={lesson} letters={letters} />
            )}
            {step.type === 'consonant-observe' && (
              <FirstConsonantObserve lesson={lesson} letters={letters} />
            )}
            {step.type === 'consonant-explore' && (
              <FirstConsonantExplore lesson={lesson} letters={letters} />
            )}
            {step.type === 'consonant-compare' && (
              <FirstConsonantCompare lesson={lesson} letters={letters} />
            )}
          </div>
          <JourneyControls
            onBack={journey.back}
            onContinue={journey.next}
            label={step.type === 'consonant-intro' ? 'Comenzar lección' : 'Continuar'}
          />
        </>
      )}
    </div>
  );
}
