import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  // Rutas relativas: dist/index.html se abre a doble clic sobre file://
  base: './',
  plugins: [react(), tailwindcss()],
  // En desarrollo, /api va al servidor Express; así el frontend no necesita saber el puerto.
  server: {
    proxy: {
      '/api': { target: 'http://localhost:3001', changeOrigin: true },
    },
  },
})
