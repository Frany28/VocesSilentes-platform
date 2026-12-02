import { useCallback, useMemo, useRef, useState } from 'react';
import { samplePolicy } from './sample-policy.js';
import { downloadJson } from './download-json.js';
import { createLabDataset, DATASET_MAX_BYTES } from '../../../../../shared/lsv/lab-dataset.js';
import { useTrainingDraft } from './use-training-draft.js';

/**
 * Conserva las muestras locales y respalda únicamente el lote validado por decisión explícita.
 * @param {boolean} [experimental] Usa un contrato provisional separado.
 * @param {{draftKey?: string, labels?: readonly string[]}} [options] Copia por cuenta y alcance opcional.
 * @returns {object} Colección, revisión declarada, descarte y descarga local identificada.
 */
export function useTrainingSamples(experimental = false, { draftKey, labels } = {}) {
  const policy = useMemo(() => samplePolicy(experimental, labels), [experimental, labels]);
  const [samples, setSamples] = useState([]);
  const current = useRef(samples);
  const [error, setError] = useState('');
  const [lastExport, setLastExport] = useState(null);
  const restore = useCallback(
    (stored) => {
      const next = policy.unique(stored.map((sample) => policy.validate(sample)));
      current.current = next;
      setSamples(next);
      return next;
    },
    [policy],
  );
  const draft = useTrainingDraft(draftKey, restore);
  const replace = (next, autoSave = true) => {
    current.current = next;
    setSamples(next);
    setLastExport(null);
    if (autoSave && draft.copy?.samples) void draft.write(next);
  };
  const add = (metadata, frames, sessionId) => {
    if (draft.locked()) return false;
    setError('');
    try {
      const sample = policy.create(metadata, frames, sessionId);
      replace(policy.unique([...current.current, sample]));
      return true;
    } catch (failure) {
      setError(failure.message);
      return false;
    }
  };
  const review = (id, reviewerId, reviewEvidence) => {
    if (draft.locked()) return;
    setError('');
    try {
      const original = current.current.find((sample) => sample.id === id);
      const revised = policy.review(original, reviewerId, reviewEvidence);
      replace(current.current.map((sample) => (sample.id === id ? revised : sample)));
    } catch (failure) {
      setError(failure.message);
    }
  };
  const remove = (id) => {
    if (!draft.locked()) replace(current.current.filter((sample) => sample.id !== id));
  };
  const download = () => {
    setError('');
    try {
      const dataset = createLabDataset(current.current, {
        datasetId: crypto.randomUUID(),
        exportedAt: new Date().toISOString(),
      });
      const filename = `lsv-dataset-${dataset.datasetId}.json`;
      downloadJson(dataset, filename, DATASET_MAX_BYTES);
      setLastExport({ filename, samples: dataset.sampleCount });
    } catch (failure) {
      setError(failure.message);
    }
  };
  const importData = (data) => {
    if (draft.locked()) {
      setError('Espera a que se confirme el cambio del lote y vuelve a importar.');
      return;
    }
    setError('');
    try {
      replace(policy.unique([...current.current, ...policy.read(data)]));
    } catch (failure) {
      setError(failure.message);
    }
  };
  return {
    samples,
    error,
    add,
    review,
    remove,
    download,
    importData,
    lastExport,
    experimental,
    labels,
    draft,
    saveDraft: () => draft.copy?.samples !== null && draft.write(current.current),
    clearBatch: async () => {
      if (draft.locked()) return;
      if (draft.copy && !(await draft.write(null))) return;
      replace([], false);
      setError('');
    },
    dirty: samples.length > 0 && !lastExport && draft.copy?.samples !== samples,
  };
}
