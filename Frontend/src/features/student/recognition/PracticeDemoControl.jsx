import { Button } from '../../../components/ui/Button.jsx';
import { vowelPracticeLetters } from './recognition-support.js';
import { STATIC_ALGORITHM } from '../../../../../shared/lsv/static-pose.js';

/**
 * Activa el artefacto publicado por decisión del estudiante, sin entrar al laboratorio.
 * @param {{operation: object, target?: string}} props Estado compartido del modelo y letra elegida.
 * @returns {import('react').ReactElement|null} Cobertura de la demostración o acción de carga.
 */
export function PracticeDemoControl({ operation, target }) {
  if (operation.model?.algorithm === STATIC_ALGORITHM && operation.model.labels.includes(target))
    return (
      <p className="text-muted">
        Análisis experimental de postura estática · mantén la seña durante la captura.
      </p>
    );
  if (
    operation.model?.algorithm === 'LSV_DTW_1NN' &&
    operation.model.usage !== 'EDUCATIONAL_DEMONSTRATION' &&
    operation.model.labels.includes(target)
  )
    return <p className="text-muted">Análisis experimental de la secuencia temporal (DTW).</p>;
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
