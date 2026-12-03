import { hasAlphabetExamples } from '../../../../../shared/lsv/alphabet-coverage.js';

/** @type {typeof hasAlphabetExamples} */
export function hasRealHandExamples(model, letter, hand) {
  return hasAlphabetExamples(model, letter, hand, { allowDemo: true });
}
