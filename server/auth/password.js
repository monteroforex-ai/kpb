import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto'

/**
 * Hashing de contraseñas con scrypt (nativo de Node, sin dependencias).
 * Formato almacenado: "<salt hex>:<hash hex>". scrypt es deliberadamente lento
 * para resistir fuerza bruta; a escala personal el coste es despreciable.
 */
export function hashPassword(password) {
  const salt = randomBytes(16)
  const hash = scryptSync(password, salt, 64)
  return `${salt.toString('hex')}:${hash.toString('hex')}`
}

export function verifyPassword(password, almacenado) {
  const [saltHex, hashHex] = String(almacenado).split(':')
  if (!saltHex || !hashHex) return false
  const hash = Buffer.from(hashHex, 'hex')
  const prueba = scryptSync(password, Buffer.from(saltHex, 'hex'), 64)
  // Comparación en tiempo constante para no filtrar información por el tiempo.
  return hash.length === prueba.length && timingSafeEqual(hash, prueba)
}
