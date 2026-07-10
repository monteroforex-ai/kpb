import { useCallback, useLayoutEffect, useRef, useState } from 'react'

/**
 * Menú anclado a un botón pero posicionado con `position: fixed` respecto a la
 * ventana. Así escapa de contenedores con `overflow` (que si no lo recortarían)
 * y se abre hacia arriba cuando no hay sitio por debajo (leads del final de la
 * lista). Devuelve la ref del disparador, el estado y el estilo ya calculado.
 */
export function useAnchoredMenu({ ancho = 176, alturaEstimada = 240, alinear = 'right' } = {}) {
  const triggerRef = useRef(null)
  const [abierto, setAbierto] = useState(false)
  const [estilo, setEstilo] = useState({})

  const recalcular = useCallback(() => {
    const el = triggerRef.current
    if (!el) return
    const r = el.getBoundingClientRect()
    const espacioAbajo = window.innerHeight - r.bottom
    const abrirArriba = espacioAbajo < alturaEstimada && r.top > espacioAbajo
    const left = alinear === 'right' ? r.right - ancho : r.left

    setEstilo({
      position: 'fixed',
      width: ancho,
      left: Math.max(8, Math.min(left, window.innerWidth - ancho - 8)),
      ...(abrirArriba
        ? { bottom: window.innerHeight - r.top + 6 }
        : { top: r.bottom + 6 }),
    })
  }, [ancho, alturaEstimada, alinear])

  useLayoutEffect(() => {
    if (!abierto) return
    recalcular()
    // Recoloca si se hace scroll (incluido el del contenedor) o cambia el tamaño.
    window.addEventListener('scroll', recalcular, true)
    window.addEventListener('resize', recalcular)
    return () => {
      window.removeEventListener('scroll', recalcular, true)
      window.removeEventListener('resize', recalcular)
    }
  }, [abierto, recalcular])

  return { triggerRef, abierto, setAbierto, estilo }
}
