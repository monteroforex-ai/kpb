/**
 * Convierte lo que el usuario pega en una lista de notas.
 *
 * Acepta dos formas: una nota por línea, o un CSV exportado de Salesforce.
 * Detecta el CSV por la presencia de un delimitador consistente en la cabecera.
 */
const DELIMITADORES = [',', ';', '\t']

export function extraerNotas(texto) {
  const lineas = texto.split(/\r?\n/).filter((l) => l.trim())
  if (lineas.length === 0) return []

  const delimitador = detectarDelimitador(lineas)
  if (!delimitador) return lineas.map((l) => l.trim())

  const filas = lineas.map((l) => partirCsv(l, delimitador))
  const cuerpo = pareceCabecera(filas[0]) ? filas.slice(1) : filas

  return cuerpo
    .map((celdas) => celdas.filter(Boolean).join(' · ').trim())
    .filter(Boolean)
}

/**
 * Un delimitador solo cuenta si aparece el mismo número de veces en todas las líneas
 * de la muestra Y produce al menos 3 columnas. El umbral de 3 no es cosmético: una
 * nota en prosa como "Herencia entre hermanos, prisa por vender" tiene exactamente
 * una coma, y con el umbral en 1 se troceaba como si fuera un CSV de dos columnas.
 * Un CSV de dos columnas se salva igualmente si trae cabecera reconocible.
 */
function detectarDelimitador(lineas) {
  // Una sola línea nunca es un CSV: es una nota que da la casualidad de llevar comas.
  if (lineas.length < 2) return null

  const muestra = lineas.slice(0, 5)
  for (const d of DELIMITADORES) {
    const cuentas = muestra.map((l) => contarFuera(l, d))
    const uniforme = cuentas[0] >= 1 && cuentas.every((c) => c === cuentas[0])
    if (!uniforme) continue
    if (cuentas[0] >= 2 || pareceCabecera(partirCsv(lineas[0], d))) return d
  }
  return null
}

/** Cuenta ocurrencias del delimitador fuera de comillas dobles. */
function contarFuera(linea, delimitador) {
  let dentro = false
  let n = 0
  for (const char of linea) {
    if (char === '"') dentro = !dentro
    else if (char === delimitador && !dentro) n++
  }
  return n
}

function partirCsv(linea, delimitador) {
  const celdas = []
  let actual = ''
  let dentro = false

  for (let i = 0; i < linea.length; i++) {
    const char = linea[i]
    if (char === '"') {
      if (dentro && linea[i + 1] === '"') {
        actual += '"'
        i++
      } else {
        dentro = !dentro
      }
    } else if (char === delimitador && !dentro) {
      celdas.push(actual.trim())
      actual = ''
    } else {
      actual += char
    }
  }
  celdas.push(actual.trim())
  return celdas
}

const CABECERAS = /^(id|nombre|name|lead|nota|notas|notes|descripcion|descripción|comentario|telefono|teléfono|email|fecha|estado)$/i

const pareceCabecera = (celdas) => celdas.filter((c) => CABECERAS.test(c.trim())).length >= 2
