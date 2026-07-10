import { CheckCheck, ChevronDown } from 'lucide-react'
import { fechaEnDias } from '../../config/leads.js'
import { useAnchoredMenu } from '../../hooks/useAnchoredMenu.js'

/**
 * Botón "Contactado" que, al pulsarlo, pregunta cuándo es el próximo toque y
 * avanza el recordatorio de una vez. Es el gesto de "acabo de llamar, ¿cuándo
 * vuelvo?" — el que evita que un seguimiento se enfríe por olvido.
 */
const CADENCIAS = [
  { label: 'En 3 días', dias: 3 },
  { label: 'En 1 semana', dias: 7 },
  { label: 'En 2 semanas', dias: 14 },
  { label: 'En 1 mes', dias: 30 },
  { label: 'Sin próximo toque', dias: null },
]

export default function ContactadoMenu({ onContactado }) {
  const { triggerRef, abierto, setAbierto, estilo } = useAnchoredMenu({ ancho: 180, alturaEstimada: 250 })

  const elegir = (dias) => {
    setAbierto(false)
    onContactado(fechaEnDias(dias))
  }

  return (
    <>
      <button
        ref={triggerRef}
        onClick={() => setAbierto((v) => !v)}
        className="inline-flex items-center gap-1 rounded-lg border border-good/40 bg-good/10 px-2 py-1 text-xs font-medium text-good transition-colors hover:bg-good/20"
      >
        <CheckCheck size={13} />
        Contactado
        <ChevronDown size={11} />
      </button>

      {abierto && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setAbierto(false)} />
          <div
            style={estilo}
            className="z-50 overflow-hidden rounded-xl border border-hairline bg-surface py-1 shadow-xl"
          >
            <p className="px-3 py-1.5 text-xs text-ink-muted">Marcar y volver a llamar…</p>
            {CADENCIAS.map((c) => (
              <button
                key={c.label}
                onClick={() => elegir(c.dias)}
                className="block w-full px-3 py-2 text-left text-sm text-ink-2 hover:bg-raised hover:text-ink"
              >
                {c.label}
              </button>
            ))}
          </div>
        </>
      )}
    </>
  )
}
