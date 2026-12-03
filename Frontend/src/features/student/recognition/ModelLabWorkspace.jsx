import { useState } from 'react';
import { TrainingSourceSelector } from './TrainingSourceSelector.jsx';
import { ConfirmationDialog } from '../../../components/ui/ConfirmationDialog.jsx';
import { useDraftLeave } from '../../../hooks/use-draft-leave.js';
import { useHandCamera } from './use-hand-camera.js';
import { useSequenceCapture } from './use-sequence-capture.js';
import { useTrainingSamples } from './use-training-samples.js';
import { useLocalVideos } from './use-local-videos.js';
import { useVideoProcessing } from './use-video-processing.js';
import { LiveTrainingPanel } from './LiveTrainingPanel.jsx';
import { UnimetWorldResearchPanel } from './UnimetWorldResearchPanel.jsx';
import { VideoTrainingPanel } from './VideoTrainingPanel.jsx';
import { TrainingSamples } from './TrainingSamples.jsx';
import { TrainingCoverage } from './TrainingCoverage.jsx';
import { ModelTraining } from './ModelTraining.jsx';
import { Select } from '../../../components/ui/Select.jsx';
import { isLocalExperiment } from './local-experiment.js';
import { LocalExperimentAssets } from './LocalExperimentAssets.jsx';
import { useAuth } from '../../auth/use-auth.js';
import { PILOT_LABELS } from '../../../../../shared/lsv/coverage.js';

/**
 * Coordina importación y cámara con un lote local común y guardas de pérdida, sin progreso académico.
 * @returns {import('react').ReactElement} Laboratorio USER con captura, revisión, cobertura y entrenamiento.
 */
export function ModelLabWorkspace() {
  const { user } = useAuth();
  const [flow, setFlow] = useState('local');
  const draftKey = JSON.stringify([user.id, flow]);
  return <ModelLabSession key={draftKey} flow={flow} onFlow={setFlow} draftKey={draftKey} />;
}

function ModelLabSession({ flow, onFlow, draftKey }) {
  const [mode, setMode] = useState('camera');
  const experimental = flow === 'local';
  const labels = flow === 'vowels' ? PILOT_LABELS : undefined;
  const camera = useHandCamera();
  const capture = useSequenceCapture(camera);
  const collection = useTrainingSamples(experimental, { draftKey, labels });
  const files = useLocalVideos();
  const operation = useVideoProcessing();
  const busy =
    capture.pending ||
    operation.pending ||
    files.pending ||
    collection.draft.loading ||
    collection.draft.pending;
  const dirty = collection.dirty || Boolean(operation.preview || capture.frames);
  const leave = useDraftLeave(dirty, busy, '/student');
  return (
    <>
      <Select
        label="Flujo de entrenamiento"
        value={flow}
        disabled={busy}
        onChange={(event) => {
          const next = event.target.value;
          leave.requestLeave(() => onFlow(next));
        }}
      >
        <option value="local">Practicar con muestras propias</option>
        <option value="vowels">Piloto revisado de vocales y NONE</option>
        <option value="reviewed">Entrenamiento con revisión y evaluación independiente</option>
      </Select>
      {experimental && isLocalExperiment() && (
        <LocalExperimentAssets collection={collection} busy={busy} />
      )}
      <TrainingSourceSelector
        mode={mode}
        busy={busy}
        onChange={(value) => {
          camera.stop();
          capture.clear();
          setMode(value);
        }}
      />
      {mode === 'camera' ? (
        <LiveTrainingPanel camera={camera} capture={capture} collection={collection} />
      ) : (
        <VideoTrainingPanel files={files} operation={operation} collection={collection} />
      )}
      {mode === 'camera' && <UnimetWorldResearchPanel camera={camera} />}
      <TrainingSamples
        collection={collection}
        busy={busy}
        onPreview={(sample) => {
          if (busy) return;
          camera.stop();
          capture.clear();
          setMode('video');
          if (files.preview(sample)) {
            operation.clear();
          }
        }}
      />
      {!experimental && <TrainingCoverage samples={collection.samples} labels={labels} />}
      <ModelTraining samples={collection.samples} experimental={experimental} labels={labels} />
      {leave.confirm && (
        <ConfirmationDialog
          title="¿Salir del lote sin guardar los cambios?"
          confirm="Salir del lote"
          onConfirm={leave.proceed}
          onCancel={leave.cancel}
        >
          Los cambios que siguen solo en memoria se pierden al salir.
        </ConfirmationDialog>
      )}
    </>
  );
}
