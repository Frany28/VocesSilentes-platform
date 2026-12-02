import { LSV_LABELS, LSV_LETTERS } from './labels.js';
import { validateCollectedRecording } from './collected-recording.js';
import { createSampleRegistry } from './sample-conflicts.js';
import { datasetCoverage } from './dataset-coverage.js';

export const DATASET_BATCH_LIMIT = 100;
export const DATASET_MAX_BYTES = 16 * 1024 * 1024;
const type = 'VOCESSILENTES_LSV_DATASET';
const technical = Object.freeze({
  representation: 'MEDIAPIPE_HAND_LANDMARKER_IMAGE',
  coordinateConvention: 'MEDIAPIPE_UNMIRRORED',
  timestampUnit: 'ms',
  landmarksPerHand: 21,
  handsPerSample: 1,
});
const uuid = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;

/**
 * Decodifica un archivo JSON del laboratorio en UTF-8 y aplica el límite habitual por lote.
 * @param {ArrayBuffer|Uint8Array} bytes Contenido local seleccionado.
 * @returns {unknown} JSON antes de validar su formato y muestras.
 */
export function parseLabJson(bytes) {
  if (bytes.byteLength > DATASET_MAX_BYTES) throw new Error('El lote supera 16 MiB.');
  try {
    return JSON.parse(new globalThis.TextDecoder('utf-8', { fatal: true }).decode(bytes));
  } catch (failure) {
    throw new Error('El archivo debe ser JSON válido codificado en UTF-8.', { cause: failure });
  }
}

function validReadiness(row) {
  const counts = ['train', 'validation', 'test'].map((group) => row.eligible?.[group]);
  if (
    counts.some((count) => !Number.isSafeInteger(count) || count < 0) ||
    !Array.isArray(row.problems)
  )
    return false;
  const total = counts.reduce((sum, count) => sum + count, 0);
  if (
    row.problems.some(
      (issue) =>
        !issue ||
        typeof issue.message !== 'string' ||
        !issue.message ||
        !Number.isSafeInteger(issue.count) ||
        issue.count < 1,
    )
  )
    return false;
  return total + row.problems.reduce((sum, issue) => sum + issue.count, 0) === row.sampleCount;
}

function validateBatch(samples) {
  if (!Array.isArray(samples) || !samples.length || samples.length > DATASET_BATCH_LIMIT)
    throw new Error(`El dataset debe contener entre 1 y ${DATASET_BATCH_LIMIT} muestras.`);
  const registry = createSampleRegistry({ rejectReflections: true });
  return samples.map((input, index) => {
    try {
      const sample = validateCollectedRecording(input);
      registry.add({
        ...sample,
        participantId: sample.participantId ?? sample.observedSignant ?? 'unknown',
        partition: sample.evaluationPartition ?? sample.partition,
      });
      return sample;
    } catch (failure) {
      const label = LSV_LABELS.includes(input?.label) ? ` (${input.label})` : '';
      throw new Error(`Muestra ${index + 1}${label}: ${failure.message}`, { cause: failure });
    }
  });
}

/**
 * Exporta un lote real como JSON v2. Mantiene los registros v1 y sus observaciones originales.
 * @param {object[]} samples Registros candidatos del laboratorio.
 * @param {{datasetId: string, exportedAt: string}} metadata Identificador y fecha ISO de la exportación.
 * @returns {object} Dataset agrupado por etiqueta con recuentos y problemas documentados.
 */
export function createLabDataset(samples, { datasetId, exportedAt }) {
  if (
    typeof datasetId !== 'string' ||
    !uuid.test(datasetId) ||
    typeof exportedAt !== 'string' ||
    !Number.isFinite(Date.parse(exportedAt)) ||
    new Date(exportedAt).toISOString() !== exportedAt
  )
    throw new Error('El identificador o la fecha UTC del dataset son inválidos.');
  const grouped = validateBatch(samples).sort(
    (a, b) => LSV_LABELS.indexOf(a.label) - LSV_LABELS.indexOf(b.label),
  );
  const coverage = datasetCoverage(grouped);
  return {
    version: 2,
    type,
    datasetId,
    language: 'LSV',
    exportedAt,
    technical,
    lettersAvailable: LSV_LETTERS.filter((letter) =>
      grouped.some((sample) => sample.label === letter),
    ),
    sampleCount: grouped.length,
    frameCount: coverage.reduce((total, row) => total + row.validFrames, 0),
    coverage,
    samples: grouped,
  };
}

/**
 * Lee paquetes actuales y exportaciones v1; los recuentos y la elegibilidad se recalculan.
 * @param {unknown} data JSON leído desde un archivo elegido por la persona.
 * @returns {object[]} Registros que conserva la versión de la muestra, aptos para el importador.
 */
export function readLabDatasetSamples(data) {
  if (data?.version === 1 && Array.isArray(data.samples)) return data.samples;
  if (
    data?.version !== 2 ||
    data.type !== type ||
    data.language !== 'LSV' ||
    !Object.entries(technical).every(([key, value]) => data.technical?.[key] === value)
  )
    throw new Error('Indica un dataset JSON LSV o una exportación anterior del laboratorio.');
  const checked = createLabDataset(data.samples, data);
  const canonical = new Map(checked.samples.map((sample) => [sample.id, sample]));
  if (
    data.samples.some((sample) => {
      const expected = canonical.get(sample.id);
      return (
        sample.dataOrigin !== expected.dataOrigin ||
        sample.observedHand !== expected.observedHand ||
        sample.coordinateConvention !== expected.coordinateConvention
      );
    })
  )
    throw new Error('Los metadatos de origen o coordenadas del dataset son incompatibles.');
  if (
    data.sampleCount !== checked.sampleCount ||
    data.frameCount !== checked.frameCount ||
    !Array.isArray(data.lettersAvailable) ||
    data.lettersAvailable.length !== checked.lettersAvailable.length ||
    checked.lettersAvailable.some((letter, index) => data.lettersAvailable[index] !== letter) ||
    !Array.isArray(data.coverage) ||
    data.coverage.length !== checked.coverage.length ||
    checked.coverage.some((row, index) => {
      const saved = data.coverage[index];
      return (
        saved?.label !== row.label ||
        saved.sampleCount !== row.sampleCount ||
        saved.validFrames !== row.validFrames ||
        saved.hands?.Left !== row.hands.Left ||
        saved.hands?.Right !== row.hands.Right ||
        !validReadiness(saved)
      );
    })
  )
    throw new Error('Los conteos o las letras del dataset no coinciden con sus muestras.');
  return checked.samples;
}
