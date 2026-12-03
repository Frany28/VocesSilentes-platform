import { Link } from 'react-router';
import { metricValue } from './metrics-format.js';

/**
 * Vista inmediata de indicadores reales del servidor, sin reinterpretar
 * ventanas ni convertir métricas ausentes en ceros.
 * @param {{data: object}} props Instantánea administrativa del backend.
 * @returns {import('react').ReactElement} Cuatro indicadores y acciones administrativas.
 */
export function AdminSummaryHighlights({ data }) {
  const items = [
    {
      title: 'Comunidad registrada',
      value: data.users,
      detail: 'Cuentas existentes',
      icon: '♙',
    },
    {
      title: 'Activos · 7 días',
      value: data.activity?.active7,
      detail: 'Actividad registrada',
      icon: '✦',
    },
    {
      title: 'Lecciones publicadas',
      value: data.catalog?.lessonsPublished,
      detail: 'Catálogo disponible',
      icon: '▤',
    },
    {
      title: 'Reportes pendientes',
      value: data.pendingReports,
      detail: 'Requieren atención',
      icon: '⚑',
    },
  ];
  return (
    <section className="admin-summary-highlights" aria-label="Indicadores destacados">
      <div className="admin-summary-section-title">
        <div>
          <p className="admin-summary-eyebrow">VISIÓN GENERAL</p>
          <h2>La comunidad de un vistazo</h2>
        </div>
        <span className="admin-summary-live-caption">Datos del servicio administrativo</span>
      </div>
      <div className="admin-summary-highlights-grid">
        {items.map((item, index) => (
          <article
            className="admin-summary-highlight"
            key={item.title}
            style={{ '--admin-card-index': index }}
          >
            <div className="admin-summary-highlight-top">
              <span className="admin-summary-highlight-icon" aria-hidden="true">
                {item.icon}
              </span>
              <span className="admin-summary-highlight-detail">{item.detail}</span>
            </div>
            <strong>{metricValue(item.value)}</strong>
            <h3>{item.title}</h3>
          </article>
        ))}
      </div>
      <nav className="admin-summary-shortcuts" aria-label="Accesos rápidos de administración">
        <Link to="/admin/users">
          Gestionar usuarios <span aria-hidden="true">→</span>
        </Link>
        <Link to="/admin/reports">
          Revisar reportes <span aria-hidden="true">→</span>
        </Link>
      </nav>
    </section>
  );
}
