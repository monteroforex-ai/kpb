import { useEffect, useState } from 'react'
import { CheckCircle2, CircleAlert, Info, Loader2, Radar, Trash2, Wand2 } from 'lucide-react'
import { Card, CardHeader } from '../components/ui/Card.jsx'
import DropZone from '../components/priorizador/DropZone.jsx'
import LeadList from '../components/priorizador/LeadList.jsx'
import { crearLead, estadoPriorizador, priorizarNotas } from '../lib/api.js'
import { temperaturaDesdeScore } from '../config/leads.js'

/**
 * Convierte una nota puntuada en un lead para el Radar. Extrae el teléfono con
 * regex y toma un nombre tentativo del primer fragmento; la nota entera queda en
 * `notas` y la temperatura se deriva del score. Lo demás se afina en el Radar.
 */
function leadDesdeNota(scored) {
  const texto = scored.texto
  const tel = texto.match(/(?:\+34[\s-]?)?[6-9]\d{2}[\s-]?\d{2}[\s-]?\d{2}[\s-]?\d{2}/)
  const telefono = tel ? tel[0].replace(/\D/g, '').replace(/^34/, '') : null

  const primer = texto.split(/[—\-:·,]/)[0].trim()
  const nombre = primer.length >= 2 && primer.length <= 40 ? primer : telefono ? null : texto.slice(0, 50)

  return { nombre, telefono, notas: texto, temperatura: temperaturaDesdeScore(scored.score) }
}

const EJEMPLO = `Ana Ruiz — piso en Les Corts, herencia entre 3 hermanos, quieren vender cuanto antes. 622 41 08 73
Consulta web: pareja busca info del mercado en Sants, solo mirando de momento
Marc Vidal — divorcio, ático en Numància, pide 415.000 €, visita el jueves
Aviso de embargo con subasta en 2 meses, necesita vender ya
Referido de notaría: local en Les Corts, hipoteca concedida, marc@ejemplo.com
Llamada perdida, sin contexto`

