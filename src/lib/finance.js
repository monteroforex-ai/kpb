/** Porcentajes fijos del modelo. Se exportan para poder mostrarlos en pantalla. */
export const GASTOS_LEGALES_PCT = 10 // ITP, notaría, registro y gestoría
export const GASTOS_FIJOS_PCT = 15 // comunidad, IBI, seguros, mantenimiento

/**
 * Modelo simplificado de compra para alquiler. Tres entradas, cuatro salidas.
 *
 * Ojo a los denominadores, que no son el mismo:
 *  - La rentabilidad BRUTA se mide sobre el precio de adquisición.
 *  - La rentabilidad NETA y el PER se miden sobre la inversión total, que es
 *    el dinero que el comprador pone de verdad encima de la mesa.
 */
export function computeInversion({ precioCompra, reforma, alquilerMensual }) {
  const gastosLegales = precioCompra * (GASTOS_LEGALES_PCT / 100)
  const inversionTotal = precioCompra + reforma + gastosLegales

  const ingresoBrutoAnual = alquilerMensual * 12
  const ingresoNetoAnual = ingresoBrutoAnual * (1 - GASTOS_FIJOS_PCT / 100)

  return {
    gastosLegales,
    inversionTotal,
    ingresoBrutoAnual,
    ingresoNetoAnual,
    gastosFijosAnuales: ingresoBrutoAnual - ingresoNetoAnual,
    rentabilidadBruta: safeDiv(ingresoBrutoAnual, precioCompra),
    rentabilidadNeta: safeDiv(ingresoNetoAnual, inversionTotal),
    per: safeDiv(inversionTotal, ingresoNetoAnual),
  }
}

/** Sin ingreso o sin precio no hay ratio: NaN, que la interfaz pinta como "—". */
const safeDiv = (a, b) => (b > 0 ? a / b : NaN)
