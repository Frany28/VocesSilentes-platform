import { LSV_LETTERS } from '../../../../../shared/lsv/labels.js';
import {
  vowelPracticeLetters,
  recognitionSupports,
  practiceModel,
} from '../recognition/recognition-support.js';
import { pilotConsonants } from '../recognition/pilot-consonant-letters.js';

/**
 * El selector solo ofrece letras que disponen de una vía de reconocimiento con cámara.
 * Las cinco vocales pueden preparar su demo al abrir la cámara; las consonantes
 * requieren importar antes el modelo piloto con rechazo. Los modelos propios
 * compatibles permiten además sus letras cubiertas.
 * @param {{model?: object|null, demo?: object|null, pilotModel?: object|null}} models Modelos de la sesión.
 * @returns {string[]} Letras únicas en orden alfabético LSV.
 */
export function cameraPracticeLetters({ model = null, demo = null, pilotModel = null } = {}) {
  const available = practiceModel(model, demo);
  return LSV_LETTERS.filter(
    (letter) =>
      vowelPracticeLetters.includes(letter) ||
      (Boolean(pilotModel) && pilotConsonants.includes(letter)) ||
      recognitionSupports(letter, available),
  );
}

/**
 * Avanza únicamente entre las letras que se pueden reconocer, no entre
 * las 27 letras de referencia del alfabeto.
 * @param {string[]} letters Letras de la cámara, en orden.
 * @param {string} letter Letra actual.
 * @returns {string|null} Siguiente letra o null al concluir.
 */
export function nextCameraLetter(letters, letter) {
  const index = letters.indexOf(letter);
  return index < 0 || index === letters.length - 1 ? null : letters[index + 1];
}
