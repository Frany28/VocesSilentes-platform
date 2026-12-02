/**
 * Impide reutilizar ejecuciones y mezclar personas entre particiones antes de la revisión LSV.
 * @param {object} sample Muestra validada.
 * @param {object[]} previous Muestras validadas del lote.
 * @returns {void} Lanza ante duplicados, solapamientos o personas cruzadas.
 */
export function assertIndependentSample(sample, previous) {
  const registry = createSampleRegistry();
  for (const original of previous) registry.add(original);
  registry.add(sample);
}

import { sequenceFeatures } from './sequence.js';
import { mirrorFrames } from './handedness.js';

/**
 * Indexa cada huella una sola vez para validar exportaciones grandes sin serializar pares de muestras.
 * @param {{rejectReflections?: boolean, isolateRecordings?: boolean}} [options] Bloqueos del experimento revisado.
 * @returns {{add: Function}} Registro incremental; add valida antes de modificar el índice.
 */
export function createSampleRegistry({
  rejectReflections = false,
  isolateRecordings = false,
} = {}) {
  const people = new Map();
  const ids = new Set();
  const fingerprints = new Set();
  const normalized = new Set();
  const executions = new Set();
  const videos = new Map();
  const cameraSessions = new Map();
  const add = (sample) => {
    const person = sample.participantId.toLowerCase();
    const fingerprint = JSON.stringify(sample.frames.map((frame) => frame.points));
    // Igualdad conservadora a 5 decimales después de quitar posición/escala y remuestrear.
    // Detecta copias trasladadas, escaladas o con timestamps cambiados; no afirma identidad biométrica.
    const shape = JSON.stringify(sequenceFeatures(sample.frames));
    const reflected = rejectReflections
      ? JSON.stringify(sequenceFeatures(mirrorFrames(sample.frames)))
      : null;
    if (people.has(person) && people.get(person) !== sample.partition)
      throw new Error('Una persona aparece en más de una partición; conserva su grupo original.');
    if (
      ids.has(sample.id.toLowerCase()) ||
      fingerprints.has(fingerprint) ||
      normalized.has(shape) ||
      (reflected !== null && normalized.has(reflected))
    )
      throw new Error('Hay muestras repetidas o copiadas.');
    const right = sample.source?.type === 'LOCAL_VIDEO' ? sample.source : null;
    const key = right ? `${right.sha256}:${right.executionId.toLowerCase()}` : null;
    if (key && executions.has(key))
      throw new Error(
        'Esta ejecución ya tiene una muestra; no la dividas en muestras independientes.',
      );
    const intervals = right ? (videos.get(right.sha256) ?? []) : [];
    if (right && intervals.some((left) => left.startMs < right.endMs && right.startMs < left.endMs))
      throw new Error('Este intervalo se solapa con otra muestra del mismo video.');
    const session = !right && sample.sessionId?.toLowerCase();
    if (
      isolateRecordings &&
      (intervals.some((item) => item.partition !== sample.partition) ||
        (session &&
          cameraSessions.has(session) &&
          cameraSessions.get(session) !== sample.partition))
    )
      throw new Error('Una grabación o sesión de cámara aparece en más de una partición.');
    people.set(person, sample.partition);
    ids.add(sample.id.toLowerCase());
    fingerprints.add(fingerprint);
    normalized.add(shape);
    if (right) {
      executions.add(key);
      videos.set(right.sha256, [...intervals, { ...right, partition: sample.partition }]);
    } else if (isolateRecordings && session) cameraSessions.set(session, sample.partition);
  };
  return { add };
}
