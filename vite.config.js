// Source: README vite-plugin-singlefile + docs vite-pwa (v2.0.0) + experimento real 2026-12-22 (01-RESEARCH.md Pattern 1)
import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  base: './',                          // INVARIANTE file:// — JAMÁS cambiar
  plugins: [
    viteSingleFile(),                  // inlinea TODO JS/CSS en dist/index.html — INVARIANTE file://
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: null,            // registro 100% manual vía src/player/swRegister.js (guard file://)
      manifest: {
        name: 'REGALO PUNK',
        short_name: 'REGALO',
        description: 'regalo punk: sliders, musica y tableros',
        theme_color: '#0d0d0d',        // var(--punk-black)
        background_color: '#0d0d0d',
        display: 'standalone',
        start_url: './index.html',
        scope: './',
        icons: [
          { src: 'pwa-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'pwa-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // SIN js/css: singlefile ya los inlinó y los borra de dist/ — los únicos sueltos permitidos: sw.js + workbox-*.js
        // v6: + jpg (7 fondos public/img/bg) + webp (sticker dallon) — offline completo de public/img;
        // includeAssets PROHIBIDO (Pitfall 7 v2: duplica entradas del precache)
        globPatterns: ['**/*.{html,webmanifest,png,md,jpg,webp}'],
        navigateFallback: 'index.html',
      },
      devOptions: { enabled: false },  // SW apagado en `vite dev` (cero ruido en desarrollo)
    }),
  ],
});
