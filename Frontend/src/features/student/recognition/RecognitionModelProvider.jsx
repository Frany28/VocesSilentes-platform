import { useEffect, useRef, useState } from 'react';
import { validateModel } from '../../../../../shared/lsv/classifier.js';
import { RecognitionModelContext } from './model-context.js';
import { assertModelUsage } from './model-usage.js';
import { useAlphabetPracticeProgress } from './use-alphabet-practice-progress.js';
import { readDemoModel } from './demo-model.js';

/**
 * Conserva el modelo experimental solo en memoria durante la sesión Student, sin duplicar progreso académico.
 * @param {{children: import('react').ReactNode, userId?: string}} props Experiencias del mismo usuario.
 * @returns {import('react').ReactElement} Modelo importable una vez y reutilizable entre letras/lecciones.
 */
export function RecognitionModelProvider({ children, userId }) {
  const [referenceHand, setReferenceHand] = useState('Right');
  const [model, setModel] = useState(null);
  const [demo, setDemo] = useState(null);
  const [demoError, setDemoError] = useState('');
  const [demoLoading, setDemoLoading] = useState(false);
  const demoRequest = useRef(null);
  const generation = useRef(0);
  const alphabetProgress = useAlphabetPracticeProgress(userId);
  useEffect(
    () => () => {
      generation.current += 1;
      demoRequest.current?.abort();
    },
    [],
  );
  const importModel = async (file) => {
    const ticket = ++generation.current;
    if (file.size > 8 * 1024 * 1024) throw new Error('MODEL_TOO_LARGE');
    const parsed = validateModel(JSON.parse(await file.text()));
    assertModelUsage(parsed);
    if (generation.current === ticket) setModel(parsed);
  };
  const loadDemo = async () => {
    if (demo || demoRequest.current) return;
    const request = new AbortController();
    demoRequest.current = request;
    setDemoLoading(true);
    setDemoError('');
    try {
      const published = await readDemoModel(request.signal);
      assertModelUsage(published);
      if (!request.signal.aborted) setDemo(published);
    } catch {
      if (!request.signal.aborted)
        setDemoError('No se pudo cargar el modelo de demostración. Vuelve a intentarlo.');
    } finally {
      demoRequest.current = null;
      if (!request.signal.aborted) setDemoLoading(false);
    }
  };
  return (
    <RecognitionModelContext.Provider
      value={{
        model,
        importModel,
        demo,
        loadDemo,
        demoLoading,
        demoError,
        referenceHand,
        setReferenceHand,
        alphabetProgress,
      }}
    >
      {children}
    </RecognitionModelContext.Provider>
  );
}
