/**
 * Inicializa la base de datos: crea la tabla `propiedades` (vacía).
 *
 *   node server/init_db.js            crea la tabla si no existe
 *   node server/init_db.js --reset    elimina y recrea la tabla vacía
 *
 * Ya no siembra datos de ejemplo: el radar se llena con el scraper.
 */
import { db, DB_PATH } from './db.js'
import { crearEsquema, reconstruir } from './db-utils.js'

if (process.argv.includes('--reset')) {
  console.log('⚠  --reset: se elimina la tabla `propiedades` y todos sus datos.')
  reconstruir(db)
  console.log('Tabla reconstruida (vacía).')
} else {
  crearEsquema(db)
  console.log('Tabla lista.')
}

const { total } = db.prepare('SELECT COUNT(*) AS total FROM leads').get()
console.log(`Base de datos en: ${DB_PATH}`)
console.log(`Leads actuales: ${total}`)
db.close()
