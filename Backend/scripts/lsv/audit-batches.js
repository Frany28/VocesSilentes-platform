import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { parseLabJson, readLabDatasetSamples } from '../../../shared/lsv/lab-dataset.js';

/**
 * Lee lotes explícitos para auditar también muestras pendientes, sin reclasificarlas ni entrenar.
 * @param {string[]} paths Rutas locales elegidas por el operador.
 * @returns {Promise<object>} Muestras privadas y huellas de fuentes, sin leer .env ni acceder a la red.
 * @throws {Error} Formato, tamaño o límite incompatibles.
 */
export async function readAuditBatches(paths) {
  const samples = [];
  const sourceSha256 = [];
  for (const path of paths) {
    const bytes = await readFile(path);
    const data = parseLabJson(bytes);
    const batch = Array.isArray(data) ? data : readLabDatasetSamples(data);
    samples.push(...batch);
    if (samples.length > 3000) throw new Error('Máximo 3000 muestras por auditoría.');
    sourceSha256.push(createHash('sha256').update(bytes).digest('hex'));
  }
  return { samples, sourceSha256 };
}
