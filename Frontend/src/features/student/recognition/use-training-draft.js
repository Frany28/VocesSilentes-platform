import { useEffect, useRef, useState } from 'react';
import { readTrainingDraft, writeTrainingDraft } from './training-draft-store.js';

/**
 * Recupera el lote del flujo actual y conserva en memoria los cambios si falla el navegador.
 * @param {string|undefined} key Clave estable durante esta sesión del laboratorio.
 * @param {Function} restore Valida y abre muestras guardadas. Devuelve el lote abierto.
 * @returns {object} Copia confirmada, estado de almacenamiento y acciones explícitas.
 */
export function useTrainingDraft(key, restore) {
  const available = Boolean(key && globalThis.indexedDB);
  const [loading, setLoading] = useState(available);
  const [pending, setPending] = useState(false);
  const [copy, setCopy] = useState(null);
  const [error, setError] = useState('');
  const inFlight = useRef(false);
  const revision = useRef(null);
  useEffect(() => {
    if (!available) return undefined;
    let active = true;
    readTrainingDraft(key).then(
      (saved) => {
        if (!active) return;
        if (saved) {
          revision.current = saved.revision;
          try {
            setCopy({ ...saved, samples: restore(saved.samples) });
          } catch {
            setCopy({ ...saved, samples: null });
            setError(
              'La copia local no pasó la validación. Puedes eliminarla o recuperar un respaldo JSON.',
            );
          }
        }
        setLoading(false);
      },
      () => {
        if (!active) return;
        setError('No se pudo leer la copia del navegador. Exporta el lote antes de cerrar.');
        setLoading(false);
      },
    );
    return () => {
      active = false;
    };
  }, [available, key, restore]);

  const locked = () => loading || inFlight.current;
  const write = async (samples) => {
    if (!available || locked()) return false;
    inFlight.current = true;
    setPending(true);
    setError('');
    try {
      const next = await writeTrainingDraft(key, revision.current, samples);
      revision.current = next?.revision ?? null;
      setCopy(next);
      return true;
    } catch (failure) {
      setError(
        failure?.message?.startsWith('La copia cambió')
          ? failure.message
          : 'El navegador no pudo confirmar el cambio. Exporta una copia JSON antes de cerrar.',
      );
      return false;
    } finally {
      setPending(false);
      inFlight.current = false;
    }
  };
  return {
    configured: Boolean(key),
    available,
    loading,
    pending,
    copy,
    locked,
    write,
    error:
      key && !available
        ? 'El guardado del navegador no está disponible. Exporta el lote antes de cerrar.'
        : error,
  };
}
