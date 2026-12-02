import { Button } from '../../../components/ui/Button.jsx';
import { practiceAdvice, practiceCandidate, practiceOutcome } from './practice-feedback.js';
import { abstentionAdvice, vowelPracticeLetters } from './recognition-support.js';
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
  const candidate = practiceCandidate(result);
  const matches = candidate && candidate === target;
  const kind =
    vowelPracticeLetters.includes(target) && vowelPracticeLetters.includes(candidate)
      ? 'vocal'
      : 'letra';
  const otherVowel = target
    ? ` Estás practicando la ${target}. Consulta la ficha si está disponible y vuelve a intentarlo.`
    : '';
  const panel = useRef(null);
  useEffect(() => {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    panel.current?.scrollIntoView?.({ block: 'nearest', behavior: reduced ? 'instant' : 'smooth' });
  }, [result]);
  return (
    <section
      ref={panel}
      className="practice-result"
      data-outcome={candidate ? 'candidate' : 'retry'}
      data-feedback={practiceOutcome(result)}
      aria-label="Resultado de tu práctica"
    >
      <div className="practice-result-message" role="status" aria-live="polite" aria-atomic="true">
        <div className="practice-result-heading">
          <h3>
            {matches
              ? 'Predicción coincidente'
              : candidate
                ? `El modelo propuso otra ${kind}`
                : 'Vamos paso a paso'}
          </h3>
        </div>
        <p>
          {matches
            ? `El modelo propuso la ${candidate}, igual a la ${kind} solicitada. Esta coincidencia no certifica la ejecución.`
            : candidate
              ? `El modelo propuso la ${candidate}.${otherVowel}`
              : result.reason === 'UNSUPPORTED_HAND' && !result.captureIssue
                ? 'La cámara detectó tu mano, pero el modelo no puede reconocer letras con esa mano.'
                : result.captureIssue
                  ? practiceAdvice(result)
                  : abstentionAdvice(result.reason)}
        </p>
      </div>
      <div className="practice-result-actions">
        <Button variant="secondary" icon={null} disabled={disabled} onClick={onRetry}>
          Repetir intento
        </Button>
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
