import { useContext, useState } from 'react';
import { predictSequence } from '../../../../../shared/lsv/classifier.js';
import { sequenceFeatures } from '../../../../../shared/lsv/sequence.js';
import { RecognitionModelContext } from './model-context.js';
import { validateFrames } from '../../../../../shared/lsv/recording.js';
import { assertModelUsage } from './model-usage.js';
import { captureFeedback } from './capture-feedback.js';
import { LSV_MOTION_LETTERS } from '../../../../../shared/lsv/labels.js';
import { practiceModel } from './recognition-support.js';
import { hasRealHandExamples } from './practice-hand-support.js';

/**
 * Usa el modelo propio de la sesión o la demostración activada explícitamente para práctica.
 * @param {{lab?: boolean}} [options] Permite examinar modelos históricos en el laboratorio.
 * @returns {object} Modelo, error, hipótesis local y lectura deliberada de JSON; no usa servicios externos.
 */
export function useLocalModel({ lab = false } = {}) {
  const {
    model: active,
    importModel,
    demo,
    loadDemo,
    demoLoading,
    demoError,
  } = useContext(RecognitionModelContext);
  const model = lab ? active : practiceModel(active, demo);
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
      const hand = observed[0].hand;
      const prediction =
        (!lab || target) && !hasRealHandExamples(model, target, hand)
          ? { label: null, reason: 'UNSUPPORTED_HAND' }
          : predictSequence(model, sequenceFeatures(observed), hand);
      const inferenceMs = performance.now() - start;
      const feedback = captureFeedback(sequence);
      const motion =
        LSV_MOTION_LETTERS.includes(target) || LSV_MOTION_LETTERS.includes(prediction.label);
      setAnalysis({
        model,
        result: {
          ...prediction,
          // Vincula la predicción a la letra elegida al iniciar esta captura.
          // Un cambio de ejercicio nunca debe reutilizar este resultado.
          target: target ?? null,
          hand,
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
    loadDemo,
    demoLoading,
    demoError,
    result,
    error,
    load,
    predict,
    clear: () => {
      setAnalysis(null);
      setError('');
    },
  };
}
