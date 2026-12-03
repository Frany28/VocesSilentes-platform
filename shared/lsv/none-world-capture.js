/**
 * Contrato aislado para negativos WORLD reales de UNIMET.
 * No es JSON LSV v2 ni certifica que un gesto sea lingüísticamente NONE.
 */
export const NONE_WORLD_FORMAT = 'VOCESSILENTES_NONE_WORLD_CAPTURE_V1';
const partitions = ['train', 'validation', 'test'];

export function validateNoneWorldCapture(value) {
  if (
    value?.format !== NONE_WORLD_FORMAT ||
    value.label !== 'NONE' ||
    value.reviewStatus !== 'PENDING_LSV_REVIEW' ||
    value.coordinateConvention !== 'MEDIAPIPE_WORLD_UNMIRRORED' ||
    value.consent !== true ||
    !/^[a-z0-9_-]{1,64}$/.test(value.participantId ?? '') ||
    !/^[a-z0-9_-]{1,64}$/.test(value.sessionId ?? '') ||
    !partitions.includes(value.partition) ||
    !['Left', 'Right'].includes(value.hand) ||
    !Array.isArray(value.frames) ||
    value.frames.length < 12 ||
    value.frames.length > 120
  )
    throw new Error('Captura NONE WORLD incompleta o sin consentimiento');
  let last = -Infinity;
  for (const frame of value.frames) {
    if (
      !Number.isFinite(frame.t) ||
      frame.t <= last ||
      !Array.isArray(frame.points) ||
      frame.points.length !== 21 ||
      frame.points.some(
        (point) =>
          !Array.isArray(point) ||
          point.length !== 3 ||
          point.some((coordinate) => !Number.isFinite(coordinate) || Math.abs(coordinate) > 10),
      )
    )
      throw new Error('Los frames WORLD deben ser continuos, tridimensionales y reales');
    last = frame.t;
  }
  if (value.frames.at(-1).t - value.frames[0].t < 800)
    throw new Error('Se requieren al menos 800 ms de observación continua');
  const middle = value.frames[Math.floor(value.frames.length / 2)].points;
  const palm = Math.hypot(...middle[9].map((v, i) => v - middle[0][i]));
  if (palm < 1e-6) throw new Error('Geometría de palma degenerada');
  return value;
}
