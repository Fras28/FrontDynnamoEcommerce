import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import path from 'path';
// Importamos el package.json para obtener la versión
import packageJson from './package.json';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      // Se registra en src/main.tsx (registerSW), que recarga la página al llegar una versión nueva
      injectRegister: false,
      workbox: {
        // El HTML no se precachea: siempre se pide a la red primero (ver runtimeCaching),
        // así cada visita carga la última versión publicada. JS/CSS/imágenes sí se guardan.
        globPatterns: ['**/*.{js,css,ico,png,svg}'],
        navigateFallback: null,
        runtimeCaching: [
          {
            urlPattern: ({ request }) => request.mode === 'navigate',
            handler: 'NetworkFirst',
            options: { cacheName: 'pages', networkTimeoutSeconds: 4 },
          },
        ],
        cleanupOutdatedCaches: true,
        // Activar la versión nueva sin esperar a que se cierren las pestañas abiertas
        // (con injectRegister: false el plugin no lo activa solo)
        skipWaiting: true,
        clientsClaim: true,
        // El panel admin (gráficos) no se precachea: evita bajar ~550 kB a cada visitante
        globIgnores: ['**/PieChart-*.js', '**/AdminDashboard-*.js', '**/Demodashboard-*.js'],
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
      },
      manifest: {
        name: 'Alquimystic Ecomm',
        short_name: 'Alquimystic',
        description: 'Ecommerce Alquimystic',
        background_color: '#26262D',
        display: 'standalone',
        scope: '/',
        start_url: '/',
        icons: [
          {
            src: '/tecnogen.png',
            sizes: '192x192',
            type: 'image/png',
          },
          {
            src: '/tecnogen.png',
            sizes: '512x512',
            type: 'image/png',
          },
          {
            src: '/tecnogen.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any maskable',
          },
        ],
      },
    }),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  // Inyección de variables para versionado
  define: {
    'import.meta.env.VITE_APP_VERSION': JSON.stringify(packageJson.version),
    'import.meta.env.VITE_BUILD_DATE': JSON.stringify(new Date().toISOString()),
  },
  // Mantener soporte para modelos 3D
  assetsInclude: ['**/*.glb', '**/*.gltf'],
  build: {
    rollupOptions: {
      output: {
        // Optimización de chunks para mejorar la carga inicial
        manualChunks: {
          vendor: ['react', 'react-dom', 'react-router-dom'],
        },
      },
    },
  },
});