import { useEffect } from 'react'
import { AlertTriangle } from 'lucide-react'

/**
 * Diálogo modal de confirmación para acciones destructivas. Se cierra con Escape
 * o pulsando fuera. `tone="critical"` pinta el botón de acción en rojo.
 */
export default function ConfirmDialog({
  abierto,
  titulo,
  mensaje,
  textoConfirmar = 'Confirmar',
  textoCancelar = 'Cancelar',
  tone = 'critical',
  ocupado,
  onConfirmar,
  onCancelar,
}) {
  useEffect(() => {
    if (!abierto) return
    const onKey = (e) => e.key === 'Escape' && !ocupado && onCancelar()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [abierto, ocupado, onCancelar])

  if (!abierto) return null

  const botonAccion =
    tone === 'critical'
      ? 'bg-critical text-white hover:opacity-90'
      : 'bg-brand text-on-brand hover:opacity-90'

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={() => !ocupado && onCancelar()}
      />
      <div
        role="alertdialog"
        aria-modal="true"
        aria-label={titulo}
        className="relative w-full max-w-sm rounded-2xl border border-hairline bg-surface p-5 shadow-2xl"
      >
        <div className="flex gap-3">
          <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-xl bg-critical/15 text-critical">
            <AlertTriangle size={18} />
          </span>
          <div className="min-w-0">
            <h2 className="text-sm font-semibold">{titulo}</h2>
            <p className="mt-1 text-sm leading-relaxed text-ink-2">{mensaje}</p>
          </div>
        </div>

        <div className="mt-5 flex justify-end gap-2">
          <button
            onClick={onCancelar}
            disabled={ocupado}
            className="rounded-xl px-4 py-2 text-sm font-medium text-ink-2 hover:bg-raised hover:text-ink disabled:opacity-40"
          >
            {textoCancelar}
          </button>
          <button
            onClick={onConfirmar}
            disabled={ocupado}
            className={`rounded-xl px-4 py-2 text-sm font-medium disabled:opacity-60 ${botonAccion}`}
          >
            {ocupado ? 'Procesando…' : textoConfirmar}
          </button>
        </div>
      </div>
    </div>
  )
}
