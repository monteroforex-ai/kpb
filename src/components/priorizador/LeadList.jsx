import { Check, CircleAlert, Plus } from 'lucide-react'
import Badge from '../ui/Badge.jsx'
import { TEMPERATURAS, temperaturaDesdeScore } from '../../config/leads.js'

/** Prioridad derivada del score 1–10. El color nunca va solo: siempre lleva etiqueta. */
export function prioridadDe(score) {
  if (score >= 8) return { etiqueta: 'Alta', tone: 'critical' }
  if (score >= 5) return { etiqueta: 'Media', tone: 'warning' }
  return { etiqueta: 'Baja', tone: 'neutral' }
}

function ScoreDial({ score }) {
  return (
    <div className="flex shrink-0 flex-col items-center">
      <div className="flex size-11 items-baseline justify-center rounded-xl bg-raised ring-1 ring-hairline">
        <span className="tnum text-lg font-semibold">{score}</span>
        <span className="text-xs text-ink-muted">/10</span>
      </div>
    </div>
  )
}

export default function LeadList({ leads, cargando, añadidos, añadiendo, onAñadir }) {
  if (cargando) {
    return (
      <ul className="divide-y divide-hairline">
        {[0, 1, 2].map((i) => (
          <li key={i} className="flex animate-pulse gap-4 p-5">
            <div className="size-11 shrink-0 rounded-xl bg-raised" />
            <div className="flex-1 space-y-2 pt-1">
              <div className="h-3 w-24 rounded bg-raised" />
              <div className="h-3 w-3/4 rounded bg-raised" />
            </div>
          </li>
        ))}
      </ul>
    )
  }

  if (leads.length === 0) {
    return (
      <div className="px-5 py-16 text-center">
        <p className="text-sm text-ink-2">Aún no hay leads procesados.</p>
        <p className="mt-1 text-xs text-ink-muted">
          Suelta un archivo o pega tus notas: una línea por lead.
        </p>
      </div>
    )
  }

  return (
    <ol className="divide-y divide-hairline">
      {leads.map((lead, index) => {
        const { etiqueta, tone } = prioridadDe(lead.score)
        const temp = TEMPERATURAS[temperaturaDesdeScore(lead.score)]
        const yaAñadido = añadidos?.has(lead.id)
        return (
          <li key={lead.id} className="flex gap-4 p-4 sm:p-5">
            <span className="tnum mt-3 w-5 shrink-0 text-sm font-medium text-ink-muted">
              {index + 1}
            </span>

            <ScoreDial score={lead.score} />

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone={tone}>Prioridad {etiqueta}</Badge>
                <span className="inline-flex items-center gap-1 text-xs text-ink-muted">
                  <span className={`size-1.5 rounded-full ${temp.punto}`} />
                  {temp.label}
                </span>
                {lead.fuente === 'heuristica' && (
                  <span className="inline-flex items-center gap-1 rounded-md bg-raised px-2 py-0.5 text-xs text-ink-muted ring-1 ring-hairline">
                    <CircleAlert size={12} />
                    Sin modelo
                  </span>
                )}
              </div>

              <p className="mt-2 text-sm font-medium leading-relaxed text-ink-2">
                {lead.justificacion}
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">{lead.texto}</p>
            </div>

            <button
              onClick={() => onAñadir(lead)}
              disabled={yaAñadido || añadiendo}
              className={`inline-flex h-8 shrink-0 items-center gap-1.5 self-start rounded-lg px-2.5 text-xs font-medium transition-colors disabled:opacity-60 ${
                yaAñadido
                  ? 'text-good'
                  : 'bg-brand/10 text-brand ring-1 ring-brand/30 hover:bg-brand/20'
              }`}
            >
              {yaAñadido ? <Check size={14} /> : <Plus size={14} />}
              {yaAñadido ? 'En el radar' : 'Al radar'}
            </button>
          </li>
        )
      })}
    </ol>
  )
}
