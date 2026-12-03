import { Button } from '../../../components/ui/Button.jsx';
import { vowelPracticeLetters } from './recognition-support.js';

/**
 * El reconocedor se prepara al activar la cámara. No presenta metadatos
 * técnicos del modelo ni requiere activar la inferencia por separado.
 * Solo permite reintentar cuando la carga ha fallado.
 */
export function PracticeDemoControl({ operation, target }) {
  if (
    !vowelPracticeLetters.includes(target) ||
    operation.model ||
    !operation.demoError ||
    !operation.loadDemo
  )
    return null;
  return (
    <div className="flex flex-col gap-2">
      <p role="alert">No se pudo iniciar el reconocimiento de esta letra.</p>
      <Button
        icon={null}
        loading={operation.demoLoading}
        loadingLabel="Preparando reconocimiento…"
        onClick={operation.loadDemo}
      >
        Reintentar reconocimiento
      </Button>
    </div>
  );
}
