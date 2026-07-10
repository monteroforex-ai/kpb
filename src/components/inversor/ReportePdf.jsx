import { GASTOS_FIJOS_PCT, GASTOS_LEGALES_PCT } from '../../lib/finance.js'
import { formatEuro, formatPercent, formatYears } from '../../lib/format.js'

/**
 * Documento que se imprime. Invisible en pantalla, única página al imprimir
 * (ver la regla @media print en index.css). Colores claros y fijos: el papel
 * es blanco, aquí no aplica el tema oscuro.
 */
export default function ReportePdf({ inputs, deal, referencia }) {
  const hoy = new Date().toLocaleDateString('es-ES', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })

  return (
    <div className="zona-imprimible hidden print:block" style={{ color: '#0b0b0b' }}>
      <header
        className="flex items-baseline justify-between border-b pb-4"
        style={{ borderColor: '#c3c2b7' }}
      >
        <div>
          <p className="text-xl font-bold tracking-tight">KPB</p>
          <p className="text-xs" style={{ color: '#52514e' }}>
            Rendimiento de zona
          </p>
        </div>
        <div className="text-right text-xs" style={{ color: '#52514e' }}>
          <p>Ficha de inversión</p>
          <p>{hoy}</p>
        </div>
      </header>

      {referencia && (
        <p className="mt-6 text-sm">
          <span style={{ color: '#52514e' }}>Inmueble: </span>
          <span className="font-medium">{referencia}</span>
        </p>
      )}

      <section className="mt-6">
        <h2 className="text-sm font-semibold uppercase tracking-wide" style={{ color: '#52514e' }}>
          Parámetros
        </h2>
        <table className="mt-2 w-full text-sm">
          <tbody>
            <Fila label="Precio de adquisición" valor={formatEuro(inputs.precioCompra)} />
            <Fila label="Reforma y adecuación" valor={formatEuro(inputs.reforma)} />
            <Fila
              label={`Gastos legales e impuestos (${GASTOS_LEGALES_PCT} %)`}
              valor={formatEuro(deal.gastosLegales)}
            />
            <Fila label="Alquiler mensual estimado" valor={formatEuro(inputs.alquilerMensual)} />
          </tbody>
        </table>
      </section>

      <section className="mt-6">
        <h2 className="text-sm font-semibold uppercase tracking-wide" style={{ color: '#52514e' }}>
          Resultados
        </h2>
        <table className="mt-2 w-full text-sm">
          <tbody>
            <Fila label="Inversión total necesaria" valor={formatEuro(deal.inversionTotal)} fuerte />
            <Fila
              label="Rentabilidad bruta anual (sobre precio de adquisición)"
              valor={formatPercent(deal.rentabilidadBruta)}
            />
            <Fila
              label={`Rentabilidad neta estimada (−${GASTOS_FIJOS_PCT} % de gastos, sobre inversión total)`}
              valor={formatPercent(deal.rentabilidadNeta)}
            />
            <Fila label="PER inmobiliario" valor={formatYears(deal.per)} />
            <Fila label="Ingreso neto anual" valor={formatEuro(deal.ingresoNetoAnual)} />
          </tbody>
        </table>
      </section>

      <footer className="mt-10 border-t pt-4 text-xs leading-relaxed" style={{ borderColor: '#c3c2b7', color: '#52514e' }}>
        <p>
          Documento informativo generado por KPB. Las cifras son una estimación basada en los
          parámetros introducidos y en dos supuestos fijos: un {GASTOS_LEGALES_PCT} % de gastos
          legales sobre el precio de adquisición y un {GASTOS_FIJOS_PCT} % de gastos fijos sobre el
          alquiler. No contempla financiación hipotecaria, periodos de desocupación, impagos, IRPF
          ni la revalorización del inmueble.
        </p>
        <p className="mt-2">No constituye asesoramiento financiero ni una oferta vinculante.</p>
      </footer>
    </div>
  )
}

function Fila({ label, valor, fuerte }) {
  return (
    <tr style={{ borderBottom: '1px solid #e1e0d9' }}>
      <td className="py-2 pr-4" style={{ color: fuerte ? '#0b0b0b' : '#52514e' }}>
        {label}
      </td>
      <td className={`py-2 text-right tnum ${fuerte ? 'text-base font-bold' : 'font-medium'}`}>
        {valor}
      </td>
    </tr>
  )
}
