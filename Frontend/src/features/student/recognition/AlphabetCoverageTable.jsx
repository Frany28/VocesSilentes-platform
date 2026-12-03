import { useContext, useId, useMemo } from 'react';
import { alphabetCoverage } from '../../../../../shared/lsv/alphabet-coverage.js';
import { RecognitionModelContext } from './model-context.js';
import { practiceModel } from './recognition-support.js';
import { datasetCoverage } from '../../../../../shared/lsv/dataset-coverage.js';
import './alphabet-coverage.css';

const names = { Left: 'Izq.', Right: 'Der.' };
const status = {
  NO_SAMPLES: 'Sin muestras en el lote',
  PENDING_TRAINING: 'Pendiente de entrenamiento',
  MODEL_AVAILABLE: 'Modelo disponible para activar',
  ENABLED: 'Reconocimiento habilitado',
};
const percent = new Intl.NumberFormat('es', { style: 'percent', maximumFractionDigits: 1 });
const score = (value) => (value == null ? '—' : percent.format(value));

/**
 * Presenta los registros actuales y los resultados del entrenamiento local por letra y mano.
 * @param {{samples: object[], training?: object}} props Lote actual y último modelo e informe de entrenamiento.
 * @returns {import('react').ReactElement} Matriz semántica desplazable con teclado.
 */
export function AlphabetCoverageTable({ samples, training }) {
  const { model, demo } = useContext(RecognitionModelContext) ?? {};
  const activeModel = practiceModel(model, demo);
  const caption = useId();
  const rows = alphabetCoverage(samples, {
    model: training?.model,
    activeModel,
    allowActiveDemo: activeModel?.usage === 'EDUCATIONAL_DEMONSTRATION',
    evaluation: training?.report?.evaluation ?? training?.report,
  });
  const dataset = useMemo(() => datasetCoverage(samples), [samples]);
  return (
    <details className="alphabet-coverage">
      <summary>Cobertura de las 27 letras</summary>
      <p className="text-muted">
        La aptitud individual corresponde al flujo de muestras propias. El entrenamiento revisado
        requiere además revisión LSV, negativos NONE compatibles y grupos independientes. Las
        métricas corresponden al último modelo entrenado en este panel.
      </p>
      <div
        className="alphabet-coverage-scroll"
        role="region"
        tabIndex={0}
        aria-labelledby={caption}
      >
        <table>
          <caption id={caption} className="sr-only">
            Muestras, modelo y evaluación del abecedario LSV
          </caption>
          <thead>
            <tr>
              <th scope="col">Letra</th>
              <th scope="col">Captura</th>
              <th scope="col">Muestras del lote</th>
              <th scope="col">Aptitud y problemas</th>
              <th scope="col">Modelo por mano</th>
              <th scope="col">Evaluación</th>
              <th scope="col">Estado</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(
              (
                { letter, motion, byHand, available, modelHands, activeHands, metrics, state },
                index,
              ) => (
                <tr key={letter}>
                  <th scope="row">
                    {letter}
                    {motion && <span className="sr-only"> (movimiento)</span>}
                  </th>
                  <td>{motion ? 'Movimiento completo' : 'Postura'}</td>
                  <td>
                    {available} · Izq. {byHand.Left} · Der. {byHand.Right}
                    {byHand.unknown > 0 && ` · sin mano ${byHand.unknown}`}
                    <div>{dataset[index].validFrames} fotogramas válidos</div>
                  </td>
                  <td>
                    {available ? (
                      <>
                        <div>
                          {dataset[index].eligible.train} aptas para entrenamiento ·{' '}
                          {dataset[index].eligible.validation} para calibración ·{' '}
                          {dataset[index].eligible.test} para prueba
                        </div>
                        {dataset[index].problems.map(({ message, count }) => (
                          <div key={message}>
                            {count} · {message}
                          </div>
                        ))}
                      </>
                    ) : (
                      'Sin registros'
                    )}
                  </td>
                  <td>
                    {[...new Set([...activeHands, ...modelHands])]
                      .map(
                        (hand) =>
                          `${names[hand]} ${activeHands.includes(hand) ? 'activa' : 'disponible'}`,
                      )
                      .join(' · ') || 'Sin modelo para esta letra'}
                  </td>
                  <td>
                    {Object.values(metrics).every((row) => !row)
                      ? 'Sin prueba independiente para esta letra'
                      : Object.entries(metrics).map(
                          ([hand, row]) =>
                            row && (
                              <div key={hand}>
                                {names[hand]} {row.support} · Precisión {score(row.precision)} ·
                                Recall {score(row.recall)} · F1 {score(row.f1)} · FP{' '}
                                {row.falsePositives} · FN {row.falseNegatives}
                                {row.abstained != null && ` · Abstenciones ${row.abstained}`}
                              </div>
                            ),
                        )}
                  </td>
                  <td>{status[state]}</td>
                </tr>
              ),
            )}
          </tbody>
        </table>
      </div>
    </details>
  );
}
