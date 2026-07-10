import { useState } from 'react'
import { useLocation } from 'react-router-dom'
import { LogOut, Menu } from 'lucide-react'
import { NAV_ITEMS } from './navigation.js'
import { useAuth } from '../../context/AuthContext.jsx'

/** Iniciales para el avatar: del nombre si lo hay, si no del email. */
function iniciales(usuario) {
  const base = usuario?.nombre?.trim() || usuario?.email || '?'
  const partes = base.split(/[\s@.]+/).filter(Boolean)
  return (partes[0]?.[0] ?? '?').concat(partes[1]?.[0] ?? '').toUpperCase()
}

function MenuUsuario() {
  const { usuario, logout } = useAuth()
  const [abierto, setAbierto] = useState(false)

  return (
    <div className="relative">
      <button
        onClick={() => setAbierto((v) => !v)}
        aria-label="Cuenta"
        className="grid size-9 place-items-center rounded-full bg-raised text-xs font-semibold text-ink-2 ring-1 ring-hairline hover:text-ink"
      >
        {iniciales(usuario)}
      </button>

      {abierto && (
        <>
          <div className="fixed inset-0 z-30" onClick={() => setAbierto(false)} />
          <div className="absolute right-0 z-40 mt-2 w-56 overflow-hidden rounded-xl border border-hairline bg-surface shadow-xl">
            <div className="border-b border-hairline px-4 py-3">
              {usuario?.nombre && <p className="truncate text-sm font-medium">{usuario.nombre}</p>}
              <p className="truncate text-xs text-ink-muted">{usuario?.email}</p>
            </div>
            <button
              onClick={logout}
              className="flex w-full items-center gap-2 px-4 py-2.5 text-left text-sm text-ink-2 hover:bg-raised hover:text-ink"
            >
              <LogOut size={15} />
              Cerrar sesión
            </button>
          </div>
        </>
      )}
    </div>
  )
}

export default function Topbar({ onOpenMenu }) {
  const { pathname } = useLocation()
  const current = NAV_ITEMS.find((item) => pathname.startsWith(item.to))

  return (
    <header className="sticky top-0 z-20 border-b border-hairline bg-plane/80 backdrop-blur-md">
      <div className="flex h-16 items-center gap-3 px-4 sm:px-6 lg:px-8">
        <button
          onClick={onOpenMenu}
          aria-label="Abrir navegación"
          className="grid size-9 shrink-0 place-items-center rounded-lg text-ink-2 hover:bg-raised hover:text-ink lg:hidden"
        >
          <Menu size={20} />
        </button>

        <div className="min-w-0">
          <h1 className="truncate text-base font-semibold sm:text-lg">{current?.label ?? 'KPB'}</h1>
          <p className="truncate text-xs text-ink-muted">{current?.description}</p>
        </div>

        <div className="ml-auto flex items-center gap-3">
          <span className="hidden items-center gap-2 rounded-full border border-hairline bg-surface px-3 py-1.5 text-xs text-ink-2 sm:flex">
            <span className="size-1.5 rounded-full bg-good" />
            Sincronizado
          </span>
          <MenuUsuario />
        </div>
      </div>
    </header>
  )
}
