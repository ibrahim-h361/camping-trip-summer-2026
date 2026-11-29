import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// GitHub Pages serves the site from /camping-trip-summer-2026/
export default defineConfig({
  base: '/camping-trip-summer-2026/',
  plugins: [react()],
  server: { fs: { allow: ['..'] } },
  build: { chunkSizeWarningLimit: 900 },
})
