import { useEffect, useRef, useState } from 'react';
import { Button } from '../../../components/ui/Button.jsx';
import { Input } from '../../../components/ui/Input.jsx';
import { Select } from '../../../components/ui/Select.jsx';
import { Checkbox } from '../../../components/ui/Checkbox.jsx';
import {
  NONE_WORLD_FORMAT,
  validateNoneWorldCapture,
} from '../../../../../shared/lsv/none-world-capture.js';
import { downloadJson } from './download-json.js';

const DURATION_MS = 2500;
const LIMIT = 1024 * 1024;

/**
 * Recopila negativos auténticos en coordenadas WORLD del mismo detector.
 * No confirma la etiqueta ni entrena el modelo automáticamente.
 * @param {{camera: object}} props Detector activo en el laboratorio.
 * @returns {import('react').ReactElement} Captura y exportación locales, previa autorización.
 */
export function NoneWorldCapture({ camera }) {
  const [participantId, setParticipantId] = useState('');
  const [partition, setPartition] = useState('train');
  const [consent, setConsent] = useState(false);
  const [description, setDescription] = useState('');
  const [busy, setBusy] = useState(false);
  const [ready, setReady] = useState(null);
  const [message, setMessage] = useState('');
  const cancel = useRef(null);
  useEffect(() => () => cancel.current?.(), []);
  const capture = () => {
    if (
      busy ||
      camera.state !== 'live' ||
      !consent ||
      !/^[a-z0-9_-]{1,64}$/.test(participantId) ||
      description.trim().length < 10
    )
      return;
    setMessage('');
    setReady(null);
    setBusy(true);
    const frames = [];
    let hand = null;
    let start = null;
    let invalid = false;
    let ended = false;
    const sessionId = camera.sessionId;
    const stop = camera.subscribe((packet, timing) => {
      if (ended) return;
      const hands = packet?.worldLandmarks;
      const imageHands = packet?.landmarks;
      const observed = packet?.handedness?.[0]?.[0]?.categoryName;
      if (
        hands?.length !== 1 ||
        imageHands?.length !== 1 ||
        !['Left', 'Right'].includes(observed) ||
        (hand !== null && hand !== observed) ||
        packet?.momentaryLoss
      ) {
        invalid = true;
        return;
      }
      hand = observed;
      const timestamp = timing?.time;
      if (!Number.isFinite(timestamp)) {
        invalid = true;
        return;
      }
      start ??= timestamp;
      const points = hands[0].map(({ x, y, z }) => [x, y, z]);
      frames.push({ t: timestamp - start, points });
    });
    const timer = setTimeout(() => {
      ended = true;
      stop();
      cancel.current = null;
      setBusy(false);
      if (invalid || camera.sessionId !== sessionId || !hand) {
        setMessage('La mano no permaneció visible y continua. Repite la captura.');
        return;
      }
      try {
        const sample = validateNoneWorldCapture({
          format: NONE_WORLD_FORMAT,
          coordinateConvention: 'MEDIAPIPE_WORLD_UNMIRRORED',
          label: 'NONE',
          reviewStatus: 'PENDING_LSV_REVIEW',
          consent: true,
          participantId,
          sessionId,
          partition,
          hand,
          negativeDescription: description.trim(),
          frames,
        });
        setReady(sample);
        setMessage(
          'Captura WORLD preparada. Revisa la ejecución original antes de etiquetar o entrenar.',
        );
      } catch (error) {
        setMessage(error.message);
      }
    }, DURATION_MS);
    cancel.current = () => {
      ended = true;
      clearTimeout(timer);
      stop();
    };
  };
  return (
    <section className="education-card flex flex-col gap-3" aria-label="Capturar negativos WORLD">
      <h2 className="[font:var(--type-h3)]">Recopilar señas no reconocidas (NONE)</h2>
      <p>
        Esta herramienta del laboratorio registra gestos reales que NO representen ninguna de las 27
        letras LSV. No captures una letra auténtica con una etiqueta falsa. No almacena vídeo y no
        activa resultados del alumnado.
      </p>
      <Input
        label="Código de participante (sin nombres)"
        value={participantId}
        disabled={busy}
        onChange={(event) => {
          setReady(null);
          setParticipantId(event.target.value.toLowerCase());
        }}
      />
      <Select
        label="Grupo de captura"
        value={partition}
        disabled={busy}
        onChange={(event) => {
          setReady(null);
          setPartition(event.target.value);
        }}
      >
        <option value="train">Entrenamiento</option>
        <option value="validation">Calibración</option>
        <option value="test">Prueba con participantes distintos</option>
      </Select>
      <Input
        label="Descripción del gesto observado (mínimo 10 caracteres)"
        value={description}
        disabled={busy}
        onChange={(event) => {
          setReady(null);
          setDescription(event.target.value);
        }}
      />
      <Checkbox
        checked={consent}
        disabled={busy}
        onChange={(event) => {
          setReady(null);
          setConsent(event.target.checked);
        }}
      >
        Confirmo que la persona dio consentimiento para recopilar y exportar los puntos
        tridimensionales de su mano con fines de entrenamiento.
      </Checkbox>
      <p className="text-muted">
        Coloca una sola mano en el encuadre. Para separar datos, cada persona debe permanecer en un
        único grupo. El archivo queda pendiente de revisión LSV.
      </p>
      <div className="camera-actions">
        <Button
          disabled={
            busy ||
            camera.state !== 'live' ||
            !consent ||
            !/^[a-z0-9_-]{1,64}$/.test(participantId) ||
            description.trim().length < 10
          }
          loading={busy}
          loadingLabel="Registrando puntos WORLD…"
          onClick={capture}
        >
          Capturar gesto NONE
        </Button>
        <Button
          variant="secondary"
          icon={null}
          disabled={!ready || busy}
          onClick={() => {
            const sample = validateNoneWorldCapture(ready);
            downloadJson(sample, `none-world-${crypto.randomUUID()}.json`, LIMIT);
          }}
        >
          Exportar captura WORLD
        </Button>
      </div>
      {message && <p role="status">{message}</p>}
    </section>
  );
}
