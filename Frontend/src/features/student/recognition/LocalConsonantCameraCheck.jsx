import { useEffect, useRef, useState } from 'react';
import { Button } from '../../../components/ui/Button.jsx';
import { validatePortableSvm } from '../../../../../shared/lsv/unimet-svm-research.js';
import {
  assessUnimetRejectionResearch,
  validateUnimetRejectionResearch,
} from '../../../../../shared/lsv/unimet-rejection-research.js';

const CAPTURE_MS = 2000;

/**
 * Prueba local para comprobar el modelo propio con cámara, sin publicar pesos.
 * Solo muestra evidencia geométrica; nunca confirma que una letra LSV es correcta.
 * @param {{camera: object}} props Cámara de laboratorio ya autorizada.
 * @returns {import('react').ReactElement} Comparación local de investigación.
 */
export function LocalConsonantCameraCheck({ camera }) {
  const [model, setModel] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [report, setReport] = useState(null);
  const cancelRef = useRef(null);
  useEffect(() => () => cancelRef.current?.(), []);
  const openModel = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    setModel(null);
    setReport(null);
    if (!file) return;
    try {
      if (file.size > 1024 * 1024) throw new Error('Archivo superior a 1 MiB.');
      const parsed = JSON.parse(await file.text());
      validatePortableSvm(parsed);
      validateUnimetRejectionResearch(parsed, parsed.rejectionResearch);
      setModel(parsed);
      setError('');
    } catch {
      setError('El JSON no corresponde al modelo WORLD con rechazo de consonantes.');
    }
  };
  const analyze = () => {
    if (!model || busy || camera.state !== 'live') return;
    setError('');
    setReport(null);
    setBusy(true);
    const snapshots = [];
    const initialSession = camera.sessionId;
    let invalid = false;
    let currentHand = null;
    const unsubscribe = camera.subscribe((packet) => {
      const points = packet?.worldLandmarks;
      const category = packet?.handedness?.[0]?.[0]?.categoryName;
      if (
        !points ||
        points.length !== 1 ||
        !['Left', 'Right'].includes(category) ||
        packet?.momentaryLoss ||
        (currentHand && currentHand !== category)
      ) {
        invalid = true;
        return;
      }
      currentHand = category;
      snapshots.push(points[0].map((point) => [point.x, point.y, point.z]));
    });
    const timer = setTimeout(() => {
      unsubscribe();
      cancelRef.current = null;
      setBusy(false);
      if (invalid || camera.sessionId !== initialSession || snapshots.length < 8) {
        setError('No hubo una sola mano visible durante toda la captura. Repite la medición.');
        return;
      }
      try {
        const checks = snapshots.map((points) =>
          assessUnimetRejectionResearch(model, model.rejectionResearch, points),
        );
        const candidates = new Map();
        for (const check of checks)
          candidates.set(check.candidate, (candidates.get(check.candidate) ?? 0) + 1);
        const [candidate, count] = [...candidates].sort((a, b) => b[1] - a[1])[0];
        const stable = count / checks.length >= 0.8;
        const same = checks.filter((check) => check.candidate === candidate);
        const within = same.filter((check) => check.withinCalibratedDistance).length;
        setReport({
          candidate,
          frames: checks.length,
          stable,
          within: within / same.length,
          hand: currentHand,
        });
      } catch {
        setError('No se pudieron evaluar los puntos WORLD de esta captura.');
      }
    }, CAPTURE_MS);
    cancelRef.current = () => {
      clearTimeout(timer);
      unsubscribe();
    };
  };
  return (
    <section className="flex flex-col gap-3" aria-label="Evaluar modelo local de consonantes">
      <h3 className="[font:var(--type-h3)]">Comprobar consonantes con cámara (laboratorio)</h3>
      <p>
        Importa el JSON entrenado en tu dispositivo para revisar respuestas ante posturas reales. No
        se suben ni publican los pesos. Esto no valida lingüísticamente las señas ni habilita
        resultados del estudiante.
      </p>
      <label htmlFor="consonant-local-model">Modelo WORLD con rechazo (.json)</label>
      <input
        id="consonant-local-model"
        type="file"
        accept=".json,application/json"
        disabled={busy}
        onChange={openModel}
      />
      <Button
        disabled={!model || busy || camera.state !== 'live'}
        loading={busy}
        loadingLabel="Observando la mano…"
        onClick={analyze}
      >
        Medir una postura con cámara
      </Button>
      {error && <p role="alert">{error}</p>}
      {report && (
        <div role="status">
          <p>
            Mano: {report.hand === 'Left' ? 'izquierda' : 'derecha'}. Capturas reales:{' '}
            {report.frames}.
          </p>
          <p>
            {report.stable && report.within >= 0.8
              ? `Candidata geométrica: ${report.candidate}. No constituye confirmación de LSV.`
              : 'No hubo evidencia geométrica estable para proponer una consonante.'}
          </p>
          <p>
            Para reconocer letras en Práctica faltan negativos NONE, evaluación independiente y
            permisos.
          </p>
        </div>
      )}
    </section>
  );
}
