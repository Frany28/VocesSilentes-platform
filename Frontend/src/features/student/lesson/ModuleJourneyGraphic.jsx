import { Link } from 'react-router';

/**
 * Ruta visual animada que refleja únicamente progreso académico confirmado.
 * Cada parada lleva a la lección real; la animación es decorativa.
 * @param {{module: object}} props Módulo con lecciones autorizadas.
 * @returns {import('react').ReactElement} Itinerario accesible.
 */
export function ModuleJourneyGraphic({ module }) {
  const lessons = module.lessons ?? [];
  const total = lessons.length;
  const completed = lessons.filter((lesson) => lesson.status === 'COMPLETED').length;
  const percent = total ? Math.round((completed / total) * 100) : 0;
  const next = lessons.findIndex((lesson) => lesson.status !== 'COMPLETED');
  return (
    <section className="module-journey-summary" aria-label="Tu ruta de aprendizaje">
      <div className="module-journey-top">
        <div className="module-journey-intro">
          <span className="module-journey-eyebrow">TU RUTA DE APRENDIZAJE</span>
          <h2>
            {total > 0 && completed === total
              ? '¡Completaste tu recorrido!'
              : 'Cada seña es un nuevo paso'}
          </h2>
          <p>Explora, practica y avanza a tu ritmo. Cada parada te acerca a una nueva letra.</p>
        </div>
        <div
          className="module-journey-counter"
          aria-label={`${completed} de ${total} lecciones completadas`}
        >
          <div className="module-journey-counter-icon" aria-hidden="true">
            ✦
          </div>
          <div className="module-journey-counter-text">
            <strong>
              {completed}
              <span> / {total}</span>
            </strong>
            <span>lecciones completadas</span>
          </div>
          <span className="module-journey-percentage">{percent}% de tu ruta</span>
        </div>
      </div>
      {total > 0 && (
        <div className="module-route" aria-label="Mapa de lecciones del módulo">
          <div className="module-route-line" aria-hidden="true">
            <span
              className="module-route-line-fill"
              style={{
                '--route-fill': `${total <= 1 ? percent : (completed / (total - 1)) * 100}%`,
              }}
            />
          </div>
          <ol className="module-route-stops" style={{ '--route-count': total }}>
            {lessons.map((lesson, index) => {
              const done = lesson.status === 'COMPLETED';
              const active = index === next;
              return (
                <li
                  key={lesson.id}
                  data-status={done ? 'done' : active ? 'current' : 'upcoming'}
                  style={{ '--stop-index': index }}
                >
                  <Link
                    to={`/student/modules/${module.id}/lessons/${lesson.id}`}
                    aria-label={`Lección ${index + 1}: ${lesson.title}. ${done ? 'Completada' : active ? 'Siguiente lección' : 'Por explorar'}`}
                  >
                    <span className="module-route-stop" aria-hidden="true">
                      <span className="module-route-stop-content">
                        {done ? '✓' : String(index + 1).padStart(2, '0')}
                      </span>
                    </span>
                    <span className="module-route-stop-title">{`Lección ${index + 1}`}</span>
                    <span className="module-route-stop-label">
                      {done ? 'Completada' : active ? 'Siguiente paso' : 'Por explorar'}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ol>
        </div>
      )}
      <div className="module-journey-bottom">
        <p>Tu progreso se guarda al completar cada lección.</p>
        {next >= 0 && (
          <Link
            className="module-route-next"
            to={`/student/modules/${module.id}/lessons/${lessons[next].id}`}
          >
            Continuar mi recorrido <span aria-hidden="true">→</span>
          </Link>
        )}
      </div>
    </section>
  );
}
