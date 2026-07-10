import { formatEuro, formatPercent } from '../../lib/format.js'

/**
 * Barra apilada de la inversión total. Segmentos separados por 2px de superficie;
 * leyenda siempre presente y con el importe en tinta, nunca en el color de la serie.
 */
export default function CostBreakdown({ compra, reforma, gastos }) {
  const total = compra + reforma + gastos
  const segmentos = [
    { label: 'Compra', value: compra, color: 'bg-brand' },
    { label: 'Reforma', value: reforma, color: 'bg-aqua' },
    { label: 'Gastos e impuestos', value: gastos, color: 'bg-amber' },
  ].filter((s) => s.value > 0)

  if (total <= 0) return null

  return (
    <div>
      <div className="flex h-3 gap-0.5 overflow-hidden rounded-full">
        {segmentos.map((s) => (
          <div
            key={s.label}
            className={`${s.color} first:rounded-l-full last:rounded-r-full`}
            style={{ width: `${(s.value / total) * 100}%` }}
          />
        ))}
      </div>

      <ul className="mt-4 space-y-2">
        {segmentos.map((s) => (
          <li key={s.label} className="flex items-center gap-2.5 text-sm">
            <span className={`size-2.5 shrink-0 rounded-sm ${s.color}`} />
            <span className="text-ink-2">{s.label}</span>
            <span className="tnum ml-auto font-medium">{formatEuro(s.value)}</span>
            <span className="tnum w-14 text-right text-xs text-ink-muted">
              {formatPercent(s.value / total, 0)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
