import { expect, test } from 'vitest';
import {
  journeySignature,
  readCheckpoint,
} from '../features/student/curriculum/journey-checkpoint.js';
import {
  legacyVowelExperienceSteps,
  vowelExperienceSteps,
} from '../features/student/curriculum/vowel-lesson.js';

const lesson = {
  id: 'vowels',
  content: {
    objectives: ['Reconocer y comparar A, E, I, O y U.'],
    letterCards: ['A', 'E', 'I', 'O', 'U'].map((letter) => ({ letter })),
  },
  exercises: [],
};

test('el recorrido guiado elimina las fichas y las series de memoria obligatorias', () => {
  const steps = vowelExperienceSteps(lesson);
  expect(steps.map((step) => step.id)).toEqual([
    'intro',
    'microclass',
    'identify',
    'differentiate',
    'camera-guided',
    'mixed-review',
  ]);
  expect(steps.some((step) => step.type === 'vowel-study')).toBe(false);
  expect(steps.some((step) => step.id === 'recall' || step.id === 'camera-memory')).toBe(false);
  expect(steps.at(-1)).toMatchObject({ type: 'vowel-review', phase: 'review' });
});

test.each([
  ['vowel-A', 'identify'],
  ['vowel-U', 'identify'],
  ['recall', 'camera-guided'],
  ['camera-memory', 'mixed-review'],
  ['summary', 'summary'],
])('reconcilia el checkpoint anterior %s con %s', (previousPosition, currentPosition) => {
  const steps = vowelExperienceSteps(lesson);
  const legacy = legacyVowelExperienceSteps(lesson);
  const signature = journeySignature(steps);
  localStorage.setItem(
    'vowel-checkpoint',
    JSON.stringify({
      signature: journeySignature(legacy),
      position: previousPosition,
      completed: ['intro', 'microclass', 'vowel-A', 'identify'],
    }),
  );
  expect(
    readCheckpoint('vowel-checkpoint', signature, steps, [
      {
        signature: journeySignature(legacy),
        positions: {
          'vowel-A': 'identify',
          'vowel-E': 'identify',
          'vowel-I': 'identify',
          'vowel-O': 'identify',
          'vowel-U': 'identify',
          recall: 'camera-guided',
          'camera-memory': 'mixed-review',
        },
      },
    ]),
  ).toEqual({
    signature,
    position: currentPosition,
    completed: ['intro', 'microclass', 'identify'],
  });
});
