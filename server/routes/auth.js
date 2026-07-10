import { Router } from 'express'
import { db } from '../db.js'
import { HttpError } from '../http-error.js'
import { hashPassword, verifyPassword } from '../auth/password.js'
import {
  COOKIE,
  borrarSesion,
  crearSesion,
  leerCookies,
  limpiarCookie,
  ponerCookie,
  usuarioDeSesion,
} from '../auth/sesiones.js'

export const auth = Router()

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const MIN_PASSWORD = 8

/** Público (perfil). Un dato del usuario sin sus campos sensibles. */
const perfil = (u) => ({ id: u.id, email: u.email, nombre: u.nombre })

/* ── POST /api/auth/register ──────────────────────────────────────────
   Si REGISTRO_CODIGO está definido en el entorno, se exige para poder
   registrarse (evita altas de desconocidos cuando la app está publicada). */
auth.post('/register', (req, res) => {
  const { email, password, nombre, codigo } = req.body ?? {}

  if (process.env.REGISTRO_CODIGO && codigo !== process.env.REGISTRO_CODIGO) {
    throw new HttpError(403, 'Código de registro incorrecto.')
  }

  const correo = String(email ?? '').trim().toLowerCase()
  if (!EMAIL_RE.test(correo)) throw new HttpError(400, 'Email no válido.')
  if (typeof password !== 'string' || password.length < MIN_PASSWORD) {
    throw new HttpError(400, `La contraseña debe tener al menos ${MIN_PASSWORD} caracteres.`)
  }

  const existe = db.prepare('SELECT id FROM usuarios WHERE email = ?').get(correo)
  if (existe) throw new HttpError(409, 'Ya hay una cuenta con ese email.')

  const { lastInsertRowid } = db
    .prepare('INSERT INTO usuarios (email, nombre, password_hash) VALUES (?, ?, ?)')
    .run(correo, String(nombre ?? '').trim() || null, hashPassword(password))

  const id = Number(lastInsertRowid)
  const { token, maxAgeMs } = crearSesion(id)
  ponerCookie(res, token, maxAgeMs)
  res.status(201).json({ usuario: perfil({ id, email: correo, nombre: nombre ?? null }) })
})

/* ── POST /api/auth/login ─────────────────────────────────────────────
   Mensaje de error genérico a propósito: no revelamos si el fallo fue el
   email o la contraseña (no dar pistas a quien prueba credenciales). */
auth.post('/login', (req, res) => {
  const { email, password } = req.body ?? {}
  const correo = String(email ?? '').trim().toLowerCase()

  const usuario = db
    .prepare('SELECT id, email, nombre, password_hash FROM usuarios WHERE email = ?')
    .get(correo)

  if (!usuario || !verifyPassword(String(password ?? ''), usuario.password_hash)) {
    throw new HttpError(401, 'Email o contraseña incorrectos.')
  }

  const { token, maxAgeMs } = crearSesion(usuario.id)
  ponerCookie(res, token, maxAgeMs)
  res.json({ usuario: perfil(usuario) })
})

/* ── POST /api/auth/logout ────────────────────────────────────────────── */
auth.post('/logout', (req, res) => {
  borrarSesion(leerCookies(req)[COOKIE])
  limpiarCookie(res)
  res.json({ ok: true })
})

/* ── GET /api/auth/me ─────────────────────────────────────────────────
   Público: devuelve el usuario actual o null. Lo usa el frontend al arrancar
   para saber si ya hay sesión, sin provocar un 401. */
auth.get('/me', (req, res) => {
  const usuario = usuarioDeSesion(leerCookies(req)[COOKIE])
  res.json({ usuario: usuario ? perfil(usuario) : null })
})
