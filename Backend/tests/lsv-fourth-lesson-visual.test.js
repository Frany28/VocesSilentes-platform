import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  fourthLessonId,
  fourthLessonLetters,
  isFourthAlphabetLesson,
} from '../../Frontend/src/features/student/curriculum/fourth-lesson.js';
import { firstConsonantSteps } from '../../Frontend/src/features/student/curriculum/first-consonants.js';

const lesson = {
  id: fourthLessonId,
  content: { letterCards: fourthLessonLetters.map((letter) => ({ letter })) },
  exercises: [
    { id: 'fourth-ready', availability: 'READY' },
    { id: 'fourth-draft', availability: 'DRAFT' },
  ],
};

test('la lección cuatro se reconoce por su ID y por H J K L M', () => {
  assert.equal(isFourthAlphabetLesson(lesson), true);
  assert.equal(isFourthAlphabetLesson({ ...lesson, id: 'other' }), false);
  assert.equal(isFourthAlphabetLesson({ ...lesson, content: { letterCards: [] } }), false);
});

test('lección cuatro conserva preguntas reales y no introduce video obligatorio', () => {
  const steps = firstConsonantSteps(lesson);
  assert.deepEqual(
    steps.map((item) => item.id),
    ['intro', 'observe', 'explore', 'compare', 'fourth-ready'],
  );
  assert.equal(
    steps.some((item) => item.type === 'resources'),
    false,
  );
  assert.equal(steps.at(-1).questionId, 'fourth-ready');
});
