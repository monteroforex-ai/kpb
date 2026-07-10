import { Navigate, Route, Routes } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import AppLayout from './components/layout/AppLayout.jsx'
import RadarZona from './pages/RadarZona.jsx'
import PriorizadorIA from './pages/PriorizadorIA.jsx'
import FichaInversor from './pages/FichaInversor.jsx'
import Login from './pages/Login.jsx'
import { useAuth } from './context/AuthContext.jsx'

export default function App() {
  const { usuario, cargando } = useAuth()

  // Mientras comprobamos si hay sesión, no parpadeamos entre login y app.
  if (cargando) {
    return (
      <div className="grid min-h-dvh place-items-center bg-plane">
        <Loader2 className="animate-spin text-ink-muted" />
      </div>
    )
  }

  if (!usuario) return <Login />

  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<Navigate to="/radar" replace />} />
        <Route path="radar" element={<RadarZona />} />
        <Route path="priorizador" element={<PriorizadorIA />} />
        <Route path="inversor" element={<FichaInversor />} />
        <Route path="*" element={<Navigate to="/radar" replace />} />
      </Route>
    </Routes>
  )
}
