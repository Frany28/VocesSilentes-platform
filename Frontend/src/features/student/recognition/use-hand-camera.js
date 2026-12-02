import { useCallback, useEffect, useRef, useState } from 'react';
import { startCameraSession } from './camera-session.js';
import { createHandTracker } from '../../../../../shared/lsv/hand-tracker.js';
import { handGuidance } from './hand-guidance.js';

const messages = {
  NotAllowedError:
    'El permiso de cámara fue denegado. Puedes habilitarlo en tu navegador y reintentar.',
  NotFoundError: 'No encontramos una cámara disponible.',
  NotReadableError: 'La cámara está ocupada o no se puede abrir.',
  CAMERA_ENDED: 'Se desconectó la cámara. Conéctala y vuelve a activarla.',
};

/**
 * Controla cámara local, permisos y subscripción a resultados reales; nunca la activa durante el montaje.
 * @param {Function} [onHand] Referencia visual automática después de estabilizar una mano.
 * @returns {object} Estado, refs, activación, cierre y frames para intentos explícitos.
 */
export function useHandCamera(onHand) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const active = useRef(null);
  const listeners = useRef(new Set());
  const [state, setState] = useState('off');
  const [error, setError] = useState('');
  const [errorCode, setErrorCode] = useState(null);
  const [detection, setDetection] = useState(null);
  const [sessionId, setSessionId] = useState('');
  const stop = useCallback(() => {
    active.current?.abort();
    active.current = null;
    setState('off');
    setDetection(null);
    listeners.current.forEach((listener) => listener(null));
  }, []);
  useEffect(() => {
    const hidden = () => {
      if (document.hidden) stop();
    };
    const leave = () => stop();
    document.addEventListener('visibilitychange', hidden);
    window.addEventListener('pagehide', leave);
    return () => {
      active.current?.abort();
      document.removeEventListener('visibilitychange', hidden);
      window.removeEventListener('pagehide', leave);
    };
  }, [stop]);
  const start = async () => {
    if (active.current) return;
    setError('');
    setErrorCode(null);
    if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) {
      setState('error');
      setError('La cámara necesita HTTPS o localhost y un navegador compatible.');
      return;
    }
    const controller = new AbortController();
    const id = crypto.randomUUID();
    setSessionId(id);
    const tracker = createHandTracker(id);
    let referenceHand;
    let lastVisibleAt = -Infinity;
    let missingFrames = 0;
    active.current = controller;
    const failure = (cause, source) => {
      if (controller.signal.aborted) return;
      controller.abort();
      active.current = null;
      setDetection(null);
      setState('error');
      setErrorCode(source === 'detector' ? 'DETECTOR_ERROR' : null);
      setError(
        source === 'detector'
          ? 'El detector de manos no pudo funcionar. Vuelve a activar la cámara para reintentarlo.'
          : (messages[cause.message] ??
              messages[cause.name] ??
              'No se pudo iniciar la cámara. Vuelve a intentarlo.'),
      );
      listeners.current.forEach((listener) => listener(null));
    };
    try {
      await startCameraSession({
        video: videoRef.current,
        canvas: canvasRef.current,
        signal: controller.signal,
        onState: setState,
        onError: failure,
        onFrame: (result, timing) => {
          if (controller.signal.aborted) return;
          const tracking = tracker.update(result, timing);
          const { count, stable, singleHand, width, height } = tracking;
          const guidance = handGuidance(result);
          missingFrames = count ? 0 : missingFrames + 1;
          if (count) lastVisibleAt = timing.time;
          const momentaryLoss = missingFrames === 1 && timing.time - lastVisibleAt <= 400;
          if (!momentaryLoss)
            setDetection((previous) =>
              previous?.count === count &&
              previous.stable === stable &&
              previous.singleHand === singleHand &&
              previous.width === width &&
              previous.height === height &&
              previous.guidance.state === guidance.state
                ? previous
                : { count, stable, singleHand, width, height, guidance },
            );
          if (singleHand && singleHand !== referenceHand) {
            referenceHand = singleHand;
            onHand?.(singleHand);
          }
          const frame = { ...result, tracking, guidance, momentaryLoss };
          listeners.current.forEach((listener) => listener(frame, timing));
        },
      });
    } catch (cause) {
      failure(cause);
    }
  };
  const subscribe = useCallback((listener) => {
    listeners.current.add(listener);
    return () => listeners.current.delete(listener);
  }, []);
  return {
    videoRef,
    canvasRef,
    state,
    error,
    errorCode,
    hands: detection?.count ?? 0,
    detection,
    hand: detection?.singleHand ?? null,
    sessionId,
    start,
    stop,
    subscribe,
  };
}
