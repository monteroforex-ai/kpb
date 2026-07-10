import { BellRing, Plus, RotateCw, Search } from 'lucide-react'
import { ORDEN_TEMP, TEMPERATURAS } from '../../config/leads.js'

const selectCls =
  'h-10 rounded-xl border border-hairline bg-surface px-3 text-sm text-ink-2 hover:text-ink focus:text-ink'

/** Filtros del radar de leads + acciones (recargar, nuevo lead). */
export default function FiltersBar({
  query,
  zona,
  temperatura,
  soloPendientes,
  zonas,
  onChange,
  onRefresh,
  refrescando,
  onNuevo,
  pendientes,
}) {
  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
      <div className="relative min-w-[11rem] flex-1">
        <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted" />
        <input
          type="search"
          value={query}
          onChange={(e) => onChange({ query: e.target.value })}
          placeholder="Buscar por nombre, teléfono, dirección…"
          aria-label="Buscar leads"
          className="h-10 w-full rounded-xl border border-hairline bg-surface pl-9 pr-3 text-sm placeholder:text-ink-muted"
        />
      </div>

      <select value={zona} onChange={(e) => onChange({ zona: e.target.value })} aria-label="Filtrar por zona" className={selectCls}>
        <option value="">Todas las zonas</option>
        {zonas.map((z) => (
          <option key={z} value={z}>
            {z}
          </option>
        ))}
      </select>

      <select value={temperatura} onChange={(e) => onChange({ temperatura: e.target.value })} aria-label="Filtrar por temperatura" className={selectCls}>
        <option value="">Toda temperatura</option>
        {ORDEN_TEMP.map((t) => (
          <option key={t} value={t}>
            {TEMPERATURAS[t].label}
          </option>
        ))}
      </select>

      {/* Filtro de seguimientos pendientes (hoy + vencidos). El número avisa. */}
      <button
        onClick={() => onChange({ soloPendientes: !soloPendientes })}
        aria-pressed={soloPendientes}
        className={`inline-flex h-10 items-center justify-center gap-2 rounded-xl border px-3 text-sm transition-colors ${
          soloPendientes
            ? 'border-warning/50 bg-warning/10 text-ink'
            : 'border-hairline bg-surface text-ink-2 hover:text-ink'
        }`}
      >
        <BellRing size={15} className={pendientes > 0 ? 'text-warning' : 'text-ink-muted'} />
        Pendientes
        {pendientes > 0 && (
          <span className="tnum rounded-full bg-warning/20 px-1.5 text-xs font-semibold text-warning">
            {pendientes}
          </span>
        )}
      </button>

      <button onClick={onRefresh} disabled={refrescando} aria-label="Actualizar" className="inline-flex size-10 items-center justify-center rounded-xl border border-hairline bg-surface text-ink-2 hover:text-ink disabled:opacity-60">
        <RotateCw size={15} className={refrescando ? 'animate-spin' : ''} />
      </button>

      <button onClick={onNuevo} className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-brand px-4 text-sm font-medium text-on-brand transition-opacity hover:opacity-90">
        <Plus size={16} />
        Nuevo lead
      </button>
    </div>
  )
}
