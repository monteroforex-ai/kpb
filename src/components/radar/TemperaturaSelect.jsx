import { useState } from 'react'
import { Check, ChevronDown, Loader2 } from 'lucide-react'
import { ORDEN_TEMP, TEMPERATURAS } from '../../config/leads.js'
import { actualizarLead } from '../../lib/api.js'
import { useAnchoredMenu } from '../../hooks/useAnchoredMenu.js'

/**
 * Pastilla de temperatura, editable. Cambio optimista: se ve al instante y, si
 * la API falla, se revierte y se avisa. El menú se ancla a la ventana para no
 * quedar recortado por el contenedor de la tabla.
 */
export default function TemperaturaSelect({ id, temperatura, onChanged, onError }) {
  const { triggerRef, abierto, setAbierto, estilo } = useAnchoredMenu({ ancho: 160, alturaEstimada: 150 })
  const [guardando, setGuardando] = useState(false)
  const actual = TEMPERATURAS[temperatura] ?? TEMPERATURAS.templado

  const cambiar = async (nueva) => {
    setAbierto(false)
    if (nueva === temperatura) return
    setGuardando(true)
    const previo = temperatura
    onChanged(nueva)
    try {
      await actualizarLead(id, { temperatura: nueva })
    } catch (e) {
      onChanged(previo)
      onError?.(e.message)
    } finally {
      setGuardando(false)
    }
  }

  return (
    <>
      <button
        ref={triggerRef}
        onClick={() => setAbierto((v) => !v)}
        disabled={guardando}
        className="inline-flex items-center gap-1.5 rounded-full bg-raised px-2.5 py-1 text-xs font-medium text-ink-2 ring-1 ring-hairline transition-colors hover:text-ink disabled:opacity-60"
      >
        {guardando ? (
          <Loader2 size={12} className="animate-spin" />
        ) : (
          <span className={`size-1.5 shrink-0 rounded-full ${actual.punto}`} />
        )}
        {actual.label}
        <ChevronDown size={12} className="text-ink-muted" />
      </button>

      {abierto && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setAbierto(false)} />
          <ul
            style={estilo}
            className="z-50 overflow-hidden rounded-xl border border-hairline bg-surface py-1 shadow-xl"
          >
            {ORDEN_TEMP.map((clave) => (
              <li key={clave}>
                <button
                  onClick={() => cambiar(clave)}
                  className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-ink-2 hover:bg-raised hover:text-ink"
                >
                  <span className={`size-1.5 shrink-0 rounded-full ${TEMPERATURAS[clave].punto}`} />
                  {TEMPERATURAS[clave].label}
                  {clave === temperatura && <Check size={14} className="ml-auto text-brand" />}
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  )
}
