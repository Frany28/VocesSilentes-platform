/**
 * Encabezado de indicadores de la consulta administrativa.
 * Evita presentar recuentos de una página como si fueran totales globales.
 * @param {{reports: object[], list: object, complete: boolean}} props Página de reportes y filtros.
 * @returns {import('react').ReactElement} Resumen contextual accesible.
 */
export function ReportListOverview({ reports, list, complete }) {
  const pending = reports.filter((report) => report.status === 'PENDING').length;
  const resolved = reports.filter((report) => report.status === 'RESOLVED').length;
  const inReview = reports.filter((report) => report.status === 'IN_REVIEW').length;
  const scope = complete ? 'En esta colección' : 'En esta página';
  return (
    <section className="admin-reports-overview" aria-label="Resumen de reportes consultados">
      <div className="admin-reports-intro">
        <div>
          <p className="admin-reports-eyebrow">GESTIÓN DE LA COMUNIDAD</p>
          <h2>Escuchar también es avanzar</h2>
          <p>
            Cada reporte ayuda a mejorar VocesSilentes. Consulta la bandeja y revisa la información
            de cada caso antes de cambiar su estado.
          </p>
        </div>
        <span className="admin-reports-intro-ornament" aria-hidden="true">
          ✦
        </span>
      </div>
      <div className="admin-reports-overview-grid">
        <div className="admin-reports-stat">
          <span className="admin-reports-stat-icon" aria-hidden="true">
            ▤
          </span>
          <strong>{list.total}</strong>
          <span>Reportes encontrados</span>
          <small>
            {list.filter || list.query ? 'Según los filtros aplicados' : 'En la consulta actual'}
          </small>
        </div>
        <div className="admin-reports-stat" data-type="pending">
          <span className="admin-reports-stat-icon" aria-hidden="true">
            ◷
          </span>
          <strong>{pending}</strong>
          <span>Pendientes</span>
          <small>{scope}</small>
        </div>
        <div className="admin-reports-stat" data-type="review">
          <span className="admin-reports-stat-icon" aria-hidden="true">
            ✦
          </span>
          <strong>{inReview}</strong>
          <span>En revisión</span>
          <small>{scope}</small>
        </div>
        <div className="admin-reports-stat" data-type="resolved">
          <span className="admin-reports-stat-icon" aria-hidden="true">
            ✓
          </span>
          <strong>{resolved}</strong>
          <span>Resueltos</span>
          <small>{scope}</small>
        </div>
      </div>
      {!complete && (
        <p className="admin-reports-count-scope">
          Pendientes, en revisión y resueltos corresponden únicamente a los casos cargados en la
          página actual; no representan totales globales.
        </p>
      )}
    </section>
  );
}
