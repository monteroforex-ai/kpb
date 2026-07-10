/**
 * Un modelo de lenguaje puede devolver cualquier cosa. Nada de lo que produzca
 * entra en la respuesta de la API sin pasar por aquí.
 */
export function parseRespuestaModelo(bruto) {
  if (typeof bruto !== 'string' || !bruto.trim()) {
    throw new Error('El modelo devolvió una respuesta vacía.')
  }

  const json = extraerJson(bruto)

  let dato
  try {
    dato = JSON.parse(json)
  } catch {
    throw new Error(`El modelo no devolvió JSON válido: ${recorta(bruto)}`)
  }

  if (dato === null || typeof dato !== 'object' || Array.isArray(dato)) {
    throw new Error('El modelo no devolvió un objeto JSON.')
  }

  const score = Number(dato.score)
  if (!Number.isInteger(score) || score < 1 || score > 10) {
    throw new Error(`\`score\` fuera de rango: ${JSON.stringify(dato.score)}`)
  }

  const justificacion = typeof dato.justificacion === 'string' ? dato.justificacion.trim() : ''
  if (!justificacion) {
    throw new Error('Falta `justificacion`.')
  }

  return { score, justificacion: recorta(justificacion, 200) }
}

/** Tolera que el modelo envuelva el JSON en ```json ... ``` o añada prosa alrededor. */
function extraerJson(texto) {
  const sinVallas = texto.replace(/^\s*```(?:json)?\s*/i, '').replace(/\s*```\s*$/, '')
  const inicio = sinVallas.indexOf('{')
  const fin = sinVallas.lastIndexOf('}')
  return inicio !== -1 && fin > inicio ? sinVallas.slice(inicio, fin + 1) : sinVallas
}

const recorta = (s, max = 120) => (s.length > max ? `${s.slice(0, max - 1)}…` : s)
