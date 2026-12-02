import { Button } from '../../../components/ui/Button.jsx';
import { AttemptResult } from './AttemptResult.jsx';
import { practiceMessages } from './practice-feedback.js';
import { abstentionAdvice } from './recognition-support.js';
import { LSV_MOTION_LETTERS } from '../../../../../shared/lsv/labels.js';

/**
 * Controles y retroalimentación del estudiante; comparte el intento coordinado con el visor.
 * @param {{attempt: object, operation: object, capture: object, target?: string,
 * onContinue?: Function, onReference?: Function}} props Estados reales y siguiente paso opcional.
 * @returns {import('react').ReactElement} Resultado inmediato y acciones, sin configuración del laboratorio.
 */
export function StudentAttempt({ attempt, operation, capture, target, onContinue, onReference }) {
  const { countdown, supported, handUnsupported, busy, live, automatic, manual, shown } = attempt;
  const retry = () => {
    operation.clear();
    capture.clear();
    automatic.rearm();
  };
  if (!supported)
    return (
      <div className="student-attempt">
        <p className="attempt-status" data-feedback="REFERENCE_ONLY">
          {operation.model
            ? `El modelo activo aún no tiene ejemplos de ${target}. ${practiceMessages.REFERENCE_ONLY}`
            : 'Puedes practicar por observación. El reconocimiento necesita un modelo activado desde el laboratorio.'}
        </p>
        {onContinue && (
          <Button variant="secondary" icon={null} onClick={onContinue}>
            Continuar práctica
          </Button>
        )}
      </div>
    );
  let message = LSV_MOTION_LETTERS.includes(target)
    ? 'Pulsa «Capturar intento» y realiza el movimiento completo cuando empiece la captura.'
    : 'Forma la seña dentro del recuadro: la captura empieza sola.';
  if (shown && live) message = 'Para otro intento, baja la mano y vuelve a formar la seña.';
  else if (!live) message = 'Activa la cámara cuando estés listo para intentarlo.';
  else if (automatic.phase === 'holding')
    message = 'Mano detectada: mantén la seña, la captura empieza sola…';
  if (handUnsupported) message = abstentionAdvice('UNSUPPORTED_HAND');
  if (busy)
    message =
      countdown.count !== null
        ? `Prepárate: la captura empieza en ${countdown.count}…`
        : 'Capturando… realiza la seña dentro del encuadre.';
  return (
    <section className="student-attempt" aria-label="Tu intento">
      {shown && (
        <AttemptResult
          result={operation.result}
          target={target}
          disabled={!live || busy}
          onRetry={retry}
          onContinue={onContinue}
          onReference={onReference}
        />
      )}
      <p className="attempt-status" data-phase={automatic.phase} role="status">
        {message}
      </p>
      {!shown && live && !handUnsupported && (
        <Button
          variant="secondary"
          icon={null}
          disabled={!live || busy || !operation.model}
          loading={busy}
          loadingLabel={
            countdown.count !== null ? `Empieza en ${countdown.count}…` : 'Capturando 3 segundos…'
          }
          onClick={manual}
        >
          Capturar intento
        </Button>
      )}
      {!shown && handUnsupported && onContinue && (
        <Button variant="secondary" icon={null} onClick={onContinue}>
          Continuar práctica
        </Button>
      )}
      {attempt.sameSession && live && (capture.error || operation.error) && (
        <div className="practice-retry" role="alert">
          <h3>Inténtalo de nuevo</h3>
          <p>{practiceMessages[capture.feedback] ?? practiceMessages.UNCERTAIN}</p>
        </div>
      )}
    </section>
  );
}
