// Source: README vite-plugin-singlefile (fetch 2026-12-21) + STACK.md
import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

export default defineConfig({
  base: './',                          // rutas relativas: obligatorio para file://
  plugins: [viteSingleFile()],         // inlinea TODO JS/CSS en dist/index.html
  // useRecommendedBuildConfig (default true) ya ajusta build config interna.
  // NO agregar manualStaticAssets raros: public/ NO se inlinea (caveat del README)
});
