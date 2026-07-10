import { useState } from 'react'
import { Loader2 } from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'
import Brand from '../components/Brand.jsx'

/**
 * Login y registro en una sola pantalla, con un conmutador. Al entrar bien, el
 * AuthContext se actualiza y App muestra la app (no hace falta redirigir a mano).
 */
export default function Login() {
  const { login, registrar } = useAuth()
  const [modo, setModo] = useState('login') // login | registro
  const [datos, setDatos] = useState({ email: '', password: '', nombre: '', codigo: '' })
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(false)
  const esRegistro = modo === 'registro'

  const set = (campo) => (e) => setDatos((d) => ({ ...d, [campo]: e.target.value }))

  const enviar = async (e) => {
    e.preventDefault()
    setError('')
    setCargando(true)
    try {
      if (esRegistro) await registrar(datos)
      else await login({ email: datos.email, password: datos.password })
    } catch (err) {
      setError(err.message)
    } finally {
      setCargando(false)
    }
  }

  const cambiarModo = () => {
    setModo(esRegistro ? 'login' : 'registro')
    setError('')
  }

  return (
    <div className="flex min-h-dvh items-center justify-center bg-plane px-4">
      <div className="w-full max-w-sm">
        <div className="mb-8">
          <Brand grande />
        </div>

        <div className="rounded-2xl border border-hairline bg-surface p-6">
          <h1 className="text-lg font-semibold">
            {esRegistro ? 'Crear cuenta' : 'Iniciar sesión'}
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            {esRegistro ? 'Tus leads serán solo tuyos.' : 'Accede a tus leads y seguimientos.'}
          </p>

          <form onSubmit={enviar} className="mt-5 space-y-3">
            {esRegistro && (
              <Campo label="Nombre (opcional)">
                <input value={datos.nombre} onChange={set('nombre')} className={inputCls} placeholder="Marvin" autoComplete="name" />
              </Campo>
            )}

            <Campo label="Email">
              <input type="email" required value={datos.email} onChange={set('email')} className={inputCls} placeholder="tu@email.com" autoComplete="email" />
            </Campo>

            <Campo label="Contraseña">
              <input
                type="password"
                required
                value={datos.password}
                onChange={set('password')}
                className={inputCls}
                placeholder={esRegistro ? 'Mínimo 8 caracteres' : '••••••••'}
                autoComplete={esRegistro ? 'new-password' : 'current-password'}
              />
            </Campo>

            {esRegistro && (
              <Campo label="Código de registro (si te lo han pedido)">
                <input value={datos.codigo} onChange={set('codigo')} className={inputCls} placeholder="Déjalo vacío si no tienes" />
              </Campo>
            )}

            {error && (
              <p className="rounded-lg border border-critical/40 bg-critical/10 px-3 py-2 text-xs text-ink-2">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={cargando}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-sm font-medium text-on-brand transition-opacity hover:opacity-90 disabled:opacity-60"
            >
              {cargando && <Loader2 size={16} className="animate-spin" />}
              {esRegistro ? 'Crear cuenta' : 'Entrar'}
            </button>
          </form>

          <button onClick={cambiarModo} className="mt-4 w-full text-center text-xs text-ink-muted hover:text-ink-2">
            {esRegistro ? '¿Ya tienes cuenta? Inicia sesión' : '¿No tienes cuenta? Crea una'}
          </button>
        </div>
      </div>
    </div>
  )
}

const inputCls =
  'h-10 w-full rounded-lg border border-hairline bg-raised px-3 text-sm placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-brand'

function Campo({ label, children }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs text-ink-2">{label}</span>
      {children}
    </label>
  )
}
