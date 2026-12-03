import assert from 'node:assert/strict';
import { test } from 'node:test';
import { practiceResult } from '../../Frontend/src/features/student/recognition/practice-feedback.js';

test('el resultado de cámara corresponde a la letra que se pidió', () => {
  const match = practiceResult({ target: 'B', label: 'B', reason: 'CANDIDATE' }, 'B');
  assert.equal(match.id, 'match');
  assert.match(match.guidance, /B/);
});

test('una predicción de otra letra no se presenta como coincidencia', () => {
  const different = practiceResult({ target: 'B', label: 'C', reason: 'CANDIDATE' }, 'B');
  assert.equal(different.id, 'different');
  assert.match(different.guidance, /B/);
});

test('una captura del ejercicio anterior no puede validarse para una nueva letra', () => {
  const stale = practiceResult({ target: 'C', label: 'B', reason: 'CANDIDATE' }, 'B');
  assert.equal(stale.id, 'uncertain');
  assert.equal(stale.title, 'Nuevo intento necesario');
  assert.doesNotMatch(stale.guidance, /coincidencia/i);
});

test('una captura incierta no se convierte en acierto para la letra solicitada', () => {
  const uncertain = practiceResult({ target: 'B', label: null, reason: 'AMBIGUOUS' }, 'B');
  assert.equal(uncertain.id, 'uncertain');
});
