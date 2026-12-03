import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  fifthLessonId,
  fifthLessonLetters,
  isFifthAlphabetLesson,
} from '../../Frontend/src/features/student/curriculum/fifth-lesson.js';
import { firstConsonantSteps } from '../../Frontend/src/features/student/curriculum/first-consonants.js';

const lesson = {
  id: fifthLessonId,
  content: { letterCards: fifthLessonLetters.map((letter) => ({ letter })) },
  exercises: [
    { id: 'fifth-ready', availability: 'READY' },
    { id: 'fifth-draft', availability: 'DRAFT' },
  ],
};

test('la lección cinco exige su propio ID y letras N Ñ P Q R', () => {
  assert.equal(isFifthAlphabetLesson(lesson), true);
  assert.equal(isFifthAlphabetLesson({ ...lesson, id: 'another-id' }), false);
  assert.equal(
    isFifthAlphabetLesson({
      ...lesson,
      content: { letterCards: [{ letter: 'N' }] },
    }),
    false,
  );
});

test('la lección cinco conserva sus ejercicios READY sin microclase inexistente', () => {
  const steps = firstConsonantSteps(lesson);
  assert.deepEqual(
    steps.map((step) => step.id),
    ['intro', 'observe', 'explore', 'compare', 'fifth-ready'],
  );
  assert.equal(
    steps.some((step) => step.type === 'resources'),
    false,
  );
  assert.equal(steps.at(-1).questionId, 'fifth-ready');
});
