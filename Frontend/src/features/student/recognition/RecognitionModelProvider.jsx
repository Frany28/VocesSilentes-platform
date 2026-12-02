import { useEffect, useRef, useState } from 'react';
import { validateModel } from '../../../../../shared/lsv/classifier.js';
import { RecognitionModelContext } from './model-context.js';
import { assertModelUsage } from './model-usage.js';
import { useAlphabetPracticeProgress } from './use-alphabet-practice-progress.js';

/**
 * Conserva el modelo experimental solo en memoria durante la sesión Student, sin duplicar progreso académico.
 * @param {{children: import('react').ReactNode, userId?: string}} props Experiencias del mismo usuario.
 * @returns {import('react').ReactElement} Modelo importable una vez y reutilizable entre letras/lecciones.
 */
export function RecognitionModelProvider({ children, userId }) {
  const [referenceHand, setReferenceHand] = useState('Right');
  const [model, setModel] = useState(null);
  const generation = useRef(0);
  const alphabetProgress = useAlphabetPracticeProgress(userId);
  useEffect(
    () => () => {
      generation.current += 1;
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
  return (
    <RecognitionModelContext.Provider
      value={{ model, importModel, referenceHand, setReferenceHand, alphabetProgress }}
    >
      {children}
    </RecognitionModelContext.Provider>
  );
}
