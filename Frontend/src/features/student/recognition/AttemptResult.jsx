import { Button } from '../../../components/ui/Button.jsx';
import { practiceOutcome, practiceResult } from './practice-feedback.js';
import { useEffect, useRef } from 'react';
import './practice-result.css';

/**
 * Ayuda educativa sin convertir una candidata experimental en acierto, error o avance automático.
 * @param {{result: object, target?: string, onRetry: Function, onReference?: Function,
 * disabled?: boolean, onContinue?: Function}} props Resultado local y navegación del recorrido.
 * @returns {import('react').ReactElement} Ayuda para repetir, consultar la referencia o continuar voluntariamente.
 */
export function AttemptResult({
  result,
  target,
  onRetry,
  onReference,
  disabled = false,
  onContinue,
}) {
  const feedback = practiceResult(result, target);
  const panel = useRef(null);
  useEffect(() => {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    panel.current?.scrollIntoView?.({ block: 'nearest', behavior: reduced ? 'instant' : 'smooth' });
  }, [result]);
  return (
    <section
      ref={panel}
      className="practice-result"
      data-outcome={feedback.id === 'match' ? 'success' : 'retry'}
      data-feedback={practiceOutcome(result)}
      aria-label="Resultado de tu práctica"
    >
      <div className="practice-result-message" role="status" aria-live="polite" aria-atomic="true">
        <div className="practice-result-heading">
          <h3>{feedback.title}</h3>
        </div>
        <p>{feedback.guidance}</p>
        {feedback.detail && <p>{feedback.detail}</p>}
      </div>
      <div className="practice-result-actions">
        {onRetry && (
          <Button variant="secondary" icon={null} disabled={disabled} onClick={onRetry}>
            Intentar nuevamente
          </Button>
        )}
        {onReference && (
          <Button variant="secondary" icon={null} onClick={onReference}>
            Ver referencia
          </Button>
        )}
        {onContinue && (
          <Button variant="secondary" icon={null} onClick={onContinue}>
            Continuar práctica
          </Button>
        )}
      </div>
    </section>
  );
}
