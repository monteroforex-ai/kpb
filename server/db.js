import { DatabaseSync } from 'node:sqlite'
import { mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
export const DB_PATH = process.env.KPB_DB ?? join(here, 'data', 'kpb.db')

mkdirSync(dirname(DB_PATH), { recursive: true })

export const db = new DatabaseSync(DB_PATH)

db.exec('PRAGMA journal_mode = WAL')
db.exec('PRAGMA foreign_keys = ON')

/** Temperatura del lead: cómo de caliente está la oportunidad. */
export const TEMPERATURAS = ['caliente', 'templado', 'frio']

/**
 * Cada usuario tiene sus propios leads (aislamiento por cuenta). `leads.usuario_id`
 * es obligatorio y con borrado en cascada: si se elimina un usuario, se llevan sus
 * leads y sesiones. Un lead necesita al menos nombre o teléfono (lo valida la API);
 * `proximo_contacto` es la fecha del recordatorio de seguimiento.
 */
export const SCHEMA = `
CREATE TABLE IF NOT EXISTS usuarios (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  email         TEXT NOT NULL UNIQUE,
  nombre        TEXT,
  password_hash TEXT NOT NULL,
  fecha_creado  TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS sesiones (
  token        TEXT PRIMARY KEY,
  usuario_id   INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  expira       TEXT NOT NULL,
  fecha_creado TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS leads (
  id               INTEGER PRIMARY KEY AUTOINCREMENT,
  usuario_id       INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  nombre           TEXT,
  telefono         TEXT,
  direccion        TEXT,
  zona             TEXT,
  precio           INTEGER,
  notas            TEXT,
  temperatura      TEXT NOT NULL DEFAULT 'templado'
                        CHECK (temperatura IN ('caliente', 'templado', 'frio')),
  proximo_contacto TEXT,
  ultimo_contacto  TEXT,
  fecha_creado     TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_leads_usuario ON leads (usuario_id);
CREATE INDEX IF NOT EXISTS idx_leads_temp    ON leads (temperatura);
CREATE INDEX IF NOT EXISTS idx_leads_segui   ON leads (proximo_contacto);
CREATE INDEX IF NOT EXISTS idx_sesiones_user ON sesiones (usuario_id);
`
