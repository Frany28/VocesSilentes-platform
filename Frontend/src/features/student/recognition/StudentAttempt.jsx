import { Button } from '../../../components/ui/Button.jsx';
import { AttemptResult } from './AttemptResult.jsx';
import { attemptFailure, practiceResult } from './practice-feedback.js';
import { PracticeDemoControl } from './PracticeDemoControl.jsx';
import { LSV_MOTION_LETTERS } from '../../../../../shared/lsv/labels.js';

/**
 * Controles y retroalimentación del estudiante; comparte el intento coordinado con el visor.
 * @param {{attempt: object, operation: object, capture: object, target?: string,
 * onContinue?: Function, onReference?: Function}} props Estados reales y siguiente paso opcional.
 * @returns {import('react').ReactElement} Resultado inmediato y acciones, sin configuración del laboratorio.
 */
export function StudentAttempt({ attempt, operation, capture, target, onContinue, onReference }) {
  const { countdown, supported, handUnsupported, busy, live, automatic, handsFree, shown } =
    attempt;
  if (!supported)
    return (
      <div className="student-attempt">
        <p className="attempt-status" data-feedback="REFERENCE_ONLY" role="status">
          {operation.model
            ? `Todavía no se puede reconocer la letra ${target} con la cámara. Puedes consultar su referencia.`
            : 'El reconocimiento no está disponible para esta letra. Puedes consultar su referencia.'}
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
    ? 'Coloca una mano en el recuadro. Cuando comience la captura automática, realiza el movimiento completo.'
    : 'Coloca una mano en el recuadro y mantén la seña: se analizará automáticamente.';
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
          onContinue={onContinue}
          onReference={onReference}
        />
      )}
      <p className="attempt-status" data-phase={automatic.phase} role="status" aria-atomic="true">
        {!result || handsFree ? message : ''}
      </p>
      <PracticeDemoControl operation={operation} target={target} />
      {!result && handUnsupported && onContinue && (
        <Button variant="secondary" icon={null} onClick={onContinue}>
          Continuar práctica
        </Button>
      )}
    </section>
  );
}
