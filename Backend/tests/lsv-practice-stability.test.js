import assert from 'node:assert/strict';
import test from 'node:test';
import { singleHandFrames } from '../../shared/lsv/hand-sequence.js';
import { trackedFixture } from './fixtures/tracked-hands.js';

const practice = { allowBriefLoss: true };
const empty = { landmarks: [], handedness: [] };

// Landmarks simulados para validar continuidad temporal. No son ejemplos de vocales reales.
for (const hand of ['Left', 'Right']) {
  test(`tolera una ausencia interior de la misma mano ${hand} sin crear un fotograma`, () => {
    const sequence = trackedFixture({ hand, transform: (frame, i) => (i === 7 ? empty : frame) });
    assert.throws(() => singleHandFrames(sequence), /continuidad perdida/i);
    const frames = singleHandFrames(sequence, practice);
    assert.equal(frames.length, 17);
    assert.ok(frames.every((frame) => frame.hand === hand && frame.trackId === frames[0].trackId));
    assert.equal(sequence.frames[7].count, 0);
    assert.ok(!frames.some(({ t }) => t === sequence.frames[7].t));
    assert.deepEqual(frames[5].points, sequence.frames[8].hands[hand].points);
  });
}

test('descarta una detección aislada, dos ausencias, otra mano y una pérdida sin recuperación', () => {
  const capture = (transform) => trackedFixture({ transform });
  for (const transform of [
    (frame, i) => (i === 7 ? frame : empty),
    (frame, i) => ([7, 8].includes(i) ? empty : frame),
    (frame, i) => ([7, 12].includes(i) ? empty : frame),
    (frame, i) => (i >= 19 ? empty : frame),
    (frame, i) =>
      i === 7
        ? empty
        : i > 7
          ? { ...frame, handedness: [[{ categoryName: 'Left', score: 0.99 }]] }
          : frame,
    (frame, i) =>
      i === 7
        ? { landmarks: [...frame.landmarks, ...frame.landmarks], handedness: frame.handedness }
        : frame,
  ])
    assert.throws(() => singleHandFrames(capture(transform), practice));
});
