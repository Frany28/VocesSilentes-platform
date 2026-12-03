// ID estable m1-l05 del catálogo de Abecedario LSV.
export const fifthLessonId = 'be5a82e4-a14f-5b15-9394-2c742be26fde';
export const fifthLessonLetters = Object.freeze(['N', 'Ñ', 'P', 'Q', 'R']);

/**
 * Verifica la lección N, Ñ, P, Q y R, sin cambiar otras rutas.
 * @param {object} lesson Lección autorizada por la API.
 * @returns {boolean} Verdadero si coinciden ID y letras.
 */
export function isFifthAlphabetLesson(lesson) {
  return (
    lesson?.id === fifthLessonId &&
    (lesson.content?.letterCards ?? []).map((card) => card.letter).join('') ===
      fifthLessonLetters.join('')
  );
}
