import { crearProveedorOpenAI } from './providers/openai.js'
import { crearProveedorOllama } from './providers/ollama.js'
import { crearProveedorHeuristica } from './providers/heuristica.js'

export const LIMITE_LEADS = 50
export const LIMITE_CARACTERES = 40_000
const CONCURRENCIA = 4

/**
 * Elige proveedor según el entorno.
 *
 *   AI_PROVIDER=openai|ollama|heuristica   fuerza uno concreto
 *   AI_PROVIDER=auto (por defecto)         openai si hay clave, si no heurística
 *
 * Nunca lanza: si el proveedor pedido no se puede construir, cae en la heurística
 * y lo deja dicho. Un fallo de configuración no debe tumbar el servidor.
 */
export function crearProveedor(env = process.env) {
  const elegido = (env.AI_PROVIDER ?? 'auto').toLowerCase()

  if (elegido === 'heuristica') return crearProveedorHeuristica()

  if (elegido === 'openai' || (elegido === 'auto' && env.OPENAI_API_KEY)) {
    if (!env.OPENAI_API_KEY) {
      console.warn('AI_PROVIDER=openai pero falta OPENAI_API_KEY. Se usará la heurística.')
      return crearProveedorHeuristica()
    }
    return crearProveedorOpenAI({
      apiKey: env.OPENAI_API_KEY,
      model: env.OPENAI_MODEL ?? 'gpt-4o-mini',
      baseURL: env.OPENAI_BASE_URL,
    })
  }

  if (elegido === 'ollama') {
    return crearProveedorOllama({
      host: env.OLLAMA_HOST ?? 'http://localhost:11434',
      model: env.OLLAMA_MODEL ?? 'llama3.1',
    })
  }

  return crearProveedorHeuristica()
}

const respaldo = crearProveedorHeuristica()

/**
 * Puntúa cada nota y devuelve la lista ordenada de mayor a menor score.
 * Si el modelo falla en una nota concreta, esa nota cae en la heurística;
 * las demás no se ven afectadas.
 */
export async function priorizarNotas(notas, proveedor) {
  const resultados = await mapaConLimite(notas, CONCURRENCIA, async (texto, indice) => {
    try {
      const { score, justificacion } = await proveedor.analizar(texto)
      return { id: indice, texto, score, justificacion, fuente: proveedor.nombre }
    } catch (error) {
      console.warn(`Lead ${indice}: el modelo falló (${error.message}). Se usa la heurística.`)
      const { score, justificacion } = await respaldo.analizar(texto)
      return {
        id: indice,
        texto,
        score,
        justificacion,
        fuente: 'heuristica',
        aviso: 'El modelo no respondió; puntuación calculada por señales léxicas.',
      }
    }
  })

  // Orden estable: a igual score, se conserva el orden de entrada.
  return resultados.sort((a, b) => b.score - a.score || a.id - b.id)
}

/** Ejecuta `fn` sobre cada elemento con como mucho `limite` promesas en vuelo. */
async function mapaConLimite(items, limite, fn) {
  const salida = new Array(items.length)
  let siguiente = 0

  const trabajador = async () => {
    while (siguiente < items.length) {
      const i = siguiente++
      salida[i] = await fn(items[i], i)
    }
  }

  await Promise.all(Array.from({ length: Math.min(limite, items.length) }, trabajador))
  return salida
}
