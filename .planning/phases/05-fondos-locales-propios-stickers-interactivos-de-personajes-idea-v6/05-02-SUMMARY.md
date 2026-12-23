---
phase: 05-fondos-locales-propios-stickers-interactivos-de-personajes-idea-v6
plan: 02
status: complete
date: 2026-12-23
---

# Plan 05-02: V6-BG-LOCAL — fondos locales + precache PWA — SUMMARY

**Duración:** ~6 min · **Tasks:** 2/2 · **Commits:** eaab443 (swap atómico) + 39f2d17 (precache + dist fresco)

## What was built

V6-BG-LOCAL completo: el regalo ahora pinta sus fondos desde ARCHIVOS PROPIOS — offline REAL bajo file://.

1. **src/styles/v5.css** (swap atómico) — las 5 reglas .bg-vN cambiaron SOLO el valor url(): remotos Spotify CDN → locales `img/bg/*.jpg` con el mapeo LOCKED de idea v6 (vista1=dookie, vista2=persona5, vista3=ok-computer, vista4=the-bends, vista6=in-rainbows — cambia vs Black Parade v5; mcr.jpg y american-idiot.jpg quedan como alternates sin wire). Capa/crossfade/overlay/grain/reduced-motion/♪ INTACTOS. Comentario de cabecera documenta el mecanismo (rutas relativas + warning esperado de Vite).
2. **scripts/validate.mjs** — `v5bg:urls` cuerpo NUEVO en la MISMA tarea atómica (needsFiles +v5.css): 5 rutas locales presentes + `count('image-cdn-') === 0` (reemplazo REAL, no override) + hi-res PROHIBIDA vigente + `existsSync` de los 5 assets en public/ (la suite verifica los assets EN DISCO).
3. **vite.config.js** — `globPatterns: ['**/*.{html,webmanifest,png,md,jpg,webp}']` (+jpg +webp): el precache del SW cubre public/img COMPLETO. includeAssets sigue AUSENTE (Pitfall 7 v2).
4. **scripts/validate.mjs** — `pwa:manifest-config` (string nuevo, atómico con vite.config.js) + `pwa:dist-artifacts` EXTENDIDO (sw.js manifiesta img/ + dist/img/bg/dookie.jpg + dist/img/stickers/billie.png + chico-gafas.png existen).
5. **dist/ fresco commiteado** — build 949ms con los 5 warnings ESPERADOS (`img/bg/*.jpg … didn't resolve at build time, it will remain unchanged to be resolved at runtime` — 05-RESEARCH Pitfall 1, comportamiento correcto); dist/img/ con los 7 fondos + 5 stickers (bytes EXACTOS de public/); dist/sw.js precache manifest con las 12 entradas img/ (7 jpg + 4 png stickers + dallon.webp).

## Key files

- **Modified:** src/styles/v5.css (5 url values + comentario), scripts/validate.mjs (3 cuerpos), vite.config.js (1 línea)
- **Created:** dist/img/** (copia literal de public/img al build — commiteada)

## Verification

- Frontera Task 1 (swap atómico): `VALIDACIÓN: 82 ok · 2 pendientes · 0 fallas` (node directo)
- Frontera Task 2 (build fresco): `npm run validate` → `VALIDACIÓN: 82 ok · 2 pendientes · 0 fallas` — v5bg:urls/pwa:manifest-config/pwa:dist-artifacts/build:dist/delivery:readme-dist TODOS OK
- est02:textures OK (0 imagen/audio en src/ — los assets viven en public/, invariant vigente)
- v5bg:layer/crossfade/offline + v5note:pin OK (la capa v5 quedó estructuralmente intacta)

## Notes for the next plan

- El warning de Vite por fondo local es ESPERADO — jamás "arreglarlo" con rutas absolutas (rompería file://).
- 05-03/05-04 añaden los stickers: los <img src="img/stickers/…"> seguirán el MISMO mecanismo verificado.
- La vista 6 ahora pinta In Rainbows (decisión v6) — el LEEME del cierre lo documenta.
