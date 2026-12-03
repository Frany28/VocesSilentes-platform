import { Button } from '../../../components/ui/Button.jsx';
import { Alert } from '../../../components/ui/Alert.jsx';
import { useModelTraining } from './use-model-training.js';
import { HandExperimentControls } from './HandExperimentControls.jsx';
import { HandExperimentResults } from './HandExperimentResults.jsx';
import { isLocalExperiment } from './local-experiment.js';
import { AlphabetCoverageTable } from './AlphabetCoverageTable.jsx';
import { LSV_MOTION_LETTERS } from '../../../../../shared/lsv/labels.js';
import { STATIC_ALGORITHM } from '../../../../../shared/lsv/static-pose.js';

/**
 * Permite crear el modelo propio en el navegador, con evaluación separada y resultados etiquetados como experimentales.
 * @param {{samples: object[], experimental?: boolean, labels?: readonly string[]}} props Muestras y alcance del piloto.
 * @returns {import('react').ReactElement} Entrenamiento real, artefactos y métricas; no crea muestras ni pesos simulados.
 */
export function ModelTraining({ samples, experimental = false, labels }) {
  const operation = useModelTraining();
  const report = operation.result?.report;
  return (
    <section
      className="education-card flex flex-col gap-4"
      aria-label="Entrenar nuestro modelo LSV"
    >
      <h2 className="[font:var(--type-h3)]">Entrenar nuestro modelo</h2>
      <p>
        {experimental
          ? 'Confirma las etiquetas de tus ejecuciones e incluye una postura NONE con cada mano que quieras practicar. Reserva otras personas para medir el resultado.'
          : 'Se requieren etiquetas revisadas, incluida NONE, en los tres grupos con personas distintas.'}
      </p>
      {experimental && isLocalExperiment() && (
        <HandExperimentControls samples={samples} operation={operation} />
      )}
      <div className="camera-actions">
        <Button
          disabled={!samples.length}
          loading={operation.pending}
          loadingLabel="Entrenando en tu dispositivo…"
          onClick={() => operation.train(samples, experimental, labels ? { labels } : undefined)}
        >
          {experimental ? 'Entrenar con mis muestras' : 'Entrenar modelo experimental'}
        </Button>
        {!experimental && (
          <Button
            variant="secondary"
            icon={null}
            disabled={!samples.length || operation.pending}
            onClick={() =>
              operation.train(samples, false, {
                method: 'static',
                labels: (labels ?? [...new Set(samples.map((sample) => sample.label))]).filter(
                  (letter) => !LSV_MOTION_LETTERS.includes(letter),
                ),
              })
            }
          >
            Entrenar solo posturas estáticas
          </Button>
        )}
        {operation.pending && (
          <Button variant="secondary" icon={null} onClick={operation.cancel}>
            Cancelar entrenamiento
          </Button>
        )}
      </div>
      {operation.error && (
        <Alert tone="error" title="El modelo aún no se puede entrenar">
          {operation.error}
        </Alert>
      )}
      {operation.result && (
        <>
          {report.coverage ? (
            <Alert tone="info" title="Modelo de tus muestras preparado">
              {report.samples} ejecuciones de entrenamiento. {report.excluded.length} no cumplen los
              requisitos técnicos, de consentimiento o de confirmación.{' '}
              {report.evaluation
                ? `Prueba separada por persona: ${report.evaluation.total} ejecuciones. Consulta el informe para ver las métricas por letra y mano.`
                : 'Métricas pendientes de una prueba con otras personas.'}
            </Alert>
          ) : experimental ? (
            <Alert tone="info" title="Modelo EXPERIMENTAL local creado">
              {operation.result.report.samples} ejecuciones reales. Sin evaluación independiente.
              Umbrales de abstención heurísticos, sin calibrar. No modifica el progreso académico.
            </Alert>
          ) : (
            <Alert tone="info" title="Modelo experimental creado">
              Prueba independiente: {operation.result.report.correct} de{' '}
              {operation.result.report.total} muestras clasificadas correctamente;{' '}
              {operation.result.report.abstained} abstenciones. Estos resultados describen este lote
              de prueba, no garantizan precisión con otros estudiantes ni autorizan calificación
              académica.
            </Alert>
          )}
          <p>
            {operation.result.model.algorithm === STATIC_ALGORITHM
              ? 'Posturas estáticas (1-NN)'
              : 'Secuencias temporales (DTW)'}{' '}
            · Etiquetas aprendidas: {operation.result.model.labels.join(', ')}.
          </p>
          {operation.result.report.comparison && (
            <HandExperimentResults comparison={operation.result.report.comparison} />
          )}
          <div className="camera-actions">
            <Button onClick={operation.apply} disabled={operation.applied}>
              {operation.applied
                ? 'Modelo listo para practicar'
                : 'Usar este modelo para practicar'}
            </Button>
            <Button variant="secondary" icon={null} onClick={operation.downloadModel}>
              Descargar modelo
            </Button>
            <Button variant="secondary" icon={null} onClick={operation.downloadReport}>
              {experimental ? 'Descargar resumen experimental' : 'Descargar evaluación'}
            </Button>
          </div>
        </>
      )}
      {!labels && <AlphabetCoverageTable samples={samples} training={operation.result} />}
    </section>
  );
}
