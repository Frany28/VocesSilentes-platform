import { Button } from '../../../components/ui/Button.jsx';
import { AttemptResult } from './AttemptResult.jsx';
import { attemptFailure, practiceMessages, practiceResult } from './practice-feedback.js';
import { PracticeDemoControl } from './PracticeDemoControl.jsx';
import { LSV_MOTION_LETTERS } from '../../../../../shared/lsv/labels.js';

/**
 * Controles y retroalimentación del estudiante; comparte el intento coordinado con el visor.
 * @param {{attempt: object, operation: object, capture: object, target?: string,
 * onContinue?: Function, onReference?: Function}} props Estados reales y siguiente paso opcional.
 * @returns {import('react').ReactElement} Resultado inmediato y acciones, sin configuración del laboratorio.
 */
export function StudentAttempt({ attempt, operation, capture, target, onContinue, onReference }) {
  const { countdown, supported, handUnsupported, busy, live, automatic, handsFree, manual, shown } =
    attempt;
  if (!supported)
    return (
      <div className="student-attempt">
        <p className="attempt-status" data-feedback="REFERENCE_ONLY" role="status">
          {operation.model
            ? `El modelo activo aún no tiene ejemplos de ${target}. ${practiceMessages.REFERENCE_ONLY}`
            : 'No hay un modelo activo. Puedes practicar por observación.'}
        </p>
        <PracticeDemoControl operation={operation} target={target} />
        {onContinue && (
          <Button variant="secondary" icon={null} onClick={onContinue}>
            Continuar práctica
          </Button>
        )}
      </div>
    );
  const result = shown
    ? operation.result
    : live && attempt.sameSession && !busy
      ? attemptFailure(capture, operation)
      : null;
  let message = LSV_MOTION_LETTERS.includes(target)
    ? 'Pulsa «Analizar mi seña» y realiza el movimiento completo cuando empiece la captura.'
    : handsFree
      ? 'Forma la seña dentro del recuadro: la captura empieza sola.'
      : 'Forma la seña dentro del recuadro y pulsa «Analizar mi seña».';
  if (result && handsFree)
    message = 'Para otro intento automático, baja la mano y vuelve a formar la seña.';
  else if (!live) message = 'Activa la cámara cuando estés listo para intentarlo.';
  else if (handsFree && automatic.phase === 'holding')
    message = 'Mano detectada: mantén la seña, la captura empieza sola…';
  if (handUnsupported)
    message = practiceResult({ reason: 'UNSUPPORTED_HAND', hand: attempt.hand }, target).detail;
  if (busy)
    message =
      countdown.count !== null
        ? `Prepárate: la captura empieza en ${countdown.count}…`
        : 'Capturando… realiza la seña dentro del encuadre.';
  return (
    <section className="student-attempt" aria-label="Tu intento">
      {result && (
        <AttemptResult
          result={result}
          target={target}
          disabled={!live || busy}
          onRetry={manual}
          onContinue={onContinue}
          onReference={onReference}
        />
      )}
      <p className="attempt-status" data-phase={automatic.phase} role="status" aria-atomic="true">
        {!result || handsFree ? message : ''}
      </p>
      <PracticeDemoControl operation={operation} target={target} />
      {!result && live && (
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
          Analizar mi seña
        </Button>
      )}
      {!result && handUnsupported && onContinue && (
        <Button variant="secondary" icon={null} onClick={onContinue}>
          Continuar práctica
        </Button>
      )}
    </section>
  );
}
