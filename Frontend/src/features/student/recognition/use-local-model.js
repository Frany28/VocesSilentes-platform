import { useContext, useState } from 'react';
import { predictSequence } from '../../../../../shared/lsv/classifier.js';
import { sequenceFeatures } from '../../../../../shared/lsv/sequence.js';
import { RecognitionModelContext } from './model-context.js';
import { validateFrames } from '../../../../../shared/lsv/recording.js';
import { assertModelUsage } from './model-usage.js';
import { captureFeedback } from './capture-feedback.js';
import { LSV_MOTION_LETTERS } from '../../../../../shared/lsv/labels.js';

/**
 * Usa el modelo activado en esta sesión. Los artefactos históricos de demostración quedan fuera de la práctica.
 * @param {{lab?: boolean}} [options] Permite examinar modelos históricos en el laboratorio.
 * @returns {object} Modelo, error, hipótesis local y lectura deliberada de JSON; no usa servicios externos.
 */
export function useLocalModel({ lab = false } = {}) {
  const { model: active, importModel } = useContext(RecognitionModelContext);
  const model = active?.usage === 'EDUCATIONAL_DEMONSTRATION' && !lab ? null : active;
  const [analysis, setAnalysis] = useState(null);
  const result = analysis?.model === model ? (analysis?.result ?? null) : null;
  const [error, setError] = useState('');
  const load = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setError('');
    setAnalysis(null);
    try {
      await importModel(file);
    } catch {
      setError(
        'No se pudo importar este modelo LSV. Usa un JSON generado por el entrenamiento del proyecto.',
      );
    }
    event.target.value = '';
  };
  const predict = (frames, sequence, target) => {
    setError('');
    setAnalysis(null);
    if (!model) {
      setError('Carga el modelo de vocales antes de analizar el intento.');
      return;
    }
    try {
      assertModelUsage(model);
      const observed = validateFrames(frames);
      const start = performance.now();
      const prediction = predictSequence(model, sequenceFeatures(observed), observed[0].hand);
      const inferenceMs = performance.now() - start;
      const feedback = captureFeedback(sequence);
      const motion =
        LSV_MOTION_LETTERS.includes(target) || LSV_MOTION_LETTERS.includes(prediction.label);
      setAnalysis({
        model,
        result: {
          ...prediction,
          inferenceMs,
          frames,
          sequence: sequence ?? null,
          captureIssue: feedback === 'RAPID_MOVEMENT' && motion ? null : feedback,
        },
      });
    } catch {
      setError('No se pudo analizar este intento. Repite la captura.');
    }
  };
  return {
    model,
    result,
    error,
    load,
    predict,
    clear: () => setAnalysis(null),
  };
}
