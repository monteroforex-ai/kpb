const TONES = {
  neutral: 'text-ink-2 ring-hairline',
  brand: 'text-brand ring-brand/30',
  good: 'text-good ring-good/30',
  warning: 'text-warning ring-warning/30',
  critical: 'text-critical ring-critical/30',
}

const DOTS = {
  neutral: 'bg-ink-muted',
  brand: 'bg-brand',
  good: 'bg-good',
  warning: 'bg-warning',
  critical: 'bg-critical',
}

/** El color nunca va solo: el punto acompaña siempre a la etiqueta de texto. */
export default function Badge({ tone = 'neutral', children }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-raised px-2.5 py-1 text-xs font-medium ring-1 ${TONES[tone]}`}
    >
      <span className={`size-1.5 shrink-0 rounded-full ${DOTS[tone]}`} />
      {children}
    </span>
  )
}
