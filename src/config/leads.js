/**
 * Temperatura del lead. Gradiente natural: caliente rojo, templado ámbar, frío
 * azul. El color nunca va solo, siempre con etiqueta. Coincide con lo que valida
 * el backend (server/db.js -> TEMPERATURAS).
 */
export const TEMPERATURAS = {
  caliente: { label: 'Caliente', tone: 'critical', punto: 'bg-critical' },
  templado: { label: 'Templado', tone: 'warning', punto: 'bg-warning' },
  frio: { label: 'Frío', tone: 'neutral', punto: 'bg-ink-muted' },
}

export const ORDEN_TEMP = ['caliente', 'templado', 'frio']

/** Traduce la puntuación de urgencia del Priorizador (1–10) a temperatura.
 *  Mismos cortes que la prioridad Alta/Media/Baja, para que sean coherentes. */
export const temperaturaDesdeScore = (score) =>
  score >= 8 ? 'caliente' : score >= 5 ? 'templado' : 'frio'

/**
 * Fecha LOCAL (YYYY-MM-DD) a N días de hoy. `dias = null` → sin fecha.
 * Se construye con los componentes locales a propósito: usar toISOString() aquí
 * daría el día anterior en husos por delante de UTC (p. ej. Madrid).
 */
export function fechaEnDias(dias) {
  if (dias == null) return null
  const d = new Date()
  d.setDate(d.getDate() + dias)
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${dd}`
}

/** Hoy a medianoche, para comparar fechas sin la hora. */
const hoy0 = () => {
  const d = new Date()
  d.setHours(0, 0, 0, 0)
  return d
}

/**
 * Estado del seguimiento a partir de `proximo_contacto` ('YYYY-MM-DD').
 * Devuelve { estado, label, tone } para pintar el recordatorio.
 */
export function seguimiento(proximoContacto) {
  if (!proximoContacto) return { estado: 'sin', label: 'Sin seguimiento', tone: 'neutral' }

  const objetivo = new Date(`${proximoContacto}T00:00:00`)
  if (Number.isNaN(objetivo.getTime())) return { estado: 'sin', label: '—', tone: 'neutral' }

  const dias = Math.round((objetivo - hoy0()) / 86_400_000)

  if (dias < 0) return { estado: 'vencido', label: `Vencido (${-dias} d)`, tone: 'critical' }
  if (dias === 0) return { estado: 'hoy', label: 'Hoy', tone: 'warning' }
  if (dias <= 7) return { estado: 'proximo', label: `En ${dias} d`, tone: 'brand' }

  return {
    estado: 'futuro',
    label: objetivo.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' }),
    tone: 'neutral',
  }
}

/** ¿Este lead está pendiente de contactar (hoy o vencido)? */
export const pendienteSeguimiento = (lead) => {
  const s = seguimiento(lead.proximo_contacto)
  return s.estado === 'vencido' || s.estado === 'hoy'
}
