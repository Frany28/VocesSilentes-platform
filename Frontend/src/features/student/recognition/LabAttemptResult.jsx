import { Alert } from '../../../components/ui/Alert.jsx';
import { Button } from '../../../components/ui/Button.jsx';
import { useCandidateContinuation } from './use-candidate-continuation.js';
import { practiceResult } from './practice-feedback.js';

/**
 * Resultado experimental de un intento. La letra objetivo solo se usa para comparar después de la
 * predicción, nunca como predicción. Ningún resultado califica ni completa el ejercicio.
 * @param {{result: object, model: object, target?: string, onRetry: Function,
 * disabled: boolean, onContinue?: Function}} props Datos y acciones.
 * @returns {import('react').ReactElement} Hipótesis o abstención con indicación y opción de repetir.
 */
export function LabAttemptResult({ result, model, target, onRetry, disabled, onContinue }) {
  const hand = result.frames?.[0]?.hand;
  const feedback = practiceResult({ ...result, hand }, target);
  const candidate = feedback.label;
  const continuation = useCandidateContinuation(
    result,
    target,
    onContinue,
    !disabled && Boolean(candidate),
  );
  return (
    <div className="flex flex-col gap-3">
      {candidate && (
        <p className="recognition-candidate" aria-label={`Letra candidata ${result.label}`}>
          {result.label}
        </p>
      )}
      <Alert tone={candidate ? 'info' : 'warning'} title="Hipótesis experimental">
        <strong>{feedback.title}.</strong>{' '}
        {candidate ? `El modelo propone: ${candidate}.` : feedback.guidance} {feedback.detail} Este
        resultado no califica ni completa el ejercicio.
        {model.usage === 'COLLECTED_SESSION_PRACTICE' &&
          ' Resultado basado en las muestras activadas.'}
      </Alert>
      <p>
        Mano del intento: {hand ? (hand === 'Left' ? 'izquierda' : 'derecha') : 'sin registrar'}.
        {Number.isFinite(result.inferenceMs) &&
          ` Inferencia: ${result.inferenceMs.toFixed(1)} ms.`}{' '}
      </p>
      <Button variant="secondary" icon={null} disabled={disabled} onClick={onRetry}>
        Repetir intento
      </Button>
      {candidate && result.label === target && onContinue && (
        <Button onClick={continuation.continueNow}>Continuar</Button>
      )}
      {continuation.advancing && (
        <>
          <p role="status">
            Coincidencia experimental. Pasaremos al siguiente paso en 3 segundos, sin calificar.
          </p>
          <Button variant="secondary" icon={null} onClick={continuation.stay}>
            Seguir practicando aquí
          </Button>
        </>
      )}
    </div>
  );
}
