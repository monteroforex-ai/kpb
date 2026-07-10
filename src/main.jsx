import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// HashRouter (no BrowserRouter): las rutas funcionan sobre file:// y en
// hosting estático sin regla de reescritura.
import { HashRouter } from 'react-router-dom'
import App from './App.jsx'
import { AuthProvider } from './context/AuthContext.jsx'
import '@fontsource/great-vibes' // tipografía script del logotipo
import './index.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <HashRouter>
      <AuthProvider>
        <App />
      </AuthProvider>
    </HashRouter>
  </StrictMode>,
)
