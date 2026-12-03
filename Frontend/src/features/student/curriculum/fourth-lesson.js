// ID estable m1-l04 del catálogo del módulo Abecedario LSV.
export const fourthLessonId = 'cbcfdfc6-b975-59bd-9082-7ceff1846d83';
export const fourthLessonLetters = Object.freeze(['H', 'J', 'K', 'L', 'M']);

/**
 * Comprueba que la lección es el segundo grupo de consonantes publicado.
 * @param {object} lesson Lección del catálogo.
 * @returns {boolean} Si corresponde al módulo y a las cinco letras esperadas.
 */
export function isFourthAlphabetLesson(lesson) {
  return (
    lesson?.id === fourthLessonId &&
    (lesson.content?.letterCards ?? []).map((card) => card.letter).join('') ===
      fourthLessonLetters.join('')
  );
}
