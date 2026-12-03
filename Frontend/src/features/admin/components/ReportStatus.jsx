import { Badge } from '../../../components/ui/Badge.jsx';
/**
 * Presenta estados persistidos sin depender solo del color.
 * @param {{status: string}} props Estado recibido, en revisión o resuelto.
 * @returns {import('react').ReactElement} Estado accesible.
 */
export function ReportStatus({ status }) {
  const reviewed = status === 'IN_REVIEW';
  const resolved = status === 'RESOLVED';
  return (
    <Badge tone={resolved ? 'success' : reviewed ? 'info' : 'warning'}>
      {resolved ? 'Resuelto' : reviewed ? 'En revisión' : 'Pendiente'}
    </Badge>
  );
}
