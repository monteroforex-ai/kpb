import { CalendarClock, MapPin, MessageCircle, Pencil, Phone, Trash2 } from 'lucide-react'
import TemperaturaSelect from './TemperaturaSelect.jsx'
import ContactadoMenu from './ContactadoMenu.jsx'
import { seguimiento } from '../../config/leads.js'
import { formatEuro, formatTelefono } from '../../lib/format.js'

const TONO_TEXTO = {
  critical: 'text-critical',
  warning: 'text-warning',
  brand: 'text-brand',
  neutral: 'text-ink-muted',
}

const soloDigitos = (tel) => String(tel).replace(/\D/g, '')

function Contacto({ tel }) {
  if (!tel) return <span className="text-xs text-ink-muted">Sin teléfono</span>
  const wa = `34${soloDigitos(tel)}`
  return (
    <div className="flex items-center gap-2">
      <a href={`tel:${tel}`} className="inline-flex items-center gap-1.5 text-sm text-brand hover:underline">
        <Phone size={13} />
        <span className="tnum">{formatTelefono(tel)}</span>
      </a>
      <a
        href={`https://wa.me/${wa}`}
        target="_blank"
        rel="noreferrer noopener"
        aria-label="Abrir WhatsApp"
        className="grid size-7 place-items-center rounded-lg text-good ring-1 ring-hairline hover:bg-raised"
      >
        <MessageCircle size={14} />
      </a>
    </div>
  )
}

function Seguimiento({ lead, onFecha, onContactado }) {
  const s = seguimiento(lead.proximo_contacto)
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <span className={`inline-flex items-center gap-1 whitespace-nowrap text-xs font-medium ${TONO_TEXTO[s.tone]}`}>
          <CalendarClock size={12} />
          {s.label}
        </span>
        <input
          type="date"
          value={lead.proximo_contacto ?? ''}
          onChange={(e) => onFecha(lead.id, e.target.value)}
          aria-label="Fecha de próximo contacto"
          className="w-[8.5rem] rounded-lg border border-hairline bg-raised px-2 py-1 text-xs text-ink-2"
        />
      </div>
      <ContactadoMenu onContactado={(fecha) => onContactado(lead.id, fecha)} />
    </div>
  )
}

function Identidad({ lead }) {
  return (
    <div className="min-w-0">
      <p className="truncate font-medium">{lead.nombre ?? 'Sin nombre'}</p>
      <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-ink-muted">
        {lead.direccion && <span className="truncate">{lead.direccion}</span>}
        {lead.zona && (
          <span className="inline-flex items-center gap-0.5">
            <MapPin size={10} /> {lead.zona}
          </span>
        )}
        {lead.precio ? <span className="tnum">{formatEuro(lead.precio)}</span> : null}
      </div>
    </div>
  )
}

function Acciones({ lead, onEditar, onBorrar }) {
  return (
    <div className="flex items-center gap-1">
      <button onClick={() => onEditar(lead)} aria-label="Editar" className="grid size-8 place-items-center rounded-lg text-ink-muted hover:bg-raised hover:text-ink">
        <Pencil size={14} />
      </button>
      <button onClick={() => onBorrar(lead)} aria-label="Borrar" className="grid size-8 place-items-center rounded-lg text-ink-muted hover:bg-raised hover:text-critical">
        <Trash2 size={14} />
      </button>
    </div>
  )
}

export default function LeadTable({ leads, onTemp, onFecha, onContactado, onEditar, onBorrar, onError }) {
  if (leads.length === 0) {
    return (
      <div className="px-5 py-16 text-center">
        <p className="text-sm text-ink-2">No hay leads que coincidan.</p>
        <p className="mt-1 text-xs text-ink-muted">
          Pulsa <span className="font-medium text-ink-2">Nuevo lead</span> para registrar lo que
          captes haciendo zona, o ajusta los filtros.
        </p>
      </div>
    )
  }

  return (
    <>
      {/* Escritorio */}
      <div className="hidden overflow-x-auto lg:block">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-hairline text-left text-xs text-ink-muted">
              <th className="px-5 py-3 font-medium">Contacto</th>
              <th className="px-5 py-3 font-medium">Teléfono</th>
              <th className="px-5 py-3 font-medium">Temperatura</th>
              <th className="px-5 py-3 font-medium">Seguimiento</th>
              <th className="px-5 py-3" />
            </tr>
          </thead>
          <tbody>
            {leads.map((lead) => (
              <tr key={lead.id} className="border-b border-hairline/60 transition-colors last:border-0 hover:bg-raised/50">
                <td className="px-5 py-3.5"><Identidad lead={lead} /></td>
                <td className="px-5 py-3.5"><Contacto tel={lead.telefono} /></td>
                <td className="px-5 py-3.5">
                  <TemperaturaSelect id={lead.id} temperatura={lead.temperatura} onChanged={(t) => onTemp(lead.id, t)} onError={onError} />
                </td>
                <td className="px-5 py-3.5"><Seguimiento lead={lead} onFecha={onFecha} onContactado={onContactado} /></td>
                <td className="px-5 py-3.5 text-right"><Acciones lead={lead} onEditar={onEditar} onBorrar={onBorrar} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Móvil / tablet */}
      <ul className="divide-y divide-hairline lg:hidden">
        {leads.map((lead) => (
          <li key={lead.id} className="p-4">
            <div className="flex items-start justify-between gap-3">
              <Identidad lead={lead} />
              <TemperaturaSelect id={lead.id} temperatura={lead.temperatura} onChanged={(t) => onTemp(lead.id, t)} onError={onError} />
            </div>
            <div className="mt-3 flex items-center justify-between gap-3">
              <Contacto tel={lead.telefono} />
              <Acciones lead={lead} onEditar={onEditar} onBorrar={onBorrar} />
            </div>
            <div className="mt-3">
              <Seguimiento lead={lead} onFecha={onFecha} onContactado={onContactado} />
            </div>
          </li>
        ))}
      </ul>
    </>
  )
}
