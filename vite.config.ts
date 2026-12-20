import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// GitHub Pages serves the site from /staple-ai-feature/, so production builds use that base path.
export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/staple-ai-feature/' : '/',
  plugins: [react(), tailwindcss()],
  server: { port: 5173 },
}))
