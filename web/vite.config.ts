import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks: { motion: ['gsap', 'lenis'], react: ['react', 'react-dom'] },
      },
    },
  },
})
