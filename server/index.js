import express from 'express'
import cors from 'cors'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { existsSync } from 'node:fs'
import { auth } from './routes/auth.js'
import { leads } from './routes/leads.js'
import { priorizar } from './routes/priorizar.js'
import { admin } from './routes/admin.js'
import { requireAuth } from './auth/sesiones.js'
import { DB_PATH } from './db.js'

const app = express()
const PORT = Number(process.env.PORT ?? 3001)
const DIST = join(dirname(fileURLToPath(import.meta.url)), '..', 'dist')

// origin: true refleja el origen de la petición; credentials: true permite que
// viajen las cookies de sesión (imprescindible para el login).
app.use(cors({ origin: true, credentials: true }))
app.use(express.json({ limit: '100kb' }))

app.use((req, _res, next) => {
  console.log(`${req.method} ${req.originalUrl}`)
  next()
})

app.get('/api/salud', (_req, res) => res.json({ ok: true, db: DB_PATH }))

// Público: autenticación. Todo lo demás exige sesión.
app.use('/api/auth', auth)
app.use('/api/leads', requireAuth, leads)
app.use('/api/priorizar', requireAuth, priorizar)
app.use('/api/admin', requireAuth, admin)

// En producción, el mismo servidor sirve el frontend compilado (dist/), así que
// todo vive en un único dominio: sin CORS entre partes y las cookies funcionan.
// Requiere haber ejecutado `npm run build`.
if (existsSync(DIST)) {
  app.use(express.static(DIST))
  // Cualquier GET que no sea de /api devuelve el index (la SPA se encarga del resto).
  app.use((req, res, next) => {
    if (req.method === 'GET' && !req.path.startsWith('/api')) {
      return res.sendFile(join(DIST, 'index.html'))
    }
    next()
  })
}

app.use((req, res) => {
  res.status(404).json({ error: `Ruta no encontrada: ${req.method} ${req.originalUrl}` })
})

// Manejador central: convierte HttpError en respuesta; cualquier otra cosa es un 500.
app.use((error, _req, res, _next) => {
  const status = error.status ?? 500
  if (status >= 500) console.error(error)
  res.status(status).json({
    error: status >= 500 ? 'Error interno del servidor.' : error.message,
    ...(error.detalles && { detalles: error.detalles }),
  })
})

app.listen(PORT, () => {
  console.log(`API de KPB escuchando en http://localhost:${PORT}`)
  console.log(`Base de datos: ${DB_PATH}`)
})
