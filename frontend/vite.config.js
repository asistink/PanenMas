import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Konfigurasi Kerangka Eksekutor Mesin React
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,      // Port abadi frontend
    host: true,      // Agar bisa dirender dan ditekan via jaringan internal (Testing PWA di HP lewat IP Local Network)
    // Proxy panggilan /api ke backend lokal, sehingga tanpa CORS
    // (cocok dengan baseURL relatif `/api/v1` pada AgriClient)
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true
      }
    }
  }
})
