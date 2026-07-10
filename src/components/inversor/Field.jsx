/** Campo numérico con deslizador acoplado. El input manda; el slider es una ayuda. */
export default function Field({ label, value, onChange, min, max, step = 1, suffix, hint }) {
  const clamp = (n) => Math.min(max, Math.max(min, n))

  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <label className="text-sm text-ink-2" htmlFor={label}>
          {label}
        </label>
        <div className="flex items-center gap-1.5">
          <input
            id={label}
            type="number"
            value={value}
            min={min}
            max={max}
            step={step}
            onChange={(e) => {
              const next = Number(e.target.value)
              onChange(Number.isFinite(next) ? clamp(next) : min)
            }}
            className="tnum w-28 rounded-lg border border-hairline bg-raised px-2.5 py-1.5 text-right text-sm font-medium"
          />
          {suffix && <span className="w-8 text-xs text-ink-muted">{suffix}</span>}
        </div>
      </div>

      <input
        type="range"
        aria-label={`${label} (deslizador)`}
        value={value}
        min={min}
        max={max}
        step={step}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-2.5 w-full"
      />

      {hint && <p className="mt-1 text-xs text-ink-muted">{hint}</p>}
    </div>
  )
}
