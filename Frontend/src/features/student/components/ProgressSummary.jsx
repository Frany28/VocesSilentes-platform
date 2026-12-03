import { Progress } from '../../../components/ui/Progress.jsx';
import { moduleProgress } from '../data/module-progress.js';

/**
 * Indicador del avance confirmado con gráfico circular y lectura accesible.
 * @param {{module: object, catalog?: boolean}} props Módulo y contexto de visualización.
 * @returns {import('react').ReactElement} Resumen compatible con el resto del estudiante.
 */
export function ProgressSummary({ module, catalog = false }) {
  const { completed, total, percent, state } = moduleProgress(module);
  return (
    <section
      className={`student-summary flex w-full min-w-0 flex-col gap-4${catalog ? ' student-summary-dashboard' : ''}`}
      aria-label="Tu progreso académico"
    >
      <div className="student-progress-heading">
        <div>
          <p className="student-progress-eyebrow">TU AVANCE</p>
          <h2 className="[font:var(--type-h3)]">Tu progreso</h2>
        </div>
        {catalog && (
          <span className="student-progress-star" aria-hidden="true">
            ✦
          </span>
        )}
      </div>
      {catalog && total > 0 && (
        <div
          className="student-progress-ring"
          style={{ '--student-progress-angle': `${percent * 3.6}deg` }}
        >
          <div className="student-progress-ring-inner">
            <strong>{percent}%</strong>
            <span>completado</span>
          </div>
        </div>
      )}
      {total > 0 && (
        <p className="student-progress-count">
          <strong>{String(completed).padStart(2, '0')}</strong>
          <span> / {String(total).padStart(2, '0')}</span>
          <small>lecciones</small>
        </p>
      )}
      <p className="text-muted">
        {!total
          ? 'Todavía no hay lecciones publicadas.'
          : state === 'completed'
            ? '¡Terminaste todas las lecciones de este módulo!'
            : completed
              ? 'Cada lección completada es un avance real.'
              : 'Tu primera lección está lista para comenzar.'}
      </p>
      {total > 0 && (
        <Progress
          className="student-summary-progress"
          label="Progreso del módulo"
          value={percent}
          valueText={`${percent}% · ${completed} de ${total} lecciones`}
        />
      )}
    </section>
  );
}
