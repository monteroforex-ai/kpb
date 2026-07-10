import { ArrowDownRight, ArrowUpRight } from 'lucide-react'

/**
 * Cifra única. `delta` es la variación relativa; `deltaGood` indica si subir es bueno
 * (en "días en mercado" bajar es lo deseable).
 */
export default function StatTile({ label, value, unit, delta, deltaGood = true, hint }) {
  const hasDelta = typeof delta === 'number' && isFinite(delta) && delta !== 0
  const rising = delta > 0
  const positive = rising === deltaGood
  const Arrow = rising ? ArrowUpRight : ArrowDownRight

  return (
    <div className="rounded-2xl border border-hairline bg-surface p-4 sm:p-5">
      <p className="text-xs font-medium text-ink-muted">{label}</p>
      <div className="mt-2 flex items-baseline gap-1.5">
        <span className="text-2xl font-semibold tracking-tight sm:text-3xl">{value}</span>
        {unit && <span className="text-sm text-ink-muted">{unit}</span>}
      </div>
      {/* En tarjetas estrechas delta y apunte se apilan; nunca se parten ni se truncan. */}
      <div className="mt-2 flex flex-col gap-0.5 sm:flex-row sm:items-center sm:gap-2">
        {hasDelta && (
          <span
            className={`inline-flex shrink-0 items-center gap-0.5 whitespace-nowrap text-xs font-medium ${
              positive ? 'text-good' : 'text-critical'
            }`}
          >
            <Arrow size={14} className="shrink-0" />
            {Math.abs(delta * 100).toFixed(1).replace('.', ',')} %
          </span>
        )}
        {hint && <span className="text-xs leading-tight text-ink-muted">{hint}</span>}
      </div>
    </div>
  )
}
