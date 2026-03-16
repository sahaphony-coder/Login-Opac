import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import basicSsl from '@vitejs/plugin-basic-ssl'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), basicSsl()],
  server: {
    port: 44381,
    https: true,
    proxy: {
      '/sso-api': {
        target: 'https://psusso.psu.ac.th:8443/application/o',
        changeOrigin: true,
        secure: false, // Since it's a dev server
        rewrite: (path) => path.replace(/^\/sso-api/, '')
      },
      '/api': {
        target: 'http://127.0.0.1:5256',
        changeOrigin: true,
        secure: false,
      }
    }
  }
})
