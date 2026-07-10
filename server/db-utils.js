/** Mantenimiento de la tabla `leads`. */
import { SCHEMA } from './db.js'

/** Crea la tabla si no existe. */
export function crearEsquema(db) {
  db.exec(SCHEMA)
}

/**
 * Vacía la tabla sin tocar el esquema. Evita DROP TABLE, que invalidaría las
 * sentencias ya preparadas en otras rutas. Reinicia el contador de ids.
 */
export function vaciar(db) {
  db.exec('DELETE FROM leads')
  db.exec("DELETE FROM sqlite_sequence WHERE name = 'leads'")
}

/** Reconstrucción total (elimina y recrea la tabla vacía). Para el CLI. */
export function reconstruir(db) {
  db.exec('DROP TABLE IF EXISTS leads')
  db.exec(SCHEMA)
}
