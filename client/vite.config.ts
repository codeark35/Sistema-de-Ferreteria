import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  
  // Optimizaciones de performance
  build: {
    // Configuración de chunk splitting para mejor caching
    rollupOptions: {
      output: {
        manualChunks: {
          // Vendor chunks separados para mejor caching
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
          'bootstrap-vendor': ['react-bootstrap', 'bootstrap'],
          'icons-vendor': ['lucide-react'],
          'utils-vendor': ['axios', 'date-fns'],
          'animation-vendor': ['framer-motion'],
          'pwa-vendor': [] // PWA utilities en chunk separado
        }
      }
    },
    
    // Optimizar tamaño del bundle
    minify: 'terser',
    
    // Configurar límites de tamaño de chunk
    chunkSizeWarningLimit: 1000
  },
  
  // Configuraciones de desarrollo
  server: {
    port: 5173,
    open: true,
    cors: true,
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:3080',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, '')
      }
    }
  },
  
  // Optimizaciones de desarrollo
  optimizeDeps: {
    include: [
      'react', 
      'react-dom', 
      'react-router-dom',
      'react-bootstrap',
      'bootstrap',
      'lucide-react',
      'axios',
      'framer-motion'
    ]
  }
})
