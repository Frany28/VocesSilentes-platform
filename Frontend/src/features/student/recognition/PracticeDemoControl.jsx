import { Button } from '../../../components/ui/Button.jsx';
import { vowelPracticeLetters } from './recognition-support.js';

/**
 * Activa el artefacto publicado por decisión del estudiante, sin entrar al laboratorio.
 * @param {{operation: object, target?: string}} props Estado compartido del modelo y letra elegida.
 * @returns {import('react').ReactElement|null} Cobertura de la demostración o acción de carga.
 */
export function PracticeDemoControl({ operation, target }) {
  if (!vowelPracticeLetters.includes(target)) return null;
  if (operation.model?.usage === 'EDUCATIONAL_DEMONSTRATION') {
    return (
      <p className="text-muted">
        Modelo de demostración · vocales A, E, I, O y U · mano derecha · sin evaluación
        independiente.
      </p>
    );
  }
  if (operation.model || !operation.loadDemo) return null;
  return (
    <>
      <Button
        icon={null}
        loading={operation.demoLoading}
        loadingLabel="Cargando modelo…"
        onClick={operation.loadDemo}
      >
        Cargar modelo de demostración
      </Button>
      {operation.demoError && <p role="alert">{operation.demoError}</p>}
    </>
  );
}
