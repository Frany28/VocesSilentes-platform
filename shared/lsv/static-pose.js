export const STATIC_ALGORITHM = 'LSV_STATIC_1NN';
export const STATIC_FEATURE_VERSION = 'screen-pose-fingertips-v1';

/**
 * Extrae la postura de una observación ya normalizada respecto a muñeca y palma.
 * @param {number[]} frame Observación de sequenceFeatures, sin reflejar ni interpolar.
 * @returns {number[]} Coordenadas de 21 puntos y cuatro distancias del pulgar a las otras puntas.
 */
export function staticPose(frame) {
  const pose = frame.slice(0, 63);
  for (const tip of [8, 12, 16, 20]) {
    pose.push(Math.hypot(...[0, 1, 2].map((axis) => frame[tip * 3 + axis] - frame[12 + axis])));
  }
  return pose;
}

/**
 * Calcula la distancia RMS en el espacio normalizado.
 * @param {number[]} left Postura observada.
 * @param {number[]} right Postura de referencia.
 * @returns {number} Distancia, sin interpretación probabilística.
 */
export function poseDistance(left, right) {
  return Math.sqrt(left.reduce((sum, value, i) => sum + (value - right[i]) ** 2, 0) / left.length);
}
