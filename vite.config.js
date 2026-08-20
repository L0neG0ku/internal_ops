import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')

  return {
    plugins: [react()],
    server: {
      port: 5173,
      proxy: {
        // The app calls /api/v1/... and Vite forwards it to FastAPI. Going
        // through the proxy keeps everything same-origin in development, so
        // there is no CORS preflight to configure and no second origin to
        // remember. Point VITE_API_BASE_URL at the real host in production.
        '/api': {
          target: env.VITE_API_PROXY_TARGET || 'http://127.0.0.1:8000',
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api/, ''),
        },
      },
    },
  }
})
