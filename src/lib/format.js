const eur = new Intl.NumberFormat('es-ES', {
  style: 'currency',
  currency: 'EUR',
  maximumFractionDigits: 0,
})

const eurPrecise = new Intl.NumberFormat('es-ES', {
  style: 'currency',
  currency: 'EUR',
  maximumFractionDigits: 2,
})

const decimal = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 0 })

export const formatEuro = (value) => (isFinite(value) ? eur.format(value) : '—')
export const formatEuroPrecise = (value) => (isFinite(value) ? eurPrecise.format(value) : '—')
export const formatNumber = (value) => (isFinite(value) ? decimal.format(value) : '—')

export const formatPercent = (ratio, digits = 1) =>
  isFinite(ratio) ? `${(ratio * 100).toFixed(digits).replace('.', ',')} %` : '—'

export const formatYears = (years) =>
  isFinite(years) && years > 0 ? `${years.toFixed(1).replace('.', ',')} años` : '—'

/** 677101010 -> "677 10 10 10". Deja intacto lo que no sean 9 dígitos. */
export const formatTelefono = (tel) => {
  if (!tel) return null
  const d = String(tel).replace(/\D/g, '')
  return d.length === 9 ? `${d.slice(0, 3)} ${d.slice(3, 5)} ${d.slice(5, 7)} ${d.slice(7)}` : tel
}
