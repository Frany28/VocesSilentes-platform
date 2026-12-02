import { useState } from 'react';
import { CameraView } from './CameraView.jsx';
import { ManualReference } from './ManualReference.jsx';
import { TrainingCapture } from './TrainingCapture.jsx';
import { ModelInference } from './ModelInference.jsx';
import { useLocalModel } from './use-local-model.js';
import { CameraDiagnostics } from './CameraDiagnostics.jsx';
import { isLocalExperiment } from './local-experiment.js';
import { DetectionStatus } from './DetectionStatus.jsx';

/**
 * Conserva la captura de cámara existente junto a la nueva importación, compartiendo el mismo lote.
 * @param {{camera: object, capture: object, collection: object}} props Estado separado de presentación.
 * @returns {import('react').ReactElement} Referencia y captura consentida original.
 */
export function LiveTrainingPanel({ camera, capture, collection }) {
  const [letter, setLetter] = useState('A');
  const operation = useLocalModel({ lab: true });
  return (
    <div className="education-card camera-reference-grid">
      <div className="flex min-w-0 flex-col gap-4">
        {letter === 'NONE' ? (
          <p className="text-muted">
            NONE · postura o transición real revisada con una mano visible.
          </p>
        ) : (
          <ManualReference letter={letter} compact laboratory />
        )}
        <CameraView camera={camera} />
        {camera.state === 'live' && <DetectionStatus camera={camera} />}
        {isLocalExperiment() && <CameraDiagnostics camera={camera} />}
        <ModelInference
          operation={operation}
          capture={capture}
          camera={camera}
          target={letter === 'NONE' ? undefined : letter}
          lab
        />
      </div>
      <TrainingCapture
        camera={camera}
        capture={capture}
        collection={collection}
        letter={letter}
        onLetter={setLetter}
      />
    </div>
  );
}
