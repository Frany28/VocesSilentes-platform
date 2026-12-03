import { Input } from '../../../components/ui/Input.jsx';
import { useAdminList } from '../data/use-admin-list.js';
import { AdminHeading } from '../components/AdminHeading.jsx';
import { Select } from '../../../components/ui/Select.jsx';
import { AdminFeedback } from '../components/AdminFeedback.jsx';
import { AdminUnavailable } from '../components/AdminUnavailable.jsx';
import { AdminReportRow } from '../components/AdminReportRow.jsx';
import { AdminPagination } from '../components/AdminPagination.jsx';
import { ReportListOverview } from '../components/ReportListOverview.jsx';
import '../styles/admin-reports-dashboard.css';

/**
 * Presenta reportes proporcionados por el consumidor; sin servicio publicado muestra integración pendiente.
 * @param {{reports?: object[], status?: string, error?: object, retry?: Function,
 * serverList?: object, complete?: boolean}} props Lectura y paginación del consumidor.
 * @returns {import('react').ReactElement} Listado adaptable y estados de lectura.
 */
export function AdminReports({
  reports = [],
  status = 'unavailable',
  error,
  retry,
  serverList,
  complete = true,
} = {}) {
  const localList = useAdminList(reports, 'status');
  const list = serverList ?? localList;
  const pending = reports.filter((report) => report.status === 'PENDING').length;
  const resolved = reports.filter((report) => report.status === 'RESOLVED').length;
  return (
    <div className="admin-page admin-reports-dashboard">
      <AdminHeading title="Reportes de la comunidad">
        Revisa cada caso y acompaña el aprendizaje.
      </AdminHeading>
      {status === 'ready' && (
        <ReportListOverview reports={reports} list={list} complete={complete} />
      )}
      <section className="admin-panel admin-reports-list-panel" aria-label="Consulta de reportes">
        <div className="admin-reports-list-heading">
          <div>
            <p className="admin-reports-eyebrow">BANDEJA DE REPORTES</p>
            <h2>Revisa y da seguimiento</h2>
            <p className="admin-muted">
              Busca un caso por su asunto o referencia y filtra según su estado.
            </p>
          </div>
          {status === 'ready' && (
            <span className="admin-reports-total">
              {list.total} {list.total === 1 ? 'coincidencia' : 'coincidencias'}
            </span>
          )}
        </div>
        <div className="admin-filters admin-reports-filters">
          <Input
            density="compact"
            appearance="plain"
            label="Buscar reportes"
            placeholder="Asunto o referencia"
            value={list.query}
            disabled={status === 'unavailable'}
            onChange={(event) => list.search(event.target.value)}
          />
          <Select
            label="Estado"
            value={list.filter}
            disabled={status === 'unavailable'}
            onChange={(event) => list.select(event.target.value)}
          >
            <option value="">Todos los estados</option>
            <option value="PENDING">Pendiente</option>
            <option value="RESOLVED">Resuelto</option>
          </Select>
        </div>
        {status === 'unavailable' ? (
          <AdminUnavailable title="Reportes no disponibles">
            La consulta y resolución de reportes requiere un servicio de backend que todavía no está
            disponible.
          </AdminUnavailable>
        ) : status !== 'ready' ? (
          <AdminFeedback status={status} error={error} retry={retry} noun="reportes" />
        ) : !list.items.length ? (
          <AdminFeedback
            status={list.total ? 'empty-page' : list.query || list.filter ? 'empty' : 'no-data'}
            noun="reportes"
            retry={
              list.total ? () => list.go(1) : list.query || list.filter ? list.reset : undefined
            }
          />
        ) : (
          <>
            <div className="admin-reports-results" aria-label="Reportes encontrados">
              {list.items.map((report) => (
                <AdminReportRow key={report.id} report={report} />
              ))}
            </div>
            <AdminPagination list={list} />
          </>
        )}
      </section>
    </div>
  );
}
