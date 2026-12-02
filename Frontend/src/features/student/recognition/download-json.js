/**
 * Descarga deliberadamente un artefacto local sin subirlo a ningún servicio y libera su URL temporal.
 * @param {object} data Muestras consentidas, modelo o evaluación identificados.
 * @param {string} name Nombre fijo de archivo, sin datos personales.
 * @param {number} [maxBytes] Tamaño admitido por el importador del artefacto.
 * @returns {void} Solicita la descarga mediante el navegador.
 */
export function downloadJson(data, name, maxBytes = Infinity) {
  const blob = new Blob([JSON.stringify(data)], { type: 'application/json' });
  if (blob.size > maxBytes)
    throw new Error('El dataset supera 16 MiB. Exporta un lote más pequeño.');
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 0);
}
