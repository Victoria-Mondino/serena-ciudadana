import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import { fileURLToPath, URL } from 'node:url'

/**
 * Política de seguridad de contenido. Es la misma que está en public/_headers, public/.htaccess y vercel.json:
 * si sumás un servicio externo (por ejemplo, otra cámara o un mapa), agregalo en los cuatro lugares.
 * Las imágenes que guarda el service worker se piden como conexiones: su dominio va también en connect-src.
 */
const CSP = [
  "default-src 'self'",
  "script-src 'self' https://www.youtube.com https://s.ytimg.com",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://images.unsplash.com https://i.ytimg.com",
  "font-src 'self'",
  "connect-src 'self' https://api.open-meteo.com https://images.unsplash.com",
  'frame-src https://www.youtube.com https://www.youtube-nocookie.com https://www.openstreetmap.org',
  "worker-src 'self'",
  "manifest-src 'self'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "object-src 'none'",
].join('; ')

export default defineConfig({
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  server: { port: 5180 },
  // `npm run preview` sirve la versión de producción con la misma política de seguridad que el hosting
  preview: { port: 4180, headers: { 'Content-Security-Policy': CSP } },
  build: {
    rollupOptions: {
      output: {
        // Librerías en archivos aparte: cambian poco y el navegador las reutiliza entre versiones
        manualChunks: {
          react: ['react', 'react-dom', 'react-router-dom'],
          animaciones: ['framer-motion'],
          iconos: ['lucide-react'],
        },
      },
    },
  },
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'apple-touch-icon.png'],

      manifest: {
        name: 'Serena Ciudadana — Municipalidad de Villa Serena',
        short_name: 'Serena Ciudadana',
        description: 'Turnos, deudas, reclamos, noticias y servicios de la Municipalidad de Villa Serena.',
        lang: 'es-AR',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#0E1B40',
        theme_color: '#172C66',
        categories: ['government', 'utilities'],
        // Accesos directos al mantener apretado el ícono de la app instalada
        shortcuts: [
          { name: 'Sacar turno', short_name: 'Turno', url: '/turnos', icons: [{ src: 'icon-192.png', sizes: '192x192', type: 'image/png' }] },
          { name: 'Mis deudas', short_name: 'Deudas', url: '/deudas', icons: [{ src: 'icon-192.png', sizes: '192x192', type: 'image/png' }] },
          { name: 'Hacer un reclamo', short_name: 'Reclamo', url: '/reclamos/nuevo', icons: [{ src: 'icon-192.png', sizes: '192x192', type: 'image/png' }] },
        ],
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-512-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
        navigateFallback: '/index.html',
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/api\.open-meteo\.com\/.*/i,
            handler: 'NetworkFirst',
            options: { cacheName: 'clima', expiration: { maxEntries: 5, maxAgeSeconds: 60 * 60 * 6 } },
          },
          {
            urlPattern: /^https:\/\/images\.unsplash\.com\/.*/i,
            handler: 'StaleWhileRevalidate',
            options: { cacheName: 'imagenes', expiration: { maxEntries: 80, maxAgeSeconds: 60 * 60 * 24 * 30 } },
          },
        ],
      },
    }),
  ],
})