export default function PriorizadorIA() {
  const [texto, setTexto] = useState('')
  const [leads, setLeads] = useState([])
  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState(null)
  const [proveedor, setProveedor] = useState(null)
  const [añadidos, setAñadidos] = useState(new Set())
  const [añadiendo, setAñadiendo] = useState(false)
  const [aviso, setAviso] = useState(null)

  useEffect(() => {
    estadoPriorizador()
      .then(setProveedor)
      .catch(() => setProveedor(null))
  }, [])

  const añadirUno = async (scored) => {
    setAñadiendo(true)
    try {
      await crearLead(leadDesdeNota(scored))
      setAñadidos((prev) => new Set(prev).add(scored.id))
      setAviso({ tono: 'ok', texto: 'Lead añadido al Radar.' })
    } catch (e) {
      setAviso({ tono: 'error', texto: `No se pudo añadir: ${e.message}` })
    } finally {
      setAñadiendo(false)
    }
  }

  const añadirTodos = async () => {
    setAñadiendo(true)
    const pendientes = leads.filter((l) => !añadidos.has(l.id))
    let ok = 0
    for (const scored of pendientes) {
      try {
        await crearLead(leadDesdeNota(scored))
        setAñadidos((prev) => new Set(prev).add(scored.id))
        ok++
      } catch {
        /* seguimos con el resto */
      }
    }
    setAñadiendo(false)
    setAviso({
      tono: ok === pendientes.length ? 'ok' : 'error',
      texto: `${ok} de ${pendientes.length} leads añadidos al Radar.`,
    })
  }

  const procesar = async () => {
    setCargando(true)
    setError(null)
    try {
      const resultado = await priorizarNotas(texto)
      setLeads(resultado.leads)
      setAñadidos(new Set())
      setAviso(null)
      setProveedor({ proveedor: resultado.proveedor, modelo: resultado.modelo })
    } catch (e) {
      setError(e.message)
      setLeads([])
    } finally {
      setCargando(false)
    }
  }

  const limpiar = () => {
    setTexto('')
    setLeads([])
    setError(null)
    setAñadidos(new Set())
    setAviso(null)
  }

  const altas = leads.filter((l) => l.score >= 8).length
  const sinModelo = proveedor?.proveedor === 'heuristica'

  return (
    <div className="grid gap-6 lg:grid-cols-5">
      <div className="space-y-4 lg:col-span-2">
        <DropZone onText={(t) => setTexto((prev) => (prev ? `${prev}\n${t}` : t))} />

        <Card className="overflow-hidden">
          <CardHeader
            title="Notas y leads"
            subtitle="Una línea por lead, o un CSV de Salesforce"
            action={
              <button
                onClick={() => setTexto(EJEMPLO)}
                className="whitespace-nowrap text-xs font-medium text-brand hover:underline"
              >
                Usar ejemplo
              </button>
            }
          />
          <textarea
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            rows={12}
            placeholder="Pega aquí el historial de notas copiado de Salesforce…"
            aria-label="Notas y leads"
            className="w-full resize-y bg-transparent p-4 text-sm leading-relaxed placeholder:text-ink-muted focus:outline-none"
          />
          <div className="flex items-center justify-between gap-3 border-t border-hairline px-4 py-3">
            <button
              onClick={limpiar}
              disabled={cargando || (!texto && leads.length === 0)}
              className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs text-ink-muted transition-colors hover:text-ink disabled:pointer-events-none disabled:opacity-40"
            >
              <Trash2 size={14} />
              Limpiar
            </button>

            <button
              onClick={procesar}
              disabled={!texto.trim() || cargando}
              className="inline-flex items-center gap-2 rounded-xl bg-brand px-4 py-2 text-sm font-medium text-on-brand transition-opacity hover:opacity-90 disabled:pointer-events-none disabled:opacity-40"
            >
              {cargando ? <Loader2 size={16} className="animate-spin" /> : <Wand2 size={16} />}
              {cargando ? 'Analizando…' : 'Priorizar'}
            </button>
          </div>
        </Card>

        {error && (
          <p className="flex gap-2 rounded-xl border border-critical/40 bg-critical/10 p-3 text-xs leading-relaxed text-ink-2">
            <CircleAlert size={14} className="mt-0.5 shrink-0 text-critical" />
            <span>{error}</span>
          </p>
        )}

        <p className="flex gap-2 rounded-xl border border-hairline bg-surface p-3 text-xs leading-relaxed text-ink-muted">
          <Info size={14} className="mt-0.5 shrink-0" />
          <span>
            {sinModelo ? (
              <>
                No hay modelo configurado: se está puntuando con una heurística de señales
                léxicas. Copia <code className="text-ink-2">.env.example</code> a{' '}
                <code className="text-ink-2">.env</code> y añade tu clave para usar el modelo.
              </>
            ) : proveedor ? (
              <>
                Las notas se envían a <span className="text-ink-2">{proveedor.proveedor}</span>
                {proveedor.modelo && <> ({proveedor.modelo})</>} para analizarlas. Si el modelo
                falla, ese lead cae en la heurística y se marca como tal.
              </>
            ) : (
              <>Comprobando la configuración del modelo…</>
            )}
          </span>
        </p>
      </div>

      <Card className="lg:col-span-3">
        <CardHeader
          title="Leads priorizados"
          subtitle={
            leads.length
              ? `${leads.length} ${leads.length === 1 ? 'lead' : 'leads'} · ${altas} de prioridad alta`
              : 'Pendiente de procesar'
          }
          action={
            leads.length > 0 && (
              <button
                onClick={añadirTodos}
                disabled={añadiendo || leads.every((l) => añadidos.has(l.id))}
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-brand px-3 py-1.5 text-xs font-medium text-on-brand transition-opacity hover:opacity-90 disabled:opacity-40"
              >
                {añadiendo ? <Loader2 size={13} className="animate-spin" /> : <Radar size={13} />}
                Añadir todos al Radar
              </button>
            )
          }
        />

        {aviso && (
          <div
            className={`flex items-center gap-2 border-b px-5 py-2.5 text-xs ${
              aviso.tono === 'ok'
                ? 'border-hairline bg-good/10 text-ink-2'
                : 'border-hairline bg-critical/10 text-ink-2'
            }`}
          >
            {aviso.tono === 'ok' ? (
              <CheckCircle2 size={14} className="shrink-0 text-good" />
            ) : (
              <CircleAlert size={14} className="shrink-0 text-critical" />
            )}
            {aviso.texto}
          </div>
        )}

        <LeadList
          leads={leads}
          cargando={cargando}
          añadidos={añadidos}
          añadiendo={añadiendo}
          onAñadir={añadirUno}
        />
      </Card>
    </div>
  )
}
