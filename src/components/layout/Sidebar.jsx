import { NavLink } from 'react-router-dom'
import { X } from 'lucide-react'
import { NAV_ITEMS } from './navigation.js'
import Brand from '../Brand.jsx'

function NavItems({ onNavigate }) {
  return (
    <nav className="flex flex-col gap-1">
      {NAV_ITEMS.map(({ to, label, description, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          onClick={onNavigate}
          className={({ isActive }) =>
            [
              'group flex items-start gap-3 rounded-xl px-3 py-2.5 transition-colors',
              isActive
                ? 'bg-raised text-ink ring-1 ring-hairline'
                : 'text-ink-2 hover:bg-raised/60 hover:text-ink',
            ].join(' ')
          }
        >
          {({ isActive }) => (
            <>
              <Icon
                size={18}
                className={`mt-0.5 shrink-0 ${isActive ? 'text-brand' : 'text-ink-muted group-hover:text-ink-2'}`}
              />
              <span className="min-w-0">
                <span className="block truncate text-sm font-medium">{label}</span>
                <span className="block truncate text-xs text-ink-muted">{description}</span>
              </span>
            </>
          )}
        </NavLink>
      ))}
    </nav>
  )
}

function SidebarBody({ onNavigate }) {
  return (
    <div className="flex h-full flex-col gap-8 p-4">
      <Brand />
      <NavItems onNavigate={onNavigate} />
      <div className="mt-auto rounded-xl border border-hairline bg-raised/50 p-3">
        <p className="text-xs font-medium text-ink-2">Tu cuaderno de zona</p>
        <p className="mt-1 text-xs leading-relaxed text-ink-muted">
          Registra aquí los leads que generas haciendo zona y deja que la app te recuerde a
          quién toca llamar.
        </p>
      </div>
    </div>
  )
}

export default function Sidebar({ open, onClose }) {
  return (
    <>
      {/* Escritorio: columna fija */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-hairline bg-surface lg:block">
        <SidebarBody />
      </aside>

      {/* Móvil: drawer */}
      <div
        className={`fixed inset-0 z-40 lg:hidden ${open ? '' : 'pointer-events-none'}`}
        aria-hidden={!open}
      >
        <div
          onClick={onClose}
          className={`absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity duration-200 ${
            open ? 'opacity-100' : 'opacity-0'
          }`}
        />
        <aside
          role="dialog"
          aria-modal="true"
          aria-label="Navegación"
          className={`absolute inset-y-0 left-0 w-72 border-r border-hairline bg-surface transition-transform duration-200 ${
            open ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <button
            onClick={onClose}
            aria-label="Cerrar navegación"
            className="absolute right-3 top-4 grid size-9 place-items-center rounded-lg text-ink-muted hover:bg-raised hover:text-ink"
          >
            <X size={18} />
          </button>
          <SidebarBody onNavigate={onClose} />
        </aside>
      </div>
    </>
  )
}
