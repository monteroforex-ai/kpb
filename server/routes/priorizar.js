import { Router } from 'express'
import { HttpError } from '../http-error.js'
import { extraerNotas } from '../ai/parse.js'
import { crearProveedor, priorizarNotas, LIMITE_LEADS, LIMITE_CARACTERES } from '../ai/index.js'

export const priorizar = Router()

// El proveedor se construye una vez: el cliente de OpenAI reutiliza conexiones.
const proveedor = crearProveedor()
console.log(`Priorizador: proveedor "${proveedor.nombre}"${proveedor.model ? ` (${proveedor.model})` : ''}`)

/* ── POST /api/priorizar ──────────────────────────────────────────────
   Body: { texto }  — notas pegadas de Salesforce o un CSV, una nota por línea.
   Devuelve: { proveedor, total, leads: [...] } ordenado por score descendente. */
priorizar.post('/', async (req, res) => {
  const { texto } = req.body ?? {}

  if (typeof texto !== 'string' || !texto.trim()) {
    throw new HttpError(400, 'Falta el campo `texto`.')
  }
  if (texto.length > LIMITE_CARACTERES) {
    throw new HttpError(413, `El texto supera el límite de ${LIMITE_CARACTERES} caracteres.`)
  }

  const notas = extraerNotas(texto)
  if (notas.length === 0) {
    throw new HttpError(400, 'No se ha encontrado ninguna nota en el texto.')
  }
  if (notas.length > LIMITE_LEADS) {
    throw new HttpError(413, `Demasiados leads: ${notas.length}. El máximo es ${LIMITE_LEADS}.`, {
      sugerencia: 'Procesa el archivo por tandas.',
    })
  }

  const leads = await priorizarNotas(notas, proveedor)

  res.json({
    proveedor: proveedor.nombre,
    modelo: proveedor.model,
    total: leads.length,
    leads,
  })
})

/* ── GET /api/priorizar/estado ───────────────────────────────────────
   Deja que el frontend avise de que está corriendo sin modelo real. */
priorizar.get('/estado', (_req, res) => {
  res.json({ proveedor: proveedor.nombre, modelo: proveedor.model })
})
