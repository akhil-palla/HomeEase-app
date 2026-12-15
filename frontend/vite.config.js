import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: '::',
    // Any request to /api/... is forwarded to the backend on port 5001.
    // This avoids CORS issues and means the frontend never hard-codes the backend URL.
    proxy: {
      '/api': {
        target: process.env.HOMEEASE_API_TARGET || 'http://localhost:5001',
        changeOrigin: true,
      },
    },
  },
})
