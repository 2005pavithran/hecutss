import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    watch: {
      usePolling: true,
    },
    proxy: {
      '/api': 'http://127.0.0.1:5000',
      '/register.php': 'http://127.0.0.1:5000',
      '/login.php': 'http://127.0.0.1:5000',
      '/update_vendor.php': 'http://127.0.0.1:5000'
    }
  },
})
