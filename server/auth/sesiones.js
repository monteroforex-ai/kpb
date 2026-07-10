import { randomBytes } from 'node:crypto'
import { db } from '../db.js'
import { HttpError } from '../http-error.js'

export const COOKIE = 'kpb_sesion'
const DIAS_VALIDEZ = 30

/** Crea una sesión para un usuario y devuelve su token. */
export function crearSesion(usuarioId) {
  const token = randomBytes(32).toString('hex')
  const expira = new Date(Date.now() + DIAS_VALIDEZ * 86_400_000).toISOString()
  db.prepare('INSERT INTO sesiones (token, usuario_id, expira) VALUES (?, ?, ?)').run(
    token,
    usuarioId,
    expira,
  )
  return { token, maxAgeMs: DIAS_VALIDEZ * 86_400_000 }
}

export function borrarSesion(token) {
  if (token) db.prepare('DELETE FROM sesiones WHERE token = ?').run(token)
}

/** Devuelve el usuario de una sesión válida, o null. Limpia sesiones caducadas. */
export function usuarioDeSesion(token) {
  if (!token) return null
  const fila = db
    .prepare(`
      SELECT s.expira, u.id, u.email, u.nombre
      FROM sesiones s JOIN usuarios u ON u.id = s.usuario_id
      WHERE s.token = ?
    `)
    .get(token)

  if (!fila) return null
  if (new Date(fila.expira) < new Date()) {
    borrarSesion(token)
    return null
  }
  return { id: fila.id, email: fila.email, nombre: fila.nombre }
}

/** Cookie httpOnly: el JS del navegador no puede leerla (protege ante XSS).
 *  En producción va con Secure + SameSite=None para que funcione también si el
 *  frontend y la API acaban en dominios distintos (HTTPS obligatorio). */
export function ponerCookie(res, token, maxAgeMs) {
  const produccion = process.env.NODE_ENV === 'production'
  res.cookie(COOKIE, token, {
    httpOnly: true,
    sameSite: produccion ? 'none' : 'lax',
    secure: produccion,
    maxAge: maxAgeMs,
    path: '/',
  })
}

export function limpiarCookie(res) {
  res.clearCookie(COOKIE, { path: '/' })
}

/** Lee las cookies de la petición sin dependencias externas. */
export function leerCookies(req) {
  const cabecera = req.headers.cookie
  if (!cabecera) return {}
  return Object.fromEntries(
    cabecera.split(';').map((c) => {
      const i = c.indexOf('=')
      return [c.slice(0, i).trim(), decodeURIComponent(c.slice(i + 1).trim())]
    }),
  )
}

/** Middleware: exige sesión válida y adjunta req.usuario. */
export function requireAuth(req, _res, next) {
  const token = leerCookies(req)[COOKIE]
  const usuario = usuarioDeSesion(token)
  if (!usuario) return next(new HttpError(401, 'Tienes que iniciar sesión.'))
  req.usuario = usuario
  req.tokenSesion = token
  next()
}
