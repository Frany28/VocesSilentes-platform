import { useEffect } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router';
import { Alert } from '../../../components/ui/Alert.jsx';
import { useStudent } from '../data/use-student.js';
import { StudentPageHeader } from '../components/StudentPageHeader.jsx';
import { DataFeedback } from '../components/DataFeedback.jsx';
import { LessonReading } from './LessonReading.jsx';
import { LessonNavigation } from './LessonNavigation.jsx';
import { LessonTrail } from './LessonTrail.jsx';
import './lesson.css';
import { CurriculumLesson } from '../curriculum/CurriculumLesson.jsx';
import { VowelCurriculumLesson } from '../curriculum/VowelCurriculumLesson.jsx';
import { isVowelLesson } from '../curriculum/vowel-lesson.js';
import { IntroductionCurriculumLesson } from '../curriculum/IntroductionCurriculumLesson.jsx';
import { isIntroductionLesson } from '../curriculum/introduction-lesson.js';
import { FirstConsonantCurriculumLesson } from '../curriculum/FirstConsonantCurriculumLesson.jsx';
import { isFirstConsonantsLesson } from '../curriculum/first-consonants.js';
import { fourthLessonLetters, isFourthAlphabetLesson } from '../curriculum/fourth-lesson.js';
import { fifthLessonLetters, isFifthAlphabetLesson } from '../curriculum/fifth-lesson.js';

/**
 * Lee una lección del catálogo autorizado por IDs; abrirla no modifica el progreso.
 * @returns {import('react').ReactElement} Lectura, navegación o estado de consulta accesible.
 */
export function StudentLesson() {
  const { moduleId, lessonId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const initialStep = ['intro', 'resources'].includes(location.state?.reviewStep)
    ? location.state.reviewStep
    : undefined;
  const { status, snapshot, retry } = useStudent();
  const module = snapshot?.modules.find((item) => item.id === moduleId);
  const lesson = module?.lessons.find((item) => item.id === lessonId);
  const position = module?.lessons.findIndex((item) => item.id === lessonId) ?? -1;
  const next = module?.lessons[position + 1];
  useEffect(() => {
    document.getElementById('student-content')?.focus();
  }, [lessonId, status]);
  const available = snapshot?.source === 'api' && module?.access === 'available' && lesson;
  useEffect(() => {
    if (available && lesson.content && initialStep)
      navigate(location.pathname, {
        replace: true,
        state: { ...location.state, reviewStep: undefined },
      });
  }, [available, lesson, initialStep, location.pathname, location.state, navigate]);
  const continueLearning = () =>
    navigate(next ? `/student/modules/${moduleId}/lessons/${next.id}` : '/student/modules');
  if (available && lesson.content && isVowelLesson(lesson))
    return (
      <VowelCurriculumLesson
        key={lesson.id}
        lesson={lesson}
        module={module}
        onContinue={continueLearning}
        nextTitle={next?.title}
        initialStep={initialStep}
      />
    );
  if (available && lesson.content && isIntroductionLesson(lesson))
    return (
      <IntroductionCurriculumLesson
        key={lesson.id}
        lesson={lesson}
        module={module}
        onContinue={continueLearning}
        nextTitle={next?.title}
        initialStep={initialStep}
      />
    );
  if (available && lesson.content && isFirstConsonantsLesson(lesson))
    return (
      <FirstConsonantCurriculumLesson
        key={lesson.id}
        lesson={lesson}
        module={module}
        onContinue={continueLearning}
        nextTitle={next?.title}
        initialStep={initialStep}
      />
    );
  if (available && lesson.content && isFourthAlphabetLesson(lesson))
    return (
      <FirstConsonantCurriculumLesson
        key={lesson.id}
        lesson={lesson}
        module={module}
        onContinue={continueLearning}
        nextTitle={next?.title}
        initialStep={initialStep}
        letters={fourthLessonLetters}
      />
    );
  if (available && lesson.content && isFifthAlphabetLesson(lesson))
    return (
      <FirstConsonantCurriculumLesson
        key={lesson.id}
        lesson={lesson}
        module={module}
        onContinue={continueLearning}
        nextTitle={next?.title}
        initialStep={initialStep}
        letters={fifthLessonLetters}
      />
    );
  if (available && lesson.content)
    return (
      <CurriculumLesson
        key={lesson.id}
        lesson={lesson}
        module={module}
        onContinue={continueLearning}
        nextTitle={next?.title}
        initialStep={initialStep}
      />
    );
  return (
    <div className="education-page flex w-full flex-col gap-6">
      <StudentPageHeader
        title={available ? lesson.title : 'Lección'}
        description={available ? module.title : 'Tu espacio de lectura educativa.'}
        preview={available && module.preview}
      />
      <LessonTrail
        step={available ? position + 1 : 0}
        total={available ? module.lessons.length : 0}
        segmented={false}
      />
      {status !== 'ready' ? (
        <DataFeedback kind={status} onRetry={retry} />
      ) : !available ? (
        <Alert tone="warning" title="Lección no disponible">
          No encontramos esta lección publicada en el módulo indicado. Vuelve al catálogo para
          elegir otra.
        </Alert>
      ) : (
        <>
          <LessonReading
            lesson={lesson}
            continueLabel="Continuar aprendiendo"
            onContinue={continueLearning}
          />
          <LessonNavigation module={module} lessonId={lessonId} />
        </>
      )}
    </div>
  );
}
