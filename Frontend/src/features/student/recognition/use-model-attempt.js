import { useCaptureCountdown } from './use-capture-countdown.js';
import { useAutoCapture } from './use-auto-capture.js';
import { attemptStatus } from './attempt-status.js';
import { recognitionSupports } from './recognition-support.js';
import { hasRealHandExamples } from './practice-hand-support.js';
import { LSV_MOTION_LETTERS } from '../../../../../shared/lsv/labels.js';
import { useEffect } from 'react';

/**
 * Coordina captura automática e inferencia por la lateralidad observada, sin selector ni calificación.
 * @param {{operation: object, capture: object, camera: object, target?: string, lab: boolean}} options Estado real.
 * @returns {object} Acciones y estados del intento; la falta de cobertura produce abstención del modelo.
 */
export function useModelAttempt({ operation, capture, camera, target, lab }) {
  const auto = !lab;
  const handsFree =
    auto &&
    operation.model?.usage !== 'EDUCATIONAL_DEMONSTRATION' &&
    !LSV_MOTION_LETTERS.includes(target);
  const countdown = useCaptureCountdown();
  const { subscribe } = camera;
  const { cancel } = countdown;
  useEffect(
    () =>
      subscribe((result) => {
        if (!result) cancel();
      }),
    [subscribe, cancel],
  );
  const supported = lab || recognitionSupports(target, operation.model);
  const busy = capture.pending || countdown.count !== null;
  const live = camera.state === 'live';
  const sameSession = !capture.sessionId || capture.sessionId === camera.sessionId;
  const handUnsupported = Boolean(
    auto &&
    operation.model &&
    camera.hand &&
    !hasRealHandExamples(operation.model, target, camera.hand),
  );
  const clear = () => {
    operation.clear();
    capture.clear();
  };
  const capturing = (after) => {
    clear();
    capture.capture(
      operation.model
        ? (frames, sequence) => operation.predict(frames, sequence, target)
        : undefined,
      after,
    );
  };
  const automatic = useAutoCapture(camera, {
    enabled:
      handsFree && supported && live && !busy && !handUnsupported && Boolean(operation.model),
    onTrigger: capturing,
  });
  return {
    auto,
    handsFree,
    countdown,
    busy,
    live,
    sameSession,
    supported,
    hand: camera.hand,
    handUnsupported,
    automatic,
    manual: () => {
      if (!live || busy || !supported || (auto && !operation.model)) return;
      clear();
      if (handsFree) automatic.pauseUntilReposition();
      countdown.start(() => capturing());
    },
    shown:
      live &&
      !busy &&
      sameSession &&
      operation.result &&
      operation.result.target === (target ?? null) &&
      operation.result.frames === capture.frames,
    status: attemptStatus({
      ...countdown,
      ...capture,
      live,
      auto,
      phase: automatic.phase,
    }),
  };
}
