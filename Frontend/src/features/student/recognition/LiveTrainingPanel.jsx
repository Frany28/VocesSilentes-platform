import { useState } from 'react';
import { CameraView } from './CameraView.jsx';
import { TrainingLetterReference } from './TrainingLetterReference.jsx';
import { LSV_MOTION_LETTERS } from '../../../../../shared/lsv/labels.js';
import { TrainingCapture } from './TrainingCapture.jsx';
import { NoneWorldCapture } from './NoneWorldCapture.jsx';
import { LocalConsonantCameraCheck } from './LocalConsonantCameraCheck.jsx';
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
export function LiveTrainingPanel({ camera, capture, collection, allowNoneWorld = false }) {
  const [letter, setLetter] = useState('A');
  const operation = useLocalModel({ lab: true });
  return (
    <div className="education-card camera-reference-grid">
      <div className="flex min-w-0 flex-col gap-4">
        <TrainingLetterReference letter={letter} />
        <CameraView camera={camera} />
        {camera.state === 'live' && (
          <DetectionStatus camera={camera} motion={LSV_MOTION_LETTERS.includes(letter)} />
        )}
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
      {allowNoneWorld && (
        <div className="flex flex-col gap-4">
          <NoneWorldCapture camera={camera} />
          <LocalConsonantCameraCheck camera={camera} />
        </div>
      )}
    </div>
  );
}
