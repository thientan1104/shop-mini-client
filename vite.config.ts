import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const proxy = {
  '/api': process.env.IMEOSHOP_API_TARGET || 'http://127.0.0.1:4000',
}

export default defineConfig({
  plugins: [react()],
  build: { rolldownOptions: { input: ['index.html','toy.html'] } },
  server: { proxy },
  preview: { proxy },
})
