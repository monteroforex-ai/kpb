/**
 * Base de la API.
 * - `npm run dev`: cadena vacía; el proxy de Vite manda /api a Express.
 * - dist abierto a doble clic (file://): no hay proxy, se apunta al puerto directo.
 * - Producción: define VITE_API_URL al construir.
 */
const API_BASE =
  import.meta.env.VITE_API_URL ??
  (typeof location !== 'undefined' && location.protocol === 'file:'
    ? 'http://localhost:3001'
    : '')

export class ApiError extends Error {
  constructor(message, status, detalles) {
    super(message)
    this.status = status
    this.detalles = detalles
  }
}

async function pedir(ruta, opciones = {}) {
  let respuesta
  try {
    respuesta = await fetch(`${API_BASE}${ruta}`, {
      headers: { 'Content-Type': 'application/json' },
      // Envía y recibe la cookie de sesión.
      credentials: 'include',
      ...opciones,
    })
  } catch {
    throw new ApiError(
      'No se puede contactar con el servidor. ¿Está arrancado? (npm run server)',
      0,
    )
  }

  const cuerpo = await respuesta.json().catch(() => null)

  if (!respuesta.ok) {
    throw new ApiError(
      cuerpo?.error ?? `El servidor respondió ${respuesta.status}.`,
      respuesta.status,
      cuerpo?.detalles,
    )
  }

  return cuerpo
}

// ── Autenticación ────────────────────────────────────────────────────
export const registrarse = (datos) =>
  pedir('/api/auth/register', { method: 'POST', body: JSON.stringify(datos) })

export const iniciarSesion = (datos) =>
  pedir('/api/auth/login', { method: 'POST', body: JSON.stringify(datos) })

export const cerrarSesion = () => pedir('/api/auth/logout', { method: 'POST' })

export const yo = () => pedir('/api/auth/me')

export const priorizarNotas = (texto) =>
  pedir('/api/priorizar', { method: 'POST', body: JSON.stringify({ texto }) })

export const estadoPriorizador = () => pedir('/api/priorizar/estado')

export const listarLeads = () => pedir('/api/leads')

export const crearLead = (datos) =>
  pedir('/api/leads', { method: 'POST', body: JSON.stringify(datos) })

/** Actualización parcial: solo los campos presentes en `cambios`. */
export const actualizarLead = (id, cambios) =>
  pedir(`/api/leads/${id}`, { method: 'PUT', body: JSON.stringify(cambios) })

export const borrarLead = (id) => pedir(`/api/leads/${id}`, { method: 'DELETE' })

/** Vacía por completo el radar de leads. Destructivo. */
export const vaciarRadar = () => pedir('/api/admin/reset', { method: 'POST' })
