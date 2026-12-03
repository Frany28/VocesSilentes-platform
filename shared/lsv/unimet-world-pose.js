import { LSV_LETTERS, LSV_MOTION_LETTERS } from './labels.js';

export const UNIMET_WORLD_FORMAT = 'UNIMET_WORLD_STATIC_RESEARCH_V1';
export const UNIMET_WORLD_COORDINATES = 'MEDIAPIPE_WORLD_CENTROID_RADIUS_NORMALIZED';
const staticLetters = LSV_LETTERS.filter((label) => !LSV_MOTION_LETTERS.includes(label));

function assertPoints(points) {
  if (
    !Array.isArray(points) ||
    points.length !== 21 ||
    points.some(
      (p) =>
        !Array.isArray(p) ||
        p.length !== 3 ||
        p.some((value) => !Number.isFinite(value)),
    )
  )
    throw new Error('Se requieren 21 puntos tridimensionales reales');
}

/**
 * Aplica normalize_landmarks2 del cuaderno UNIMET a landmarks WORLD reales.
 * NO acepta coordenadas de imagen: worldLandmarks y landmarks tienen unidades
 * distintas y su conversión no puede recuperarse desde el JSON estático.
 * @param {number[][]} points 21 puntos MediaPipe WORLD en orden original.
 * @returns {number[][]} 21 puntos con centroide cero y radio máximo uno.
 */
export function normalizeUnimetWorldPose(points) {
  assertPoints(points);
  const center = [0, 1, 2].map(
    (axis) => points.reduce((total, point) => total + point[axis], 0) / 21,
  );
  const centered = points.map((point) => point.map((value, axis) => value - center[axis]));
  const radius = Math.max(...centered.map((point) => Math.hypot(...point)));
  const palm = Math.hypot(...[0, 1, 2].map((axis) => points[9][axis] - points[0][axis]));
  if (radius < 1e-8 || palm < 1e-8)
    throw new Error('La postura no tiene geometría de palma suficiente');
  return centered.map((point) => point.map((value) => value / radius));
}

/**
 * Comprueba el artefacto de investigación exportado desde archivos .npy de UNIMET.
 * No crea sesiones, lateralidad, NONE, personas ni muestras LSV v2 ficticias.
 * @param {unknown} research Exportación UNIMET_WORLD_STATIC_RESEARCH_V1.
 * @returns {object} Datos del estudio, sin habilitación como modelo de práctica.
 */
export function validateUnimetWorldResearch(research) {
  if (
    !research ||
    research.format !== UNIMET_WORLD_FORMAT ||
    research.coordinateConvention !== UNIMET_WORLD_COORDINATES ||
    !Array.isArray(research.samples) ||
    !research.samples.length ||
    research.samples.length > 3000
  )
    throw new Error('Exportación UNIMET incompatible');
  const seen = new Set();
  for (const sample of research.samples) {
    if (
      !staticLetters.includes(sample.label) ||
      typeof sample.sourceSha256 !== 'string' ||
      !/^[0-9a-f]{64}$/.test(sample.sourceSha256) ||
      seen.has(sample.sourceSha256)
    )
      throw new Error('Etiqueta, procedencia o duplicado no válido');
    seen.add(sample.sourceSha256);
    assertPoints(sample.points);
    // Las posiciones del archivo deben seguir la misma normalización WORLD.
    const radius = Math.max(...sample.points.map((point) => Math.hypot(...point)));
    const center = [0, 1, 2].map(
      (axis) => sample.points.reduce((sum, point) => sum + point[axis], 0) / 21,
    );
    if (
      Math.abs(radius - 1) > 0.05 ||
      center.some((value) => Math.abs(value) > 0.05) ||
      Math.hypot(...[0, 1, 2].map((axis) => sample.points[9][axis] - sample.points[0][axis])) <
        1e-5
    )
      throw new Error('Los puntos no coinciden con la normalización WORLD de UNIMET');
  }
  return research;
}

/**
 * Busca vecinos geométricos solo en el espacio WORLD de UNIMET.
 * Devuelve distancias, NO una predicción LSV, un acierto ni una probabilidad.
 * Requiere datos de entrenamiento y una posterior evaluación independiente.
 * @param {object} research Archivo de investigación validado.
 * @param {number[][]} liveWorldPoints Landmarks WORLD actuales, nunca de imagen.
 * @param {number} [limit] Número de vecinos de referencia para inspección.
 * @returns {object[]} Etiquetas y distancias geométricas de investigación.
 */
export function nearestUnimetWorldReferences(research, liveWorldPoints, limit = 5) {
  validateUnimetWorldResearch(research);
  if (!Number.isInteger(limit) || limit < 1 || limit > 20)
    throw new Error('Número de vecinos inválido');
  const normalized = normalizeUnimetWorldPose(liveWorldPoints);
  return research.samples
    .map((sample) => ({
      label: sample.label,
      sourceSha256: sample.sourceSha256,
      distance: Math.sqrt(
        sample.points.reduce(
          (total, point, index) =>
            total +
            point.reduce(
              (sum, value, axis) => sum + (value - normalized[index][axis]) ** 2,
              0,
            ),
          0,
        ) / 63,
      ),
    }))
    .sort((a, b) => a.distance - b.distance || a.sourceSha256.localeCompare(b.sourceSha256))
    .slice(0, limit);
}
