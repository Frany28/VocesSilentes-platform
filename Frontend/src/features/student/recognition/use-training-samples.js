import { useRef, useState } from 'react';
import { samplePolicy } from './sample-policy.js';
import { downloadJson } from './download-json.js';
import { createLabDataset, DATASET_MAX_BYTES } from '../../../../../shared/lsv/lab-dataset.js';

/**
 * Conserva muestras solo en memoria y exporta puntos por decisión explícita; no graba ni sube vídeos.
 * @param {boolean} [experimental] Usa un contrato provisional separado.
 * @returns {object} Colección, revisión declarada, descarte y descarga local identificada.
 */
export function useTrainingSamples(experimental = false) {
  const policy = samplePolicy(experimental);
  const [samples, setSamples] = useState([]);
  const current = useRef([]);
  const [error, setError] = useState('');
  const [lastExport, setLastExport] = useState(null);
  const add = (metadata, frames, sessionId) => {
    setError('');
    try {
      const sample = policy.create(metadata, frames, sessionId);
      current.current = policy.unique([...current.current, sample]);
      setSamples(current.current);
      setLastExport(null);
      return true;
    } catch (failure) {
      setError(failure.message);
      return false;
    }
  };
  const review = (id, reviewerId, reviewEvidence) => {
    setError('');
    try {
      const original = current.current.find((sample) => sample.id === id);
      const revised = policy.review(original, reviewerId, reviewEvidence);
      current.current = current.current.map((sample) => (sample.id === id ? revised : sample));
      setSamples(current.current);
      setLastExport(null);
    } catch (failure) {
      setError(failure.message);
    }
  };
  const remove = (id) => {
    current.current = current.current.filter((sample) => sample.id !== id);
    setSamples(current.current);
    setLastExport(null);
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
    setError('');
    try {
      current.current = policy.unique([...current.current, ...policy.read(data)]);
      setSamples(current.current);
      setLastExport(null);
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
    dirty: samples.length > 0 && !lastExport,
  };
}
