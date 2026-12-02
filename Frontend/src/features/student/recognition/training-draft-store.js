const database = 'vs-lsv-lab';
const storeName = 'drafts';

function openDrafts() {
  return new Promise((resolve, reject) => {
    const request = globalThis.indexedDB.open(database, 1);
    let blocked = false;
    request.onupgradeneeded = () => request.result.createObjectStore(storeName);
    request.onerror = () => reject(request.error);
    request.onblocked = () => {
      blocked = true;
      reject(new Error('El almacenamiento del laboratorio está ocupado.'));
    };
    request.onsuccess = () => {
      if (blocked) request.result.close();
      else resolve(request.result);
    };
  });
}

async function transact(key, change) {
  const db = await openDrafts();
  try {
    return await new Promise((resolve, reject) => {
      const transaction = db.transaction(storeName, change ? 'readwrite' : 'readonly');
      const store = transaction.objectStore(storeName);
      let result;
      let failure;
      transaction.oncomplete = () => resolve(result);
      transaction.onabort = () => reject(failure ?? transaction.error);
      const request = store.get(key);
      request.onsuccess = () => {
        result = request.result ?? null;
        if (!change) return;
        try {
          if ((result?.revision ?? null) !== change.expected)
            throw new Error(
              'La copia cambió en otra pestaña. Exporta tu lote y recarga para recuperar la copia actual.',
            );
          result = change.draft;
          if (result) store.put(result, key);
          else store.delete(key);
        } catch (error) {
          failure = error;
          transaction.abort();
        }
      };
    });
  } finally {
    db.close();
  }
}

/**
 * Lee la copia privada de una cuenta y un flujo en este navegador.
 * @param {string} key Cuenta y flujo del laboratorio.
 * @returns {Promise<object|null>} Copia persistida, si existe.
 */
export function readTrainingDraft(key) {
  return transact(key);
}

/**
 * Guarda o elimina la copia con control de versión dentro de la misma transacción.
 * @param {string} key Cuenta y flujo del laboratorio.
 * @param {string|null} expected Revisión que abrió la pestaña.
 * @param {object[]|null} samples Muestras validadas o null para eliminar la copia.
 * @returns {Promise<object|null>} Copia escrita tras confirmar el commit.
 */
export function writeTrainingDraft(key, expected, samples) {
  const draft = samples === null ? null : { revision: crypto.randomUUID(), samples };
  return transact(key, { expected, draft });
}
