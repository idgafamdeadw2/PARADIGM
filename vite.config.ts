import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '')
  return {
    // Cloudflare Workers serves at the domain root; GitHub Pages sets PARADIGM_BASE explicitly.
    base: env.PARADIGM_BASE || '/',
    plugins: [react()],
  }
})
