import { SYSTEM_PROMPT, buildUserPrompt } from '../prompt.js'
import { parseRespuestaModelo } from '../schema.js'

/** Modelo local vía Ollama. Sin SDK: la API de Ollama es un POST con fetch. */
export function crearProveedorOllama({ host, model }) {
  return {
    nombre: 'ollama',
    model,
    async analizar(nota) {
      const respuesta = await fetch(`${host}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(60_000),
        body: JSON.stringify({
          model,
          stream: false,
          format: 'json',
          options: { temperature: 0 },
          messages: [
            { role: 'system', content: SYSTEM_PROMPT },
            { role: 'user', content: buildUserPrompt(nota) },
          ],
        }),
      })

      if (!respuesta.ok) {
        const detalle = await respuesta.text().catch(() => '')
        throw new Error(`Ollama respondió ${respuesta.status}: ${detalle.slice(0, 200)}`)
      }

      const dato = await respuesta.json()
      return parseRespuestaModelo(dato.message?.content ?? '')
    },
  }
}
