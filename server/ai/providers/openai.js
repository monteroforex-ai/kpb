import OpenAI from 'openai'
import { SYSTEM_PROMPT, buildUserPrompt } from '../prompt.js'
import { parseRespuestaModelo } from '../schema.js'

export function crearProveedorOpenAI({ apiKey, model, baseURL }) {
  const cliente = new OpenAI({ apiKey, ...(baseURL && { baseURL }) })

  return {
    nombre: 'openai',
    model,
    async analizar(nota) {
      const respuesta = await cliente.chat.completions.create({
        model,
        temperature: 0,
        max_tokens: 150,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: buildUserPrompt(nota) },
        ],
      })

      return parseRespuestaModelo(respuesta.choices[0]?.message?.content ?? '')
    },
  }
}
