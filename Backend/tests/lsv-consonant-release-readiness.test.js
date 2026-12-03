import assert from 'node:assert/strict';
import { test } from 'node:test';
import { consonantActivationReadiness } from '../../shared/lsv/consonant-release-readiness.js';

test('un modelo sin NONE ni evaluación independiente no puede activarse', () => {
  const result = consonantActivationReadiness();
  assert.equal(result.ready, false);
  assert.match(result.blockers.join(' '), /NONE/);
  assert.match(result.blockers.join(' '), /permiso/);
  assert.match(result.blockers.join(' '), /prueba independiente/);
});

test('una cifra de precisión del mismo dataset no sustituye prueba por persona', () => {
  const result = consonantActivationReadiness({
    independentTest: {
      noneFalsePositiveRate: 0,
      separateParticipants: false,
      rows: [],
    },
  });
  assert.equal(result.ready, false);
  assert.match(result.blockers.join(' '), /participantes distintos/);
});

test('negativos inventados o sin revisión LSV no habilitan consonantes', () => {
  const result = consonantActivationReadiness({
    noneCaptures: [
      {
        label: 'NONE',
        hand: 'Right',
        partition: 'train',
        participantId: 'p1',
        reviewStatus: 'PENDING_LSV_REVIEW',
      },
    ],
  });
  assert.equal(result.ready, false);
  assert.match(result.blockers.join(' '), /sin revisión LSV/);
  assert.ok(result.blockers.some((blocker) => blocker.includes('mano Left')));
});
