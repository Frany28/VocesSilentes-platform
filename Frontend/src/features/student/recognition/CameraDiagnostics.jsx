import { useEffect, useState } from 'react';

/**
 * Lee la sesión existente en laboratorio local. Mantiene recuentos efímeros y la última lectura.
 * @param {{camera: object}} props Cámara ya abierta por el usuario.
 * @returns {import('react').ReactElement|null} Métricas técnicas, sin almacenar imágenes ni puntos.
 */
export function CameraDiagnostics({ camera }) {
  const [reading, setReading] = useState(null);
  const { subscribe } = camera;
  useEffect(() => {
    let frames = 0;
    let visible = 0;
    let losses = 0;
    let previous = false;
    let publishedAt = -Infinity;
    return subscribe((result, timing) => {
      if (!result) {
        setReading(null);
        return;
      }
      const detection = result.tracking;
      const present = detection.count > 0;
      frames += 1;
      if (present) visible += 1;
      if (previous && !present) losses += 1;
      previous = present;
      if (timing.time - publishedAt < 500) return;
      publishedAt = timing.time;
      setReading({
        frames,
        visible,
        losses,
        stable: detection.stable,
        label: detection.singleHand,
        raw: result.handedness?.flatMap(([item]) =>
          item && Number.isFinite(item.score)
            ? [`${item.categoryName} (${item.score.toFixed(3)})`]
            : [],
        ),
        duration: timing.detectionMs,
      });
    });
  }, [camera.sessionId, subscribe]);
  if (camera.state !== 'live' || !reading) return null;
  return (
    <details className="text-muted">
      <summary>Diagnóstico local de cámara</summary>
      <ul className="list-disc pl-5">
        <li>
          Observaciones con mano {reading.visible} de {reading.frames} · pérdidas {reading.losses}
        </li>
        <li>
          Seguimiento {reading.stable ? 'estable' : 'en adquisición o ambiguo'} · mano{' '}
          {reading.label ?? 'sin confirmar'}
        </li>
        <li>Lateralidad cruda y puntuación {reading.raw?.join(', ') || 'sin lectura'}</li>
        <li>
          Última detección{' '}
          {Number.isFinite(reading.duration) ? `${reading.duration.toFixed(1)} ms` : 'sin medición'}
        </li>
      </ul>
    </details>
  );
}
