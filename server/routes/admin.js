import { Router } from 'express'
import { db } from '../db.js'

export const admin = Router()

/* ── POST /api/admin/reset ────────────────────────────────────────────
   Vacía los leads DEL USUARIO actual. DESTRUCTIVO: el frontend confirma. */
admin.post('/reset', (req, res) => {
  db.prepare('DELETE FROM leads WHERE usuario_id = ?').run(req.usuario.id)
  res.json({ ok: true, total: 0 })
})
