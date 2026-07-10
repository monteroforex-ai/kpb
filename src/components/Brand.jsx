import { useState } from 'react'

/**
 * Marca de la app: logo + "Kurbani Pre Baxt" en letra ligada + la cita.
 *
 * El logo intenta cargar /logo.png (colócalo en la carpeta `public`). Si no
 * existe o falla, cae en un emblema SVG que adopta el color de acento vigente,
 * así la app nunca se ve rota.
 */
function Emblema({ className = '' }) {
  return (
    <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
      <rect x="9" y="9" width="30" height="30" rx="7" transform="rotate(45 24 24)" stroke="currentColor" strokeWidth="1.75" opacity="0.9" />
      <rect x="17.5" y="17.5" width="13" height="13" rx="3" transform="rotate(45 24 24)" fill="currentColor" />
    </svg>
  )
}

function Logo({ size }) {
  const [falla, setFalla] = useState(false)
  if (falla) return <Emblema className={`${size} shrink-0 text-brand`} />
  return (
    <img
      src="/logo.png"
      alt="Kurbani Pre Baxt"
      onError={() => setFalla(true)}
      className={`${size} shrink-0 rounded-full object-cover`}
    />
  )
}

export default function Brand({ grande = false }) {
  if (grande) {
    return (
      <div className="flex flex-col items-center text-center">
        <Logo size="size-16" />
        <h1 className="mt-3 font-script text-4xl leading-none text-ink">Kurbani Pre Baxt</h1>
        <p className="mt-2 text-xs uppercase tracking-[0.2em] text-ink-muted">
          Sacrificios por Bendiciones
        </p>
      </div>
    )
  }

  return (
    <div className="flex items-center gap-2.5">
      <Logo size="size-9" />
      <div className="min-w-0 leading-tight">
        <p className="truncate font-script text-xl leading-none text-ink">Kurbani Pre Baxt</p>
        <p className="mt-1 text-[9px] uppercase leading-tight tracking-[0.08em] text-ink-muted">
          Sacrificios por Bendiciones
        </p>
      </div>
    </div>
  )
}
