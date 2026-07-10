/**
 * Proveedor de respaldo: no llama a ningún modelo. Puntúa por señales léxicas.
 *
 * Existe por dos motivos: la app sigue siendo usable sin clave de API ni Ollama
 * levantado, y sirve de red cuando el modelo falla o devuelve basura. Es
 * deliberadamente tonto — no entiende el texto, solo busca patrones.
 */
const SENALES = [
  { peso: 3, patron: /\burgent\w*|\bcuanto antes\b|\bprisa\b|\bya\b|\binmediat\w*/i },
  { peso: 3, patron: /\bherenci\w*|\bhered\w*|\bpartición\b|\btestament\w*/i },
  { peso: 3, patron: /\bembarg\w*|\bsubast\w*|\bejecuci[óo]n hipotecaria\b|\bdeuda\b/i },
  { peso: 2, patron: /\bdivorci\w*|\bseparaci\w*/i },
  { peso: 2, patron: /\btraslad\w*|\bmudanz\w*|\bse\s+mud\w*/i },
  { peso: 1, patron: /\bexclusiv\w*/i },
  { peso: 1, patron: /\d[\d.\s]*\s*(?:€|eur\w*|k\b)/i },
  { peso: 1, patron: /(?:\+34[\s-]?)?[6-9]\d{2}[\s-]?\d{2}[\s-]?\d{2}[\s-]?\d{2}|\S+@\S+\.\w+/ },
  { peso: 1, patron: /\bvisita\w*|\bcita\b/i },
  { peso: -3, patron: /\bsolo\s+mirand\w*|\bno\s+tiene\s+prisa\b|\bm[áa]s\s+adelante\b|\bpens[áa]rs\w*/i },
]

const ETIQUETAS = [
  [/\bherenci\w*|\bhered\w*/i, 'herencia'],
  [/\bdivorci\w*|\bseparaci\w*/i, 'divorcio'],
  [/\bembarg\w*|\bsubast\w*|\bdeuda\b/i, 'embargo o deuda'],
  [/\burgent\w*|\bprisa\b|\bcuanto antes\b/i, 'urgencia declarada'],
  [/\btraslad\w*|\bmudanz\w*/i, 'mudanza'],
]

export function crearProveedorHeuristica() {
  return {
    nombre: 'heuristica',
    model: null,
    async analizar(nota) {
      const bruto = SENALES.reduce((total, s) => (s.patron.test(nota) ? total + s.peso : total), 0)
      // Base 2: una nota sin señales no es "imposible de cerrar", solo desconocida.
      const score = Math.max(1, Math.min(10, 2 + bruto))

      const detectadas = ETIQUETAS.filter(([p]) => p.test(nota)).map(([, e]) => e)
      const justificacion = detectadas.length
        ? `Señales detectadas: ${detectadas.join(', ')}.`
        : 'Sin señales de urgencia en la nota.'

      return { score, justificacion }
    },
  }
}
