import assert from 'node:assert/strict';
import { test } from 'node:test';
import { practiceResult } from '../../Frontend/src/features/student/recognition/practice-feedback.js';

test('el resultado de cámara corresponde a la letra que se pidió', () => {
  const match = practiceResult({ target: 'B', label: 'B', reason: 'CANDIDATE' }, 'B');
  assert.equal(match.id, 'match');
  assert.equal(match.title, 'Seña reconocida');
  assert.match(match.guidance, /B/);
  assert.doesNotMatch(JSON.stringify(match), /experimental/i);
});

test('una predicción de otra letra no se presenta como coincidencia', () => {
  const different = practiceResult({ target: 'B', label: 'C', reason: 'CANDIDATE' }, 'B');
  assert.equal(different.id, 'different');
  assert.equal(different.title, 'No se pudo reconocer la seña');
  assert.match(different.guidance, /B/);
  assert.doesNotMatch(different.guidance, /experimental/i);
});

test('una captura del ejercicio anterior no puede validarse para una nueva letra', () => {
  const stale = practiceResult({ target: 'C', label: 'B', reason: 'CANDIDATE' }, 'B');
  assert.equal(stale.id, 'uncertain');
  assert.equal(stale.title, 'No se pudo reconocer la seña');
  assert.doesNotMatch(stale.guidance, /coincidencia/i);
});

test('una captura incierta no se convierte en acierto para la letra solicitada', () => {
  const uncertain = practiceResult({ target: 'B', label: null, reason: 'AMBIGUOUS' }, 'B');
  assert.equal(uncertain.id, 'uncertain');
});

test('una mano no visible o una captura rechazada no confirma la letra', () => {
  for (const result of [
    { target: 'A', reason: 'OUT_OF_DISTRIBUTION' },
    { target: 'A', reason: 'BACKGROUND' },
    { target: 'A', reason: 'CAPTURE_ERROR', captureIssue: 'NO_HAND' },
    { target: 'A', label: 'A', reason: 'CANDIDATE', captureIssue: 'PARTIAL_HAND' },
  ]) {
    const response = practiceResult(result, 'A');
    assert.notEqual(response.id, 'match');
    assert.equal(response.title, 'No se pudo reconocer la seña');
  }
});
