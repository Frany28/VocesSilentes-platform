// ID estable de m1-l03, definido por el catálogo académico en lesson-videos.js.
export const firstConsonantLessonId = '052df1fa-f3c5-5a21-a400-ddc72a77658b';
export const firstConsonants = Object.freeze(['B', 'C', 'D', 'F', 'G']);

/**
 * Identifica únicamente la lección de cinco consonantes publicada en el catálogo.
 * @param {object} lesson Lección de la API.
 * @returns {boolean} Coincidencia del identificador y contenido esperado.
 */
export function isFirstConsonantsLesson(lesson) {
  return (
    lesson?.id === firstConsonantLessonId &&
    firstConsonants.join('') ===
      (lesson.content?.letterCards ?? []).map((card) => card.letter).join('')
  );
}

/**
 * Reorganiza exclusivamente material autorizado de la lección y ejercicios READY.
 * Conserva los ID de evaluación del backend sin inventar preguntas calificables.
 * @param {object} lesson Contenido académico recibido de la API.
 * @returns {object[]} Etapas pedagógicas estables.
 */
export function firstConsonantSteps(lesson) {
  const stages = [
    { id: 'intro', type: 'consonant-intro', phase: 'intro' },
    { id: 'observe', type: 'consonant-observe', phase: 'explain' },
    { id: 'explore', type: 'consonant-explore', phase: 'demo' },
    { id: 'compare', type: 'consonant-compare', phase: 'practice' },
    ...lesson.exercises
      .filter((item) => item.availability === 'READY')
      .map((question) => ({
        id: question.id,
        type: 'question',
        phase: 'assess',
        questionId: question.id,
      })),
  ];
  return stages;
}
