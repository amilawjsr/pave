import { defineConfig } from 'vite'
export default defineConfig({
  base: '/pave/',
  build: { target: 'es2022', chunkSizeWarningLimit: 900 },
})
