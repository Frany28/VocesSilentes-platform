import { useState } from 'react';
import { Button } from '../../../components/ui/Button.jsx';
import { Alert } from '../../../components/ui/Alert.jsx';
import { TrainingSampleFields } from './TrainingSampleFields.jsx';
import { SequenceCaptureExport } from './SequenceCaptureExport.jsx';
import { SamplePreview } from './SamplePreview.jsx';
import { trainingSequence } from '../../../../../shared/lsv/sequence-quality.js';

function captureIssue(frames, label) {
  if (!frames) return null;
  try {
    trainingSequence({ frames, label });
    return null;
  } catch (error) {
    return error.message;
  }
}

/**
 * Solicita etiqueta, código consistente por persona y consentimiento antes de recopilar puntos para entrenar.
 * @param {{camera: object, capture: object, collection: object, letter: string, onLetter: Function}} props Laboratorio local.
 * @returns {import('react').ReactElement} Preparación de una muestra, nunca un ejercicio calificado.
 */
export function TrainingCapture({ camera, capture, collection, letter, onLetter }) {
  const [metadata, setMetadata] = useState({
    participantId: '',
    partition: 'train',
    consent: false,
    requestedHand: 'AUTO',
  });
  const { participantId, consent, requestedHand } = metadata;
  const clear = () => capture.clear();
  const consented = consent && /^[a-z0-9_-]{1,64}$/.test(participantId);
  const ready = camera.state === 'live' && consented;
  const matchingHand = requestedHand === 'AUTO' || capture.frames?.[0]?.hand === requestedHand;
  const issue = captureIssue(capture.frames, letter);
  const saving = collection.draft?.loading || collection.draft?.pending;
  return (
    <section
      className="flex min-w-0 flex-col gap-4"
      aria-label="Recopilar muestras de entrenamiento"
    >
      <h2 className="[font:var(--type-h3)]">Recopilar una muestra</h2>
      <TrainingSampleFields
        metadata={{ ...metadata, label: letter }}
        labels={collection.labels}
        disabled={capture.pending}
        onChange={(field, value) => {
          clear();
          if (field === 'label') onLetter(value);
          else
            setMetadata((current) => ({
              ...current,
              [field]: value,
              ...(field === 'participantId' ? { consent: false } : {}),
            }));
        }}
      />
      <div className="camera-actions">
        <Button
          loading={capture.pending}
          loadingLabel="Capturando 3 segundos…"
          disabled={!ready}
          onClick={() => capture.capture()}
        >
          Capturar muestra
        </Button>
        <Button
          variant="secondary"
          icon={null}
          disabled={
            !ready ||
            !capture.frames ||
            !matchingHand ||
            capture.pending ||
            saving ||
            Boolean(issue)
          }
          onClick={() => {
            if (collection.add({ ...metadata, label: letter }, capture.frames, capture.sessionId))
              clear();
          }}
        >
          {collection.draft?.copy?.samples
            ? 'Guardar muestra en el lote'
            : 'Guardar muestra en memoria'}
        </Button>
        <Button
          variant="secondary"
          icon={null}
          disabled={!capture.frames || capture.pending}
          onClick={clear}
        >
          Descartar captura
        </Button>
      </div>
      <SequenceCaptureExport
        capture={capture}
        metadata={{ participantId, label: letter, consent }}
        ready={consented}
      />
      {capture.frames && (
        <>
          <p role="status">
            {letter} · mano {capture.frames[0].hand === 'Left' ? 'izquierda' : 'derecha'} ·{' '}
            {capture.frames.length} fotogramas ·{' '}
            {((capture.frames.at(-1).t - capture.frames[0].t) / 1000).toLocaleString('es', {
              maximumFractionDigits: 2,
            })}{' '}
            s.
            {issue
              ? ` Revisa la calidad: ${issue}`
              : ' Comprobación técnica superada. Pendiente de revisión LSV.'}
          </p>
          <details>
            <summary>Inspeccionar puntos de la captura</summary>
            <SamplePreview sample={{ frames: capture.frames }} />
          </details>
        </>
      )}
      {capture.frames && !matchingHand && (
        <p role="status">
          La mano observada no coincide con la solicitada. Repite la captura sin reflejarla.
        </p>
      )}
      {capture.error && (
        <Alert tone="error" title="Repite la muestra">
          {capture.error}
        </Alert>
      )}
    </section>
  );
}
