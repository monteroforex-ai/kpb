import { createContext, useContext, useEffect, useState } from 'react'
import { cerrarSesion, iniciarSesion, registrarse, yo } from '../lib/api.js'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null)
  const [cargando, setCargando] = useState(true)

  // Al arrancar, pregunta si ya hay sesión (cookie válida).
  useEffect(() => {
    yo()
      .then((r) => setUsuario(r.usuario))
      .catch(() => setUsuario(null))
      .finally(() => setCargando(false))
  }, [])

  const login = async (datos) => {
    const { usuario } = await iniciarSesion(datos)
    setUsuario(usuario)
  }

  const registrar = async (datos) => {
    const { usuario } = await registrarse(datos)
    setUsuario(usuario)
  }

  const logout = async () => {
    await cerrarSesion().catch(() => {})
    setUsuario(null)
  }

  return (
    <AuthContext.Provider value={{ usuario, cargando, login, registrar, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
