import { expect, test } from 'vitest';
import alphabet from '../../../Backend/content/alphabet/module-01.json';
import { readingChunks } from '../features/student/curriculum/lesson-steps.js';
import { studentLessonCopy } from '../features/student/lesson/student-lesson-copy.js';

test('las consignas publicadas del abecedario remiten a recursos internos y conservan los avisos', () => {
  const copy = alphabet.lessons.flatMap((lesson) => [
    ...lesson.objectives,
    lesson.practiceInstructions,
    ...lesson.sections.flatMap((section) => readingChunks(section.body)),
  ]);
  const rendered = copy.map(studentLessonCopy).join('\n');
  expect(rendered).not.toMatch(
    /páginas? .*del manual|ilustraciones del manual|consulta el video validado/i,
  );
  expect(rendered).toContain('localiza sus fichas en las lecciones de este módulo');
  expect(rendered).toContain('La demostración del movimiento de J está pendiente de revisión LSV');
  expect(rendered).toContain('La ficha de Ñ muestra una flecha de movimiento');
  expect(rendered).toContain('La ilustración de Z incluye una flecha de movimiento');
  expect(alphabet.letterCards.map(({ studyHint }) => studentLessonCopy(studyHint))).not.toContain(
    'Observa la ilustración y compárala con el video validado. Repite con calma.',
  );
});

test('las preguntas y explicaciones se leen dentro del módulo y la atribución queda intacta', () => {
  const { prompt, explanationCorrect } = alphabet.exercises.find(({ id }) => id === 'q-m1-l07-r03');
  expect(studentLessonCopy(prompt)).toContain('fichas del módulo');
  expect(studentLessonCopy(explanationCorrect)).toBe(
    'Las fichas de J, Ñ y Z muestran flechas de movimiento. Sus demostraciones siguen pendientes de revisión LSV.',
  );
  expect(studentLessonCopy(alphabet.source.copyrightNotice)).toBe(alphabet.source.copyrightNotice);
  expect(studentLessonCopy(alphabet.source.title)).toBe(alphabet.source.title);
});
