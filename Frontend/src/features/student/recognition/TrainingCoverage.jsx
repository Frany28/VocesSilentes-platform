import { useId, useMemo } from 'react';
import { trainingCoverage } from '../../../../../shared/lsv/coverage.js';
import { labelReadiness } from '../../../../../shared/lsv/readiness.js';
import './alphabet-coverage.css';

const groupNames = { train: 'Entrenamiento', validation: 'Calibración', test: 'Prueba' };
const status = {
  NO_DATA: 'Sin muestras revisadas',
  INSUFFICIENT_DATA: 'Requiere más datos',
  READY_FOR_EVALUATION: 'Lista para evaluar',
};

/**
 * Explica cobertura de ejecuciones independientes, sin convertir frames o muestras pendientes en suficiencia.
 * @param {{samples: object[], labels?: readonly string[]}} props Lote y alcance opcional del piloto.
 * @returns {import('react').ReactElement} Faltantes de 27 letras y NONE, sin convertirlos en un modelo disponible.
 */
export function TrainingCoverage({ samples, labels }) {
  const caption = useId();
  const coverage = useMemo(() => trainingCoverage(samples, labels), [samples, labels]);
  const readiness = useMemo(() => labelReadiness(samples, undefined, labels), [samples, labels]);
  const ready = readiness.filter((row) => row.status === 'READY_FOR_EVALUATION').length;
  const pending = samples.filter((sample) => sample.reviewStatus !== 'APPROVED_LSV').length;
  const title = labels
    ? 'Cobertura del piloto de vocales y NONE'
    : 'Cobertura de las 27 letras y NONE';
  return (
    <section
      className="education-card flex min-w-0 flex-col gap-4"
      aria-label={labels ? title : 'Cobertura del abecedario y NONE'}
    >
      <h2 className="[font:var(--type-h3)]">{title}</h2>
      <p role="status">
        {samples.length} disponibles · {samples.length - coverage.rejected} elegibles · {pending}{' '}
        pendientes de revisión · {coverage.rejected - pending} rechazadas por el auditor.
      </p>
      <p className="text-muted">
        Clases listas para evaluar con los mínimos del protocolo: {ready} de {readiness.length}.
        {labels && ' Meta inicial del piloto en varios lotes: 264 ejecuciones de 10 personas.'} Los
        conteos corresponden al lote abierto.
      </p>
      <div
        className="alphabet-coverage-scroll"
        role="region"
        tabIndex={0}
        aria-labelledby={caption}
      >
        <table className="min-w-[38rem]">
          <caption id={caption} className="sr-only">
            Ejecuciones revisadas por mano y grupo
          </caption>
          <thead>
            <tr>
              <th scope="col">Clase</th>
              {Object.entries(groupNames).map(([group, name]) => (
                <th scope="col" key={group}>
                  {name}
                </th>
              ))}
              <th scope="col">Preparación</th>
            </tr>
          </thead>
          <tbody>
            {coverage.labels.map(({ label, groups }, index) => {
              const row = readiness[index];
              return (
                <tr key={label}>
                  <th scope="row">{label}</th>
                  {groups.map(({ partition, participants, pending, byHand }) => (
                    <td key={partition}>
                      <div>
                        Izquierda {row.byHand.Left[partition].samples} de {byHand.Left} elegibles
                      </div>
                      <div>
                        Derecha {row.byHand.Right[partition].samples} de {byHand.Right} elegibles
                      </div>
                      <div>
                        {participants} personas · {pending} por validar
                      </div>
                    </td>
                  ))}
                  <td>
                    <div>{status[row.status]}</div>
                    {row.missing.length > 0 && (
                      <details>
                        <summary>Datos que faltan para evaluar {label}</summary>
                        <ul>
                          {row.missing.map((missing) => (
                            <li key={missing}>{missing}</li>
                          ))}
                        </ul>
                      </details>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <details>
        <summary>Ver cobertura por participante ({coverage.people.length})</summary>
        <ul className="flex list-none flex-col gap-3 p-0">
          {coverage.people.map((person) => (
            <li key={person.id} className="training-sample-row">
              <p>
                {person.id} · {person.partitions.map((group) => groupNames[group]).join(', ')}
              </p>
              <p>
                {person.missing.length
                  ? `Faltan revisadas: ${person.missing.join(', ')}.`
                  : 'Tiene muestras documentadas de todas las etiquetas.'}
              </p>
              {person.partitions.length > 1 && (
                <p>Conflicto: esta persona aparece en varios grupos.</p>
              )}
            </li>
          ))}
        </ul>
      </details>
    </section>
  );
}
