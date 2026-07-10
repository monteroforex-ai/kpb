import { useMemo, useState } from 'react'
import { FileText, Loader2, RotateCcw } from 'lucide-react'
import { Card, CardHeader } from '../components/ui/Card.jsx'
import Field from '../components/inversor/Field.jsx'
import MetricCard from '../components/inversor/MetricCard.jsx'
import CostBreakdown from '../components/inversor/CostBreakdown.jsx'
import ReportePdf from '../components/inversor/ReportePdf.jsx'
import { computeInversion, GASTOS_FIJOS_PCT, GASTOS_LEGALES_PCT } from '../lib/finance.js'
import { formatEuro, formatPercent, formatYears } from '../lib/format.js'

const INICIAL = {
  precioCompra: 415000,
  reforma: 25000,
  alquilerMensual: 1650,
}

export default function FichaInversor() {
  const [inputs, setInputs] = useState(INICIAL)
  const [imprimiendo, setImprimiendo] = useState(false)

  const set = (key) => (value) => setInputs((prev) => ({ ...prev, [key]: value }))
  const deal = useMemo(() => computeInversion(inputs), [inputs])

  /** Abre el diálogo de impresión del navegador, donde "Guardar como PDF" es una opción. */
  const generarPdf = () => {
    setImprimiendo(true)
    // Deja pintar el estado de carga antes de bloquear el hilo con print().
    requestAnimationFrame(() => {
      setTimeout(() => {
        window.print()
        setImprimiendo(false)
      }, 150)
    })
  }

  return (
    <>
      <div className="no-imprimir space-y-6">
        {/* Resultados primero: en móvil es lo que el cliente debe ver al abrir. */}
        <section aria-label="Resultados de la inversión" className="space-y-3">
          <MetricCard
            destacada
            label="Inversión total necesaria"
            value={formatEuro(deal.inversionTotal)}
            nota={`Precio + reforma + ${GASTOS_LEGALES_PCT} % de gastos legales e impuestos (${formatEuro(deal.gastosLegales)}).`}
          />

          <div className="grid gap-3 sm:grid-cols-3">
            <MetricCard
              label="Rentabilidad bruta"
              value={formatPercent(deal.rentabilidadBruta)}
              acento="aqua"
              nota="Alquiler anual sobre el precio de adquisición."
            />
            <MetricCard
              label="Rentabilidad neta"
              value={formatPercent(deal.rentabilidadNeta)}
              acento="amber"
              nota={`Descontado un ${GASTOS_FIJOS_PCT} % de gastos fijos, sobre la inversión total.`}
            />
            <MetricCard
              label="PER inmobiliario"
              value={formatYears(deal.per)}
              acento="violet"
              nota="Años de alquiler neto para recuperar la inversión."
            />
          </div>
        </section>

        <div className="grid gap-6 lg:grid-cols-5">
          <Card className="lg:col-span-3">
            <CardHeader
              title="Parámetros de la operación"
              subtitle="Ajusta y los resultados se recalculan al instante"
              action={
                <button
                  onClick={() => setInputs(INICIAL)}
                  className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-medium text-brand hover:underline"
                >
                  <RotateCcw size={13} />
                  Reiniciar
                </button>
              }
            />
            <div className="space-y-7 p-5">
              <Field
                label="Precio de adquisición"
                value={inputs.precioCompra}
                onChange={set('precioCompra')}
                min={25000}
                max={2000000}
                step={5000}
                suffix="€"
              />
              <Field
                label="Reforma y adecuación"
                value={inputs.reforma}
                onChange={set('reforma')}
                min={0}
                max={300000}
                step={1000}
                suffix="€"
              />
              <Field
                label="Alquiler mensual estimado"
                value={inputs.alquilerMensual}
                onChange={set('alquilerMensual')}
                min={0}
                max={10000}
                step={25}
                suffix="€"
                hint={`Ingreso neto anual estimado: ${formatEuro(deal.ingresoNetoAnual)}`}
              />
            </div>
          </Card>

          <Card className="lg:col-span-2">
            <CardHeader title="Desglose de la inversión" subtitle={formatEuro(deal.inversionTotal)} />
            <div className="p-5">
              <CostBreakdown
                compra={inputs.precioCompra}
                reforma={inputs.reforma}
                gastos={deal.gastosLegales}
              />

              <button
                onClick={generarPdf}
                disabled={imprimiendo}
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-4 py-3 text-sm font-medium text-on-brand transition-opacity hover:opacity-90 disabled:opacity-60"
              >
                {imprimiendo ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <FileText size={16} />
                )}
                {imprimiendo ? 'Preparando…' : 'Generar reporte PDF'}
              </button>
              <p className="mt-2 text-center text-xs text-ink-muted">
                Se abre el diálogo de impresión. Elige «Guardar como PDF».
              </p>
            </div>
          </Card>
        </div>

        <p className="rounded-xl border border-hairline bg-surface p-4 text-xs leading-relaxed text-ink-muted">
          Estimación orientativa. No contempla financiación hipotecaria, periodos de desocupación,
          impagos, IRPF ni revalorización del inmueble. No es asesoramiento financiero.
        </p>
      </div>

      <ReportePdf inputs={inputs} deal={deal} />
    </>
  )
}
