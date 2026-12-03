import { useCallback, useEffect, useRef, useState } from 'react';
import './recognition.css';
import './workspace-attempt.css';
import { Button } from '../../../components/ui/Button.jsx';
import { CameraControls } from './CameraControls.jsx';
import { CameraView } from './CameraView.jsx';
import { ManualReference } from './ManualReference.jsx';
import { useHandCamera } from './use-hand-camera.js';
import { assessUnimetRejectionResearch } from '../../../../../shared/lsv/unimet-rejection-research.js';

const STATIC_CONSONANTS = [...'BCDFGHKLMNPQRSTVWXY'];
const HOLD_MS = 1400;
const RESET_MS = 650;
const MIN_FRAMES = 8;

/**
 * Prueba piloto local de reconocimiento automático de consonantes estáticas.
 * No califica, no persiste puntuaciones y evita confirmar señas con mano izquierda
 * sin muestras validadas de esa lateralidad.
 * @param {{letter: string, model: object, onContinue?: Function, onReferenceHand?: Function}} props Práctica local.
 * @returns {import('react').ReactElement} Cámara con rechazo y resultado orientativo.
 */
export function ConsonantPilotPractice({ letter, model, onContinue, onReferenceHand }) {
  const camera = useHandCamera(onReferenceHand);
  const [result, setResult] = useState(null);
  const [message, setMessage] = useState('Activa la cámara para comenzar.');
  const tracking = useRef({
    startedAt: null,
    absentAt: null,
    ready: true,
    samples: [],
    hand: null,
  });
  const lastResult = useRef(null);
  const analyze = useCallback(
    (samples, hand) => {
      if (hand !== 'Right') {
        return {
          match: false,
          title: 'No se pudo reconocer la seña',
          detail:
            'La mano izquierda se detectó, pero este modelo aún no tiene cobertura validada para ella.',
        };
      }
      try {
        const checks = samples.map((points) =>
          assessUnimetRejectionResearch(model, model.rejectionResearch, points),
        );
        const good = checks.filter((check) => check.withinCalibratedDistance);
        const matched = good.filter((check) => check.candidate === letter);
        const different = good.filter((check) => check.candidate !== letter);
        // Un acierto requiere mayoría consistente y distancia calibrada, no solo clase forzada.
        const match = matched.length >= Math.ceil(checks.length * 0.8) && different.length === 0;
        return {
          match,
          title: match
            ? 'Posible coincidencia con la seña solicitada'
            : 'No se pudo reconocer la seña',
          detail: match
            ? `El modelo identificó una configuración parecida a ${letter}. Compara tu mano con la referencia: el resultado puede equivocarse.`
            : `La captura no mostró una coincidencia suficiente con ${letter}. Ajusta tu mano y vuelve a intentarlo.`,
        };
      } catch {
        return {
          match: false,
          title: 'No se pudo reconocer la seña',
          detail:
            'No fue posible analizar esta captura. Mantén una sola mano visible e inténtalo de nuevo.',
        };
      }
    },
    [letter, model],
  );
  useEffect(() => {
    tracking.current = { startedAt: null, absentAt: null, ready: true, samples: [], hand: null };
    lastResult.current = null;
    setResult(null);
    setMessage('Activa la cámara y mantén una mano dentro del recuadro.');
    return camera.subscribe((packet, timing) => {
      const state = tracking.current;
      if (!packet || !Number.isFinite(timing?.time)) return;
      const world = packet.worldLandmarks;
      const hand = packet.tracking?.singleHand;
      const valid =
        world?.length === 1 &&
        packet.landmarks?.length === 1 &&
        ['Left', 'Right'].includes(hand) &&
        packet.guidance?.ready &&
        !packet.momentaryLoss;
      if (!valid) {
        state.startedAt = null;
        state.samples = [];
        if (state.absentAt == null) state.absentAt = timing.time;
        if (timing.time - state.absentAt >= RESET_MS) {
          state.ready = true;
          state.hand = null;
        }
        return;
      }
      state.absentAt = null;
      if (!state.ready) return;
      if (state.hand && state.hand !== hand) {
        state.startedAt = null;
        state.samples = [];
      }
      state.hand = hand;
      const points = world[0].map(({ x, y, z }) => [x, y, z]);
      if (points.length !== 21 || points.some((p) => p.some((v) => !Number.isFinite(v)))) {
        state.startedAt = null;
        state.samples = [];
        return;
      }
      state.startedAt ??= timing.time;
      state.samples.push(points);
      if (state.samples.length > 45) state.samples.shift();
      if (timing.time - state.startedAt >= HOLD_MS && state.samples.length >= MIN_FRAMES) {
        state.ready = false;
        const evaluation = analyze(state.samples.slice(-15), hand);
        lastResult.current = evaluation;
        setResult(evaluation);
        setMessage('Retira la mano del encuadre y vuelve a colocarla para repetir.');
      }
    });
  }, [camera.subscribe, analyze, letter]);
  const displayed = result || lastResult.current;
  return (
    <section
      className="camera-exercise flex w-full flex-col gap-4"
      aria-label="Práctica piloto de consonantes"
    >
      <p className="text-muted" role="note">
        Reconocimiento piloto de consonantes estáticas con datos UNIMET. Puede equivocarse; no se
        usa para evaluar ni calificar el aprendizaje. El modelo funciona localmente en tu navegador.
      </p>
      <div className="camera-workspace">
        <aside className="practice-reference" aria-label="Referencia de la seña">
          <h3>Referencia de la letra {letter}</h3>
          <ManualReference letter={letter} compact educational />
          <p>
            Mantén la mano derecha formando la letra durante unos segundos. La captura se analiza
            automáticamente.
          </p>
        </aside>
        <div className="practice-live">
          <CameraView camera={camera} target={letter} controls={false} educational />
        </div>
        <div className="practice-feedback">
          <section className="workspace-attempt" aria-label="Resultado piloto" role="status">
            <h3>
              {displayed?.title ??
                (camera.state === 'live' ? 'Esperando tu seña' : 'Cámara desactivada')}
            </h3>
            <p>
              {displayed?.detail ??
                (camera.state === 'live'
                  ? 'Coloca una sola mano en el recuadro y mantén la posición.'
                  : 'Activa la cámara cuando estés listo.')}
            </p>
            <p>{message}</p>
            <CameraControls camera={camera} compact />
            {onContinue && (
              <Button variant="secondary" icon={null} onClick={onContinue}>
                Continuar práctica
              </Button>
            )}
          </section>
        </div>
      </div>
    </section>
  );
}

export const pilotConsonants = Object.freeze(STATIC_CONSONANTS);
