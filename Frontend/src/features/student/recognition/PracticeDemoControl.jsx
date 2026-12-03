import { Button } from '../../../components/ui/Button.jsx';
import { vowelPracticeLetters } from './recognition-support.js';

/**
 * La práctica muestra solo instrucciones para la seña; el estado técnico del
 * modelo permanece disponible en el laboratorio, no en la actividad del alumno.
 */
export function PracticeDemoControl({ operation, target }) {
  if (operation.model && operation.model.labels.includes(target))
    return null;
  if (!vowelPracticeLetters.includes(target) || operation.model || !operation.loadDemo)
    return null;
  return (
    <>
      <Button
        icon={null}
        loading={operation.demoLoading}
        loadingLabel="Preparando reconocimiento…"
        onClick={operation.loadDemo}
      >
        Activar reconocimiento
      </Button>
      {operation.demoError && <p role="alert">No se pudo iniciar el reconocimiento. Inténtalo de nuevo.</p>}
    </>
  );
}
