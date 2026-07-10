import { useEffect, useState } from 'react'
import { X } from 'lucide-react'
import { ORDEN_TEMP, TEMPERATURAS } from '../../config/leads.js'
import { crearLead, actualizarLead } from '../../lib/api.js'

const VACIO = {
  nombre: '',
  telefono: '',
  zona: '',
  direccion: '',
  precio: '',
  temperatura: 'templado',
  proximo_contacto: '',
  notas: '',
}

/**
 * Alta y edición de un lead en un mismo formulario. Si recibe `lead`, edita;
 * si no, crea. Pensado para rellenarse rápido: solo nombre o teléfono es
 * obligatorio (lo que consigues al vuelo haciendo zona).
 */
export default function LeadForm({ abierto, lead, onGuardado, onCerrar }) {
  const [datos, setDatos] = useState(VACIO)
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState('')
  const editando = Boolean(lead)

  useEffect(() => {
    if (!abierto) return
    setError('')
    setDatos(
      lead
        ? {
            nombre: lead.nombre ?? '',
            telefono: lead.telefono ?? '',
            zona: lead.zona ?? '',
            direccion: lead.direccion ?? '',
            precio: lead.precio ?? '',
            temperatura: lead.temperatura ?? 'templado',
            proximo_contacto: lead.proximo_contacto ?? '',
            notas: lead.notas ?? '',
          }
        : VACIO,
    )
  }, [abierto, lead])

  useEffect(() => {
    if (!abierto) return
    const onKey = (e) => e.key === 'Escape' && !guardando && onCerrar()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [abierto, guardando, onCerrar])

  if (!abierto) return null

  const set = (campo) => (e) => setDatos((d) => ({ ...d, [campo]: e.target.value }))

  const guardar = async (e) => {
    e.preventDefault()
    if (!datos.nombre.trim() && !datos.telefono.trim()) {
      setError('Pon al menos un nombre o un teléfono.')
      return
    }
    setGuardando(true)
    setError('')
    try {
      const guardado = editando ? await actualizarLead(lead.id, datos) : await crearLead(datos)
      onGuardado(guardado, editando)
    } catch (err) {
      setError(err.message)
    } finally {
      setGuardando(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => !guardando && onCerrar()} />
      <form
        onSubmit={guardar}
        className="relative w-full max-w-lg rounded-t-2xl border border-hairline bg-surface p-5 shadow-2xl sm:rounded-2xl"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold">{editando ? 'Editar lead' : 'Nuevo lead'}</h2>
          <button
            type="button"
            onClick={onCerrar}
            className="grid size-8 place-items-center rounded-lg text-ink-muted hover:bg-raised hover:text-ink"
          >
            <X size={16} />
          </button>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <Campo label="Nombre del contacto" className="col-span-2 sm:col-span-1">
            <input value={datos.nombre} onChange={set('nombre')} className={inputCls} placeholder="Sra. Puig" />
          </Campo>
          <Campo label="Teléfono" className="col-span-2 sm:col-span-1">
            <input value={datos.telefono} onChange={set('telefono')} className={inputCls} placeholder="677 88 99 00" inputMode="tel" />
          </Campo>
          <Campo label="Zona trabajada" className="col-span-2 sm:col-span-1">
            <input value={datos.zona} onChange={set('zona')} className={inputCls} placeholder="Carrer de Sants" />
          </Campo>
          <Campo label="Dirección del inmueble" className="col-span-2 sm:col-span-1">
            <input value={datos.direccion} onChange={set('direccion')} className={inputCls} placeholder="Sants, 210, 3º 1ª" />
          </Campo>
          <Campo label="Temperatura" className="col-span-2 sm:col-span-1">
            <select value={datos.temperatura} onChange={set('temperatura')} className={inputCls}>
              {ORDEN_TEMP.map((t) => (
                <option key={t} value={t}>
                  {TEMPERATURAS[t].label}
                </option>
              ))}
            </select>
          </Campo>
          <Campo label="Próximo contacto" className="col-span-2 sm:col-span-1">
            <input type="date" value={datos.proximo_contacto} onChange={set('proximo_contacto')} className={inputCls} />
          </Campo>
          <Campo label="Notas" className="col-span-2">
            <textarea
              value={datos.notas}
              onChange={set('notas')}
              rows={3}
              className="w-full resize-y rounded-lg border border-hairline bg-raised px-3 py-2 text-sm placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-brand"
              placeholder="Herencia entre hermanos, quieren vender antes de fin de año…"
            />
          </Campo>
        </div>

        {error && <p className="mt-3 text-xs text-critical">{error}</p>}

        <div className="mt-5 flex justify-end gap-2">
          <button type="button" onClick={onCerrar} disabled={guardando} className="rounded-xl px-4 py-2 text-sm font-medium text-ink-2 hover:bg-raised hover:text-ink disabled:opacity-40">
            Cancelar
          </button>
          <button type="submit" disabled={guardando} className="rounded-xl bg-brand px-4 py-2 text-sm font-medium text-on-brand hover:opacity-90 disabled:opacity-60">
            {guardando ? 'Guardando…' : editando ? 'Guardar cambios' : 'Crear lead'}
          </button>
        </div>
      </form>
    </div>
  )
}

const inputCls =
  'h-10 w-full rounded-lg border border-hairline bg-raised px-3 text-sm placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-brand'

function Campo({ label, className = '', children }) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1 block text-xs text-ink-2">{label}</span>
      {children}
    </label>
  )
}
