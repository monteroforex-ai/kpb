import { Router } from 'express'
import { db, TEMPERATURAS } from '../db.js'
import { HttpError } from '../http-error.js'

export const leads = Router()

const COLUMNAS =
  'id, nombre, telefono, direccion, zona, precio, notas, temperatura, proximo_contacto, ultimo_contacto, fecha_creado'

/** Todas las consultas van acotadas al usuario de la sesión (req.usuario.id),
 *  para que nadie vea ni toque los leads de otra cuenta. */
const buscar = (id, usuarioId) =>
  db.prepare(`SELECT ${COLUMNAS} FROM leads WHERE id = ? AND usuario_id = ?`).get(id, usuarioId)

/* ── GET /api/leads ─────────────────────────────────────────────────── */
leads.get('/', (req, res) => {
  res.json(
    db
      .prepare(`SELECT ${COLUMNAS} FROM leads WHERE usuario_id = ? ORDER BY fecha_creado DESC, id DESC`)
      .all(req.usuario.id),
  )
})

/* ── POST /api/leads ──────────────────────────────────────────────────── */
leads.post('/', (req, res) => {
  const datos = normalizar(req.body ?? {})

  if (!datos.nombre && !datos.telefono) {
    throw new HttpError(400, 'Un lead necesita al menos un nombre o un teléfono.')
  }
  validarTemperatura(datos.temperatura)

  const { lastInsertRowid } = db
    .prepare(`
      INSERT INTO leads (usuario_id, nombre, telefono, direccion, zona, precio, notas, temperatura, proximo_contacto)
      VALUES (@usuario_id, @nombre, @telefono, @direccion, @zona, @precio, @notas,
              COALESCE(@temperatura, 'templado'), @proximo_contacto)
    `)
    .run({ ...datos, usuario_id: req.usuario.id })

  res.status(201).json(buscar(Number(lastInsertRowid), req.usuario.id))
})

/* ── PUT /api/leads/:id ───────────────────────────────────────────────── */
leads.put('/:id', (req, res) => {
  const id = parseId(req.params.id)
  const actual = buscar(id, req.usuario.id)
  if (!actual) throw new HttpError(404, 'Lead no encontrado.')

  const cuerpo = req.body ?? {}
  const cambios = {}

  for (const campo of ['nombre', 'telefono', 'direccion', 'zona', 'notas', 'proximo_contacto']) {
    if (campo in cuerpo) cambios[campo] = vacioANull(cuerpo[campo])
  }
  if ('precio' in cuerpo) cambios.precio = parsearPrecio(cuerpo.precio)
  if ('temperatura' in cuerpo) {
    validarTemperatura(cuerpo.temperatura)
    cambios.temperatura = cuerpo.temperatura
  }
  if (cuerpo.contactadoHoy) cambios.ultimo_contacto = new Date().toISOString().slice(0, 10)

  const campos = Object.keys(cambios)
  if (campos.length === 0) return res.json(actual)

  const set = campos.map((c) => `${c} = @${c}`).join(', ')
  db.prepare(`UPDATE leads SET ${set} WHERE id = @id AND usuario_id = @usuario_id`).run({
    ...cambios,
    id,
    usuario_id: req.usuario.id,
  })

  res.json(buscar(id, req.usuario.id))
})

/* ── DELETE /api/leads/:id ────────────────────────────────────────────── */
leads.delete('/:id', (req, res) => {
  const { changes } = db
    .prepare('DELETE FROM leads WHERE id = ? AND usuario_id = ?')
    .run(parseId(req.params.id), req.usuario.id)
  if (changes === 0) throw new HttpError(404, 'Lead no encontrado.')
  res.status(204).end()
})

function normalizar(cuerpo) {
  return {
    nombre: vacioANull(cuerpo.nombre),
    telefono: vacioANull(cuerpo.telefono),
    direccion: vacioANull(cuerpo.direccion),
    zona: vacioANull(cuerpo.zona),
    precio: parsearPrecio(cuerpo.precio),
    notas: vacioANull(cuerpo.notas),
    temperatura: cuerpo.temperatura ?? null,
    proximo_contacto: vacioANull(cuerpo.proximo_contacto),
  }
}

function validarTemperatura(t) {
  if (t != null && !TEMPERATURAS.includes(t)) {
    throw new HttpError(400, `Temperatura no válida: "${t}".`, { permitidas: TEMPERATURAS })
  }
}

const vacioANull = (v) => {
  if (v == null) return null
  const s = String(v).trim()
  return s.length ? s : null
}

function parsearPrecio(v) {
  if (v == null || v === '') return null
  const n = Number(String(v).replace(/[^\d]/g, ''))
  return Number.isInteger(n) && n > 0 ? n : null
}

function parseId(raw) {
  const id = Number(raw)
  if (!Number.isInteger(id) || id <= 0) throw new HttpError(400, `Id no válido: "${raw}".`)
  return id
}
