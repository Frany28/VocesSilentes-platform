import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  cameraPracticeLetters,
  nextCameraLetter,
} from '../../Frontend/src/features/student/practice/camera-practice-letters.js';
import { pilotConsonants } from '../../Frontend/src/features/student/recognition/pilot-consonant-letters.js';

test('sin modelo de consonantes solo se muestran las cinco vocales para cámara', () => {
  assert.deepEqual(cameraPracticeLetters(), ['A', 'E', 'I', 'O', 'U']);
});

test('al cargar el piloto se muestran vocales y 19 consonantes estáticas; no J, Ñ ni Z', () => {
  const letters = cameraPracticeLetters({ pilotModel: { loaded: true } });
  assert.equal(letters.length, 24);
  assert.deepEqual(
    letters.filter((letter) => pilotConsonants.includes(letter)),
    pilotConsonants,
  );
  assert.equal(letters.includes('J'), false);
  assert.equal(letters.includes('Ñ'), false);
  assert.equal(letters.includes('Z'), false);
});

test('Continuar práctica nunca pasa por letras no detectables', () => {
  const vowels = cameraPracticeLetters();
  assert.equal(nextCameraLetter(vowels, 'A'), 'E');
  assert.equal(nextCameraLetter(vowels, 'E'), 'I');
  assert.equal(nextCameraLetter(vowels, 'U'), null);
  assert.equal(nextCameraLetter(vowels, 'B'), null);
  const letters = cameraPracticeLetters({ pilotModel: {} });
  assert.equal(nextCameraLetter(letters, 'I'), 'K');
  assert.equal(nextCameraLetter(letters, 'M'), 'N');
  assert.equal(nextCameraLetter(letters, 'Y'), null);
});
