import { useCallback, useEffect, useState } from 'react';
import { LSV_LETTERS } from '../../../../../shared/lsv/labels.js';
import { practiceCandidate } from './practice-feedback.js';

const empty = Object.freeze({ matches: 0, different: 0, uncertain: 0 });
const count = (value) => (Number.isSafeInteger(value) && value >= 0 ? value : 0);

function read(key) {
  if (!key) return {};
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (saved?.version !== 1) return {};
    return Object.fromEntries(
      LSV_LETTERS.flatMap((letter) => {
        const row = saved.letters?.[letter];
        return row
          ? [
              [
                letter,
                {
                  matches: count(row.matches),
                  different: count(row.different),
                  uncertain: count(row.uncertain),
                },
              ],
            ]
          : [];
      }),
    );
  } catch {
    return {};
  }
}

/**
 * Recuerda resultados formativos del abecedario para el perfil activo, fuera de las notas de lección.
 * @param {string} [userId] Identificador del perfil. El proveedor se remonta al cambiar de usuario.
 * @returns {object} Recuentos por letra y registro de evidencia, sin guardar puntos ni predicciones crudas.
 */
export function useAlphabetPracticeProgress(userId) {
  const key = userId ? `vs:alphabet-camera-progress:${userId}` : null;
  const [letters, setLetters] = useState(() => read(key));
  useEffect(() => {
    if (!key || !Object.keys(letters).length) return;
    try {
      localStorage.setItem(key, JSON.stringify({ version: 1, letters }));
    } catch {
      // La práctica conserva el recuento en memoria si el navegador bloquea el almacenamiento.
    }
  }, [key, letters]);
  const record = useCallback((letter, result) => {
    if (!LSV_LETTERS.includes(letter)) return;
    const candidate = practiceCandidate(result);
    const field = !LSV_LETTERS.includes(candidate)
      ? 'uncertain'
      : candidate === letter
        ? 'matches'
        : 'different';
    setLetters((previous) => {
      const row = previous[letter] ?? empty;
      return { ...previous, [letter]: { ...row, [field]: row[field] + 1 } };
    });
  }, []);
  return { letters, record };
}
