import { useEffect, useRef, useState } from 'react';
import {
  nearestUnimetWorldReferences,
  validateUnimetWorldResearch,
} from '../../../../../shared/lsv/unimet-world-pose.js';
import { Button } from '../../../components/ui/Button.jsx';

/**
 * Investigación opcional con landmarks WORLD reales. No participa en
 * la clasificación, progreso o calificación de estudiantes.
 * @param {{camera: object}} props Cámara del laboratorio, activada por el usuario.
 */
export function UnimetWorldResearchPanel({ camera }) {
  const [research, setResearch] = useState(null);
  const [message, setMessage] = useState('');
  const [neighbors, setNeighbors] = useState(null);
  const liveWorld = useRef(null);
  useEffect(() => {
    const unsubscribe = camera.subscribe((result) => {
      // No confundir múltiples manos ni asignar una mano sin procedencia.
      liveWorld.current =
        result?.worldLandmarks?.length === 1 && result?.landmarks?.length === 1
          ? result.worldLandmarks[0].map((point) => [point.x, point.y, point.z])
          : null;
    });
    return () => {
      liveWorld.current = null;
      unsubscribe();
    };
  }, [camera.subscribe]);

  const openResearch = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    setNeighbors(null);
    setResearch(null);
    setMessage('');
    if (!file) return;
    if (file.size > 8 * 1024 * 1024) {
      setMessage('El archivo supera el máximo local de 8 MB.');
      return;
    }
    try {
      const parsed = validateUnimetWorldResearch(JSON.parse(await file.text()));
      setResearch(parsed);
    } catch {
      setMessage('El archivo no es una exportación WORLD válida de UNIMET.');
    }
  };

  const compare = () => {
    setNeighbors(null);
    setMessage('');
    if (camera.state !== 'live' || !liveWorld.current) {
      setMessage('Activa la cámara y muestra exactamente una mano.');
      return;
    }
    try {
      setNeighbors(nearestUnimetWorldReferences(research, liveWorld.current));
    } catch {
      setMessage('Los puntos WORLD actuales no permiten una comparación válida.');
    }
  };

  return (
    <section className="education-card flex flex-col gap-3" aria-label="Comparación geométrica UNIMET">
      <h2 className="[font:var(--type-h3)]">Comparar posturas UNIMET (investigación)</h2>
      <p>
        Carga una exportación WORLD de UNIMET para comparar la postura actual de tu mano.
        Estas distancias geométricas no identifican ni validan una letra de LSV.
        El archivo y los puntos se procesan solo en este navegador.
      </p>
      <label className="flex flex-col gap-2">
        <span>Archivo JSON de investigación UNIMET</span>
        <input
          type="file"
          accept=".json,application/json"
          onChange={openResearch}
          aria-label="Seleccionar exportación UNIMET WORLD"
        />
      </label>
      {research && (
        <p role="status">
          {research.samples.length} posturas de referencia cargadas. Sin NONE, Ñ ni
          trayectorias de J y Z.
        </p>
      )}
      <div className="camera-actions">
        <Button
          disabled={!research || camera.state !== 'live'}
          onClick={compare}
        >
          Comparar postura actual
        </Button>
      </div>
      {message && <p role="alert">{message}</p>}
      {neighbors && (
        <div role="status" className="flex flex-col gap-2">
          <p>
            Vecinos geométricos más cercanos (distancia menor = postura más parecida).
            No representa precisión ni reconocimiento de una seña.
          </p>
          <ol className="list-decimal pl-5">
            {neighbors.map((item) => (
              <li key={item.sourceSha256}>
                Referencia {item.label}: distancia {item.distance.toFixed(5)}
              </li>
            ))}
          </ol>
        </div>
      )}
    </section>
  );
}
