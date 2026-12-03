import { useSearchParams, Link } from 'react-router';
import { useReportResource } from '../../reports/use-report-resource.js';
import { StudentPageHeader } from '../components/StudentPageHeader.jsx';
import { reportTrackingMessage, reportTrackingLabel } from './report-tracking-copy.js';
import './student-reports.css';

function ReportStatusCard({ report }) {
  const label = reportTrackingLabel(report.status);
  const tracking = reportTrackingMessage(report.status);
  const created = new Date(report.createdAt);
  const updated = new Date(report.updatedAt);
  const fmt = new Intl.DateTimeFormat('es-VE', {
    dateStyle: 'medium',
    timeZone: 'America/Caracas',
  });
  const createdDate = Number.isFinite(created.getTime())
    ? fmt.format(created)
    : 'Fecha no disponible';
  const updatedDate = Number.isFinite(updated.getTime())
    ? fmt.format(updated)
    : 'Fecha no disponible';
  return (
    <article className="student-report-card" data-status={report.status}>
      <div className="student-report-card-header">
        <span className="student-report-reference">Referencia {report.reference || report.id}</span>
        <span className="student-report-badge">{label}</span>
      </div>
      <h3>{report.title || report.description}</h3>
      <p className="student-report-message">{tracking}</p>
      <dl className="student-report-dates">
        <div>
          <dt>Enviado</dt>
          <dd>
            <time dateTime={report.createdAt}>{createdDate}</time>
          </dd>
        </div>
        <div>
          <dt>Última actualización</dt>
          <dd>
            <time dateTime={report.updatedAt}>{updatedDate}</time>
          </dd>
        </div>
      </dl>
    </article>
  );
}

/**
 * Historial personal de seguimiento: GET /reports está limitado por autor en el backend.
 * No expone comentarios internos, datos de otros usuarios ni fechas ficticias de solución.
 * @returns {import('react').ReactElement} Reportes reales de la sesión autenticada.
 */
export function StudentReports() {
  const [params, setParams] = useSearchParams();
  const pageParam = Number(params.get('page') || '1');
  const page = Number.isInteger(pageParam) && pageParam > 0 ? pageParam : 1;
  const status = params.get('status') || '';
  const supported = ['', 'PENDING', 'IN_REVIEW', 'RESOLVED'];
  const filter = supported.includes(status) ? status : '';
  const query = new URLSearchParams({ page: String(page), status: filter }).toString();
  const result = useReportResource(undefined, query);
  const data = result.data;
  const reports = data?.reports ?? [];
  const pages = data?.pages ?? 1;
  const set = (name, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(name, String(value));
    else next.delete(name);
    if (name !== 'page') next.delete('page');
    setParams(next, { replace: true });
  };
  return (
    <div className="student-reports-page">
      <StudentPageHeader
        title="Mis reportes"
        description="Consulta el seguimiento de los errores y sugerencias que has enviado."
      />
      <section className="student-reports-intro">
        <div>
          <p className="student-reports-eyebrow">TU VOZ NOS AYUDA A MEJORAR</p>
          <h2>Cada reporte cuenta</h2>
          <p>
            Aquí puedes verificar si recibimos tu reporte, si el equipo comenzó a revisarlo o si ya
            fue marcado como resuelto. No se publican notas internas ni plazos sin confirmar.
          </p>
        </div>
        <Link to="/student/reports/new" className="student-reports-new">
          Crear reporte <span aria-hidden="true">→</span>
        </Link>
      </section>
      <section className="student-reports-list" aria-label="Seguimiento de mis reportes">
        <div className="student-reports-tools">
          <label htmlFor="student-report-filter">
            Estado
            <select
              id="student-report-filter"
              value={filter}
              onChange={(event) => set('status', event.target.value)}
            >
              <option value="">Todos</option>
              <option value="PENDING">Pendiente</option>
              <option value="IN_REVIEW">En revisión</option>
              <option value="RESOLVED">Resuelto</option>
            </select>
          </label>
          <button type="button" onClick={result.retry} disabled={result.status === 'loading'}>
            Actualizar estado
          </button>
        </div>
        {result.status === 'loading' ? (
          <p role="status">Consultando tus reportes…</p>
        ) : result.status === 'error' ? (
          <div role="alert" className="student-reports-feedback">
            <p>No se pudo consultar el seguimiento. Comprueba la conexión y vuelve a intentarlo.</p>
            <button type="button" onClick={result.retry}>
              Reintentar
            </button>
          </div>
        ) : reports.length === 0 ? (
          <div className="student-reports-feedback">
            <p>
              {filter ? 'No tienes reportes con ese estado.' : 'Todavía no has enviado reportes.'}
            </p>
            {filter && (
              <button type="button" onClick={() => set('status', '')}>
                Ver todos
              </button>
            )}
          </div>
        ) : (
          <div className="student-reports-cards">
            {reports.map((report) => (
              <ReportStatusCard key={report.id} report={report} />
            ))}
          </div>
        )}
        {result.status === 'ready' && pages > 1 && (
          <nav className="student-reports-pagination" aria-label="Páginas de reportes">
            <button type="button" disabled={page <= 1} onClick={() => set('page', page - 1)}>
              Anterior
            </button>
            <span>
              Página {page} de {pages}
            </span>
            <button type="button" disabled={page >= pages} onClick={() => set('page', page + 1)}>
              Siguiente
            </button>
          </nav>
        )}
      </section>
    </div>
  );
}
