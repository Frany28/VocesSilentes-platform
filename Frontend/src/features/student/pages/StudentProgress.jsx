import { Link, useOutletContext } from 'react-router';
import { useStudent } from '../data/use-student.js';
import { StudentPageHeader } from '../components/StudentPageHeader.jsx';
import { ModuleIllustration } from '../components/ModuleIllustration.jsx';
import { ModuleStatus } from '../components/ModuleStatus.jsx';
import { StudentLoading } from '../components/StudentLoading.jsx';
import { DataFeedback } from '../components/DataFeedback.jsx';
import { moduleLabel, moduleProgress } from '../data/module-progress.js';
import './student-progress-dashboard.css';

function ProgressOverview({ module }) {
  const { completed, total, percent } = moduleProgress(module);
  const next = module.lessons.find((lesson) => lesson.status !== 'COMPLETED');
  return (
    <section className="learning-progress-hero" aria-labelledby="learning-progress-heading">
      <div className="learning-progress-copy">
        <p className="learning-progress-eyebrow">
          TU RUTA DE APRENDIZAJE <span aria-hidden="true">✦</span>
        </p>
        <h2 id="learning-progress-heading">Cada paso crea nuevas conexiones</h2>
        <p>
          Tu esfuerzo está construyendo una nueva forma de comunicarte. Aquí puedes ver tus avances
          reales y continuar cuando quieras.
        </p>
        <div className="learning-progress-stats" aria-label="Resumen de progreso">
          <div>
            <strong>{String(completed).padStart(2, '0')}</strong>
            <span>Completadas</span>
          </div>
          <div>
            <strong>{String(total - completed).padStart(2, '0')}</strong>
            <span>Por completar</span>
          </div>
          <div>
            <strong>{String(total).padStart(2, '0')}</strong>
            <span>En este módulo</span>
          </div>
        </div>
        {next && (
          <Link
            className="learning-progress-action"
            to={`/student/modules/${module.id}/lessons/${next.id}`}
          >
            Continuar mi aprendizaje <span aria-hidden="true">→</span>
          </Link>
        )}
        {!next && (
          <p className="learning-progress-finished">
            ¡Has completado todas las lecciones disponibles de este módulo!
          </p>
        )}
      </div>
      <div
        className="learning-progress-art"
        aria-label={`${percent}% del módulo completado; ${completed} de ${total} lecciones`}
      >
        <div className="learning-progress-orbit" aria-hidden="true">
          <span className="learning-progress-orbit-spark">✦</span>
        </div>
        <div
          className="learning-progress-donut"
          style={{ '--learning-angle': `${percent * 3.6}deg` }}
        >
          <div className="learning-progress-donut-center">
            <strong>{percent}%</strong>
            <span>completado</span>
          </div>
        </div>
        <div className="learning-progress-art-caption">
          <span>
            {completed} de {total} lecciones
          </span>
          <span>Abecedario y aprendizaje LSV</span>
        </div>
      </div>
    </section>
  );
}

function ProgressModuleCard({ module, onOpen }) {
  const { state, completed, total, percent } = moduleProgress(module);
  const available = module.access === 'available' && state !== 'upcoming' && state !== 'locked';
  return (
    <article className="learning-progress-module" data-state={state} aria-label={module.title}>
      <div className="learning-progress-module-cover">
        <ModuleIllustration contentKey={module.contentKey} />
        <span className="learning-progress-module-number">{moduleLabel(module)}</span>
      </div>
      <div className="learning-progress-module-content">
        <div className="learning-progress-module-status">
          <ModuleStatus state={state} />
        </div>
        <h3>{module.displayTitle || module.title}</h3>
        {total > 0 ? (
          <>
            <div className="learning-progress-module-counter">
              <span>
                {completed} de {total} lecciones
              </span>
              <strong>{percent}%</strong>
            </div>
            <div
              className="learning-progress-track"
              role="progressbar"
              aria-label={`Progreso de ${module.title}`}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={percent}
            >
              <span style={{ '--learning-bar-width': `${percent}%` }} />
            </div>
          </>
        ) : (
          <p className="learning-progress-pending">Todavía no hay lecciones publicadas.</p>
        )}
        <button
          type="button"
          className="learning-progress-module-button"
          disabled={!available}
          onClick={() => onOpen(module)}
        >
          {available
            ? state === 'completed'
              ? 'Repasar lecciones'
              : completed
                ? 'Seguir aprendiendo'
                : 'Explorar módulo'
            : state === 'locked'
              ? 'Módulo bloqueado'
              : 'Próximamente'}
          {available && <span aria-hidden="true">→</span>}
        </button>
      </div>
    </article>
  );
}

/**
 * Visualización del progreso académico real, sin añadir módulos o resultados inventados.
 * @returns {import('react').ReactElement} Resumen y catálogo visual accesibles.
 */
export function StudentProgress() {
  const { status, snapshot, retry } = useStudent();
  const { onOpen } = useOutletContext();
  const modules = snapshot?.modules || [];
  const current = modules.find((module) => moduleProgress(module).total > 0);
  const published = modules.filter((module) => moduleProgress(module).total > 0);
  const pending = modules.filter((module) => moduleProgress(module).total === 0);
  return (
    <div className="student-progress-dashboard flex flex-col gap-6">
      <StudentPageHeader
        title="Mi progreso"
        description="Cada paso cuenta en tu ruta de aprendizaje."
        demo={snapshot?.source === 'demo'}
      />
      {status === 'loading' ? (
        <StudentLoading />
      ) : status === 'error' ? (
        <DataFeedback kind="error" onRetry={retry} />
      ) : snapshot.source === 'unavailable' ? (
        <DataFeedback kind="unavailable" />
      ) : !modules.length ? (
        <DataFeedback kind="empty" />
      ) : (
        <>
          {current ? <ProgressOverview module={current} /> : <DataFeedback kind="unpublished" />}
          {published.length > 0 && (
            <section
              className="learning-progress-section"
              aria-labelledby="student-progress-modules"
            >
              <div className="learning-progress-section-heading">
                <div>
                  <p className="learning-progress-eyebrow">EXPLORA TUS LOGROS</p>
                  <h2 id="student-progress-modules">Avance por módulo</h2>
                  <p>Consulta lo que has completado y retoma tus actividades.</p>
                </div>
              </div>
              <div className="learning-progress-modules">
                {published.map((module) => (
                  <ProgressModuleCard key={module.id} module={module} onOpen={onOpen} />
                ))}
              </div>
            </section>
          )}
          {pending.length > 0 && (
            <section
              className="learning-progress-upcoming"
              aria-labelledby="learning-upcoming-heading"
            >
              <div className="learning-progress-section-heading">
                <div>
                  <p className="learning-progress-eyebrow">LO QUE VIENE</p>
                  <h2 id="learning-upcoming-heading">Próximos módulos</h2>
                  <p>Estos contenidos todavía no tienen lecciones publicadas.</p>
                </div>
              </div>
              <div className="learning-progress-upcoming-list">
                {pending.map((module) => (
                  <div key={module.id} className="learning-progress-upcoming-item">
                    <span className="learning-progress-upcoming-icon" aria-hidden="true">
                      ✦
                    </span>
                    <div>
                      <strong>{module.title}</strong>
                      <small>{moduleLabel(module)}</small>
                    </div>
                    <span className="learning-progress-upcoming-label">Próximamente</span>
                  </div>
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
