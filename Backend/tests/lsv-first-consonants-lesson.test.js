import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  firstConsonantLessonId,
  firstConsonants,
  firstConsonantSteps,
  isFirstConsonantsLesson,
} from '../../Frontend/src/features/student/curriculum/first-consonants.js';

const lesson = (letters = firstConsonants) => ({
  id: firstConsonantLessonId,
  content: { letterCards: letters.map((letter) => ({ letter })) },
  exercises: [
    { id: 'q-01', availability: 'READY' },
    { id: 'q-02', availability: 'DRAFT' },
  ],
});

test('la nueva experiencia se aplica solo a las primeras cinco consonantes', () => {
  assert.equal(isFirstConsonantsLesson(lesson()), true);
  assert.equal(isFirstConsonantsLesson(lesson(['A', 'E', 'I', 'O', 'U'])), false);
  assert.equal(isFirstConsonantsLesson({ ...lesson(), id: 'not-first-consonants' }), false);
});

test('el recorrido utiliza imágenes, comparación y las preguntas READY existentes', () => {
  const steps = firstConsonantSteps(lesson());
  assert.deepEqual(
    steps.map(({ id }) => id),
    ['intro', 'observe', 'explore', 'compare', 'q-01'],
  );
  assert.deepEqual(
    steps.map(({ phase }) => phase),
    ['intro', 'explain', 'demo', 'practice', 'assess'],
  );
  assert.equal(
    steps.some(({ type }) => type === 'resources' || type === 'vowel-microclass'),
    false,
  );
  assert.equal(steps.find(({ id }) => id === 'q-01').questionId, 'q-01');
});
