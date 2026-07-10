/**
 * Tarjeta de resultado. Pensada para enseñarse en un móvil a un cliente:
 * la cifra manda, el resto es contexto. `destacada` invierte el fondo para la
 * métrica principal (la inversión total).
 */
const ACENTOS = {
  brand: 'text-brand',
  aqua: 'text-aqua',
  amber: 'text-amber',
  violet: 'text-violet',
}

export default function MetricCard({ label, value, unit, nota, acento = 'brand', destacada }) {
  if (destacada) {
    return (
      <div className="rounded-2xl bg-brand p-5 text-on-brand sm:p-6">
        <p className="text-sm font-medium text-on-brand/70">{label}</p>
        <p className="mt-1.5 text-3xl font-semibold tracking-tight sm:text-4xl">{value}</p>
        {nota && <p className="mt-2 text-xs leading-relaxed text-on-brand/60">{nota}</p>}
      </div>
    )
  }

  return (
    <div className="rounded-2xl border border-hairline bg-surface p-5">
      <p className="text-sm font-medium text-ink-muted">{label}</p>
      <div className="mt-1.5 flex items-baseline gap-1.5">
        <span className={`text-3xl font-semibold tracking-tight ${ACENTOS[acento]}`}>{value}</span>
        {unit && <span className="text-sm text-ink-muted">{unit}</span>}
      </div>
      {nota && <p className="mt-2 text-xs leading-relaxed text-ink-muted">{nota}</p>}
    </div>
  )
}
