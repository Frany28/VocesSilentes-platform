/** El estado IN_REVIEW solo existe tras la confirmación administrativa persistida. */
export function reportTrackingLabel(status) {
  if (status === 'RESOLVED') return 'Resuelto';
  if (status === 'IN_REVIEW') return 'En revisión';
  return 'Recibido';
}

/** Ningún mensaje promete fechas, revisión o solución antes de su registro. */
export function reportTrackingMessage(status) {
  if (status === 'RESOLVED') {
    return 'Tu reporte fue revisado y marcado como resuelto por el equipo. Gracias por ayudarnos a mejorar.';
  }
  if (status === 'IN_REVIEW') {
    return 'Tu reporte ya fue tomado en revisión por el equipo de VocesSilentes. Estamos trabajando para atenderlo lo antes posible, pero todavía no tenemos una fecha de solución confirmada.';
  }
  return 'Recibimos tu reporte correctamente. Está pendiente de revisión; podrás consultar aquí los cambios de estado.';
}
