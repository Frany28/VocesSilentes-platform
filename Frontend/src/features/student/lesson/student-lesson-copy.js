import copy from './alphabet-editorial-copy.json';

// Frases del paquete de abecedario ya persistido. La edición se aplica al mostrar el texto
// para conservar los pasos y las firmas de reanudación calculadas con el contenido de la API.
const editorialCopy = new Map(Object.entries(copy));

/**
 * Actualiza frases conocidas del material publicado, incluso dentro de párrafos o pasos de lectura.
 * @param {string | undefined} text Texto educativo recibido de la API.
 * @returns {string | undefined} Texto de presentación, con el resto del contenido intacto.
 */
export function studentLessonCopy(text) {
  if (!text) return text;
  return (
    editorialCopy.get(text) ??
    text
      .split(/(?<=[.!?])(\s+)/u)
      .map((part) => editorialCopy.get(part) ?? part)
      .join('')
  );
}
