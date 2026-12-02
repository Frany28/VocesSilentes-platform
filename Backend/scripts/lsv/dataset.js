import { prepareTrainingData } from '../../../shared/lsv/training-data.js';
import { readAuditBatches } from './audit-batches.js';

/**
 * Lee lotes locales y añade hashes antes de la misma validación utilizada por el entrenador del navegador.
 * @param {string[]} paths Archivos JSON locales, sin URLs ni .env.
 * @param {string[]} [labels] Alcance seleccionado antes de revisar test.
 * @returns {Promise<object>} Dataset revisado, preparado y separado por participantes.
 * @throws {Error} Formato, tamaño, revisión, duplicados o fuga entre personas incompatibles.
 */
export async function readTrainingDataset(paths, labels) {
  const { samples, sourceSha256 } = await readAuditBatches(paths);
  return { ...prepareTrainingData(samples, labels), sources: sourceSha256.sort() };
}
