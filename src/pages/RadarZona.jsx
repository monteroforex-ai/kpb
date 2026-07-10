import { useCallback, useEffect, useMemo, useState } from 'react'
import { CheckCircle2, CircleAlert, Trash2 } from 'lucide-react'
import { Card, CardHeader } from '../components/ui/Card.jsx'
import StatTile from '../components/ui/StatTile.jsx'
import ConfirmDialog from '../components/ui/ConfirmDialog.jsx'
import FiltersBar from '../components/radar/FiltersBar.jsx'
import LeadTable from '../components/radar/LeadTable.jsx'
import LeadForm from '../components/radar/LeadForm.jsx'
import { actualizarLead, borrarLead, listarLeads, vaciarRadar } from '../lib/api.js'
import { pendienteSeguimiento } from '../config/leads.js'
import { formatEuro } from '../lib/format.js'

const FILTROS_INI = { query: '', zona: '', temperatura: '', soloPendientes: false }

export default function RadarZona() {
  const [leads, setLeads] = useState([])
  const [estado, setEstado] = useState('cargando') // cargando | listo | error
  const [errorMsg, setErrorMsg] = useState('')
  const [refrescando, setRefrescando] = useState(false)
  const [filtros, setFiltros] = useState(FILTROS_INI)
  const [mensaje, setMensaje] = useState(null)
  const [form, setForm] = useState({ abierto: false, lead: null })
  const [aBorrar, setABorrar] = useState(null)
  const [confirmarVaciar, setConfirmarVaciar] = useState(false)
  const [vaciando, setVaciando] = useState(false)

  const cargar = useCallback(async (esRefresco = false) => {
    if (esRefresco) setRefrescando(true)
    try {
      const datos = await listarLeads()
      setLeads(datos)
      setEstado('listo')
      setErrorMsg('')
    } catch (e) {
      setEstado('error')
      setErrorMsg(e.message)
    } finally {
      setRefrescando(false)
    }
  }, [])

  useEffect(() => {
    cargar()
  }, [cargar])

  // Cambios locales optimistas.
  const patch = (id, cambios) =>
    setLeads((prev) => prev.map((l) => (l.id === id ? { ...l, ...cambios } : l)))

  const onTemp = (id, temperatura) => patch(id, { temperatura })

  const onFecha = async (id, fecha) => {
    const previo = leads.find((l) => l.id === id)?.proximo_contacto ?? ''
    patch(id, { proximo_contacto: fecha || null })
    try {
      await actualizarLead(id, { proximo_contacto: fecha })
    } catch (e) {
      patch(id, { proximo_contacto: previo })
      setMensaje({ tono: 'error', texto: e.message })
    }
  }

  // "Contactado hoy": sella el último contacto y programa el siguiente toque.
  const onContactado = async (id, fecha) => {
    const hoy = new Date().toISOString().slice(0, 10)
    const previo = leads.find((l) => l.id === id) ?? {}
    patch(id, { ultimo_contacto: hoy, proximo_contacto: fecha })
    try {
      await actualizarLead(id, { contactadoHoy: true, proximo_contacto: fecha })
      setMensaje({
        tono: 'ok',
        texto: fecha ? 'Contacto registrado. Próximo toque programado.' : 'Contacto registrado.',
      })
    } catch (e) {
      patch(id, { ultimo_contacto: previo.ultimo_contacto, proximo_contacto: previo.proximo_contacto })
      setMensaje({ tono: 'error', texto: e.message })
    }
  }

  const onGuardado = (lead, editando) => {
    setForm({ abierto: false, lead: null })
    if (editando) patch(lead.id, lead)
    else setLeads((prev) => [lead, ...prev])
    setMensaje({ tono: 'ok', texto: editando ? 'Lead actualizado.' : 'Lead añadido al radar.' })
  }

  const confirmarBorrado = async () => {
    const lead = aBorrar
    setABorrar(null)
    try {
      await borrarLead(lead.id)
      setLeads((prev) => prev.filter((l) => l.id !== lead.id))
      setMensaje({ tono: 'ok', texto: 'Lead borrado.' })
    } catch (e) {
      setMensaje({ tono: 'error', texto: e.message })
    }
  }

  const onVaciar = async () => {
    setVaciando(true)
    try {
      await vaciarRadar()
      setConfirmarVaciar(false)
      setLeads([])
      setMensaje({ tono: 'ok', texto: 'Radar vaciado.' })
    } catch (e) {
      setMensaje({ tono: 'error', texto: e.message })
    } finally {
      setVaciando(false)
    }
  }

  const zonas = useMemo(
    () => [...new Set(leads.map((l) => l.zona).filter(Boolean))].sort((a, b) => a.localeCompare(b)),
    [leads],
  )

  const pendientesTotal = useMemo(() => leads.filter(pendienteSeguimiento).length, [leads])

  const visibles = useMemo(() => {
    const q = filtros.query.trim().toLowerCase()
    return leads.filter((l) => {
      if (filtros.zona && l.zona !== filtros.zona) return false
      if (filtros.temperatura && l.temperatura !== filtros.temperatura) return false
      if (filtros.soloPendientes && !pendienteSeguimiento(l)) return false
      if (q) {
        const heno = `${l.nombre ?? ''} ${l.telefono ?? ''} ${l.direccion ?? ''} ${l.zona ?? ''} ${l.notas ?? ''}`.toLowerCase()
        if (!heno.includes(q)) return false
      }
      return true
    })
  }, [leads, filtros])

  const kpis = useMemo(() => {
    const calientes = leads.filter((l) => l.temperatura === 'caliente').length
    const conPrecio = leads.filter((l) => l.precio).map((l) => l.precio)
    const media = conPrecio.length ? conPrecio.reduce((a, b) => a + b, 0) / conPrecio.length : NaN
    return { total: leads.length, calientes, pendientes: pendientesTotal, media }
  }, [leads, pendientesTotal])

  if (estado === 'error') {
    return (
      <div className="rounded-2xl border border-critical/40 bg-critical/10 p-6 text-center">
        <CircleAlert className="mx-auto text-critical" />
        <p className="mt-3 text-sm font-medium">No se pudieron cargar los leads</p>
        <p className="mt-1 text-xs text-ink-2">{errorMsg}</p>
        <button onClick={() => cargar()} className="mt-4 rounded-xl bg-brand px-4 py-2 text-sm font-medium text-on-brand hover:opacity-90">
          Reintentar
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <FiltersBar
        query={filtros.query}
        zona={filtros.zona}
        temperatura={filtros.temperatura}
        soloPendientes={filtros.soloPendientes}
        zonas={zonas}
        pendientes={pendientesTotal}
        onChange={(p) => setFiltros((f) => ({ ...f, ...p }))}
        onRefresh={() => cargar(true)}
        refrescando={refrescando}
        onNuevo={() => setForm({ abierto: true, lead: null })}
      />

      {mensaje && (
        <p className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs ${mensaje.tono === 'ok' ? 'border-good/40 bg-good/10 text-ink-2' : 'border-critical/40 bg-critical/10 text-ink-2'}`}>
          {mensaje.tono === 'ok' ? <CheckCircle2 size={14} className="shrink-0 text-good" /> : <CircleAlert size={14} className="shrink-0 text-critical" />}
          {mensaje.texto}
        </p>
      )}

      <section aria-label="Indicadores" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatTile label="Leads en cartera" value={kpis.total} hint="generados por ti" />
        <StatTile label="Calientes" value={kpis.calientes} hint="oportunidad alta" />
        <StatTile label="Seguimientos hoy" value={kpis.pendientes} hint="pendientes o vencidos" />
        <StatTile label="Valor medio" value={formatEuro(kpis.media)} hint="de los que lo tienen" />
      </section>

      <Card>
        <CardHeader
          title="Mis leads"
          subtitle={estado === 'cargando' ? 'Cargando…' : `${visibles.length} ${visibles.length === 1 ? 'lead' : 'leads'}`}
          action={
            <button
              onClick={() => setConfirmarVaciar(true)}
              disabled={vaciando || leads.length === 0}
              className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-medium text-ink-muted transition-colors hover:text-critical disabled:opacity-40"
            >
              <Trash2 size={13} />
              Vaciar radar
            </button>
          }
        />
        {estado === 'cargando' ? (
          <ul className="divide-y divide-hairline">
            {[0, 1, 2, 3].map((i) => (
              <li key={i} className="flex animate-pulse items-center gap-4 p-4">
                <div className="h-4 flex-1 rounded bg-raised" />
                <div className="h-4 w-24 rounded bg-raised" />
                <div className="h-4 w-20 rounded bg-raised" />
              </li>
            ))}
          </ul>
        ) : (
          <LeadTable
            leads={visibles}
            onTemp={onTemp}
            onFecha={onFecha}
            onContactado={onContactado}
            onEditar={(lead) => setForm({ abierto: true, lead })}
            onBorrar={setABorrar}
            onError={(t) => setMensaje({ tono: 'error', texto: t })}
          />
        )}
      </Card>

      <LeadForm
        abierto={form.abierto}
        lead={form.lead}
        onGuardado={onGuardado}
        onCerrar={() => setForm({ abierto: false, lead: null })}
      />

      <ConfirmDialog
        abierto={Boolean(aBorrar)}
        titulo="¿Borrar este lead?"
        mensaje={`Se eliminará "${aBorrar?.nombre ?? aBorrar?.telefono ?? 'este lead'}" de forma permanente.`}
        textoConfirmar="Sí, borrar"
        onConfirmar={confirmarBorrado}
        onCancelar={() => setABorrar(null)}
      />

      <ConfirmDialog
        abierto={confirmarVaciar}
        titulo="¿Vaciar el radar?"
        mensaje="Se borrarán TODOS tus leads de forma permanente. Esta acción no se puede deshacer."
        textoConfirmar="Sí, vaciar todo"
        ocupado={vaciando}
        onConfirmar={onVaciar}
        onCancelar={() => setConfirmarVaciar(false)}
      />
    </div>
  )
}
