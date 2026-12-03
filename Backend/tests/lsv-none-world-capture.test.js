import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  NONE_WORLD_FORMAT,
  validateNoneWorldCapture,
} from '../../shared/lsv/none-world-capture.js';

const points = Array.from({ length: 21 }, (_, index) => [
  index * 0.002,
  Math.sin(index * 0.2) * 0.01,
  index * 0.001,
]);
const sample = () => ({
  format: NONE_WORLD_FORMAT,
  coordinateConvention: 'MEDIAPIPE_WORLD_UNMIRRORED',
  label: 'NONE',
  reviewStatus: 'PENDING_LSV_REVIEW',
  participantId: 'person_a',
  sessionId: 'session_a',
  partition: 'train',
  hand: 'Right',
  consent: true,
  negativeDescription: 'Gesto de mano fuera del alfabeto revisable.',
  frames: Array.from({ length: 18 }, (_, index) => ({
    t: index * 75,
    points: points.map((point) => [...point]),
  })),
});

test('registra datos WORLD reales pendientes; no aprueba etiquetas ni inventa resultados', () => {
  const example = sample();
  assert.equal(validateNoneWorldCapture(example), example);
  assert.equal(example.reviewStatus, 'PENDING_LSV_REVIEW');
  assert.equal(example.label, 'NONE');
  assert.equal(example.modelAccuracy, undefined);
});

test('rechaza datos sin consentimiento, con dimensiones falsas o coordenadas no finitas', () => {
  const example = sample();
  for (const patch of [
    { consent: false },
    { reviewStatus: 'APPROVED_LSV' },
    { label: 'B' },
    { hand: 'Unknown' },
    { participantId: '' },
    { frames: example.frames.slice(0, 3) },
    { frames: example.frames.map((frame, i) => (i === 7 ? { ...frame, t: 300 } : frame)) },
    {
      frames: example.frames.map((frame, i) =>
        i === 2 ? { ...frame, points: [[0, 0, 0]] } : frame,
      ),
    },
    {
      frames: example.frames.map((frame, i) =>
        i === 3
          ? { ...frame, points: frame.points.map((point, j) => (j === 4 ? [NaN, 0, 0] : point)) }
          : frame,
      ),
    },
  ])
    assert.throws(() => validateNoneWorldCapture({ ...example, ...patch }));
});

test('separa investigación WORLD de muestras LSV v2 del reconocedor', async () => {
  const { validateRecording } = await import('../../shared/lsv/recording.js');
  assert.throws(() => validateRecording(sample()));
});
