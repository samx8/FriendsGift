---
phase: 04-player-proporcionado-nota-musical-fija-backgrounds-de-banda-por-slider-idea-v5
plan: 04
status: complete
date: 2026-12-23
---

# Plan 04-04: V5-BG — Background crossfade por slider — SUMMARY

**Duración:** ~5 min · **Tasks:** 2/2 · **Commit:** (04-04)

## What was built

Capa de fondo fija que cambia entre sliders con crossfade usando carátulas de banda (V5-BG).

1. **Verificación EN VIVO del executor (curl, pre-hardcode — regla del usuario):**
   - dookie → `200 image/jpeg` · persona5-fa → `200 image/jpeg` · okcomputer → `200 image/jpeg` · thebends → `200 image/jpeg` · blackparade → `200 image/jpeg`
   - hi-res (ab67616d00008274) → `404` — prohibición re-confirmada
2. **index.html** — capa `.banda-bg` (aria-hidden) como PRIMER hijo de body con 5 paneles estáticos bg-v1/v2/v3/v4/v6 (SIN bg-v5: tableros neutros).
3. **src/styles/v5.css** — sección V5-BG: `.banda-bg` fixed inset:0 z-index:-1 pointer-events none; paneles grid-area 1/1 con crossfade opacity/scale (.6s, solo compositadas); overlay oscuro rgba(13,13,13,.72) por panel; grain feTurbulence sobre la capa; las 5 URLs EXACTAS; @media reduced-motion.
4. **src/views/bg.js** (nuevo) — `aplicarVistaBg(n)` class-only: toggle .is-on vía claseBgDeVista, guard de capa ausente, 0 DOM generado (mus05).
5. **src/views/slider.js** — import + 1 llamada `aplicarVistaBg(current)` en show() tras el contador (disparo único, patrón dispararSfx; show(1) del boot enciende Dookie).

## Verification

- **Frontera: `VALIDACIÓN: 81 ok · 0 pendientes · 0 fallas`** — el contrato Nyquist v5 COMPLETO en verde (los 5 checks gated pasaron al primer corrida tras el fix del gate de v5bg:urls)
- claseBgDeVista(5) → null (canvas neutro, evidencia en vivo)
- est02 intacto: 0 archivos imagen/audio en src/ (covers = URLs remotas en CSS)
- Corrección menor en ejecución: el comentario de v5.css mencionaba el hash hi-res → count≠0 en v5bg:urls (check contrato estricto) — el comentario se limpió, el check quedó verbatim

## Notes for the next plan

- 04-05 (cierre): limpiar la regla muerta descendente del toggle en player.css + sweep + doble corrida ×2 + LEEME + UAT.
- El overlay + grain están SIEMPRE activos sobre los paneles (offline la página queda levemente más oscura — comportamiento decidido, no roto).
