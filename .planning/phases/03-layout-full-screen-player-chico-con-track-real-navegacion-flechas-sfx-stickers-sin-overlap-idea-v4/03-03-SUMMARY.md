---
phase: 03-layout-full-screen-player-chico-con-track-real-navegacion-flechas-sfx-stickers-sin-overlap-idea-v4
plan: 03
status: complete
started: 2026-12-23
completed: 2026-12-23
duration: ~5 min
commits: [b3bf71f]
key-files:
  created: [src/player/sfx.js]
  modified: [index.html, src/views/slider.js, src/styles/shell.css, src/main.js, scripts/validate.mjs]
requirements: [V4-NAV]
---

# Plan 03-03 — Navegación V4: flechas punk laterales + continuar → + SFX (sin prev/next)

## What Was Built

**V4-NAV completo:** `#nav-prev`/`#nav-next` QUITADOS del HTML (requisito literal — 0 ocurrencias). Nuevos: `#nav-arrows` (contenedor fixed left/right con `#nav-arrow-left`/`#nav-arrow-right`, FUERA de #view-container → el swipe del carrusel ni las ve, pointer-events solo en los botones), botón `continuar →` (`.view-continue`, aria-label "Continuar al siguiente slider") al FINAL del texto de las vistas 1..5 (la 6 TABLEROS es el final — sin botón fake) y `#nav-sfx` (toggle de sonido en #view-nav).

**SFX WebAudio (est02: 0 archivos):** `src/player/sfx.js` — contexto creado LAZY en el PRIMER disparo (`new AC()`, jamás top-level — Pitfall autoplay), resume si suspended, oscilador square con blip doble (notasSfx de sfxCore: next asciende, prev desciende) + decay exponencial (gananciaEn). Toggle persistido `punk:v1:sfx` con coerce esSfxOn. try/catch doble: el SFX jamás rompe la navegación.

**Trigger único:** `dispararSfx(dir)` dentro de show() solo cuando `current !== prev` (el boot show(1) no suena) — flechas, continuar, dots, teclado y swipe reciben el SFX gratis por pasar por show(). sliderCore.js byte-a-byte intacto.

**Contrato vigente evolucionado (patrón swap v3):** `views:slider` exigía nav-prev/nav-next — ahora exige nav-arrows + 0 prev/next (el requisito v4 los QUITA). Los aria-label de continuar NO empiezan con "Ir al slide" para no colisionar con el conteo de dots de nav02:dots (que quedó intacto: 6 dots exactos).

## Verification

- Suite: **69 ok · 2 pendientes · 0 fallas** (v4nav:arrows + v4sfx:wire GREEN; pendientes = v4full:viewport + v4stick:margins del plan 03-04)
- views:slider + nav02:dots + nav03:keyboard + nav04:swipe + nav05:transition + aria:carousel + reveal:spotify-view SIGUEN OK
- est02:textures verde (0 archivos de imagen/audio — sfx.js es JS puro)

## Self-Check: PASSED

- key-files.created existen: src/player/sfx.js ✅
- Commit b3bf71f presente ✅

## Deviations from Plan

**[Rule 1 - Bug] Check v4sfx:wire con asserts frágiles** — Found during: Task 3 | Issue: (a) exigía `load('sfx'` literal pero el código usa `KEY='sfx'` con load(KEY); (b) restaba count('AudioContext') - count('window.AudioContext') y 'webkitAudioContext' contiene la subcadena | Fix: asserts al intent (clave 'sfx' + load/save + esSfxOn; se eliminó la resta frágil — `new AudioContext(`===0 y `new AC()` ya cubren el LAZY) | Files: scripts/validate.mjs | Verification: v4sfx:wire GREEN | Commit: b3bf71f

**[Rule 3 - Blocking] views:slider era obsoleto con V4-NAV** — Found during: verificación de wave | Issue: el check v2 exigía id="nav-prev"/"nav-next" que el requisito v4 QUITA | Fix: check evolucionado (exige nav-arrows + 0 prev/next + wiring de flechas — "el check nuevo exige MAS", patrón swap v3) en la MISMA tarea que el HTML | Files: scripts/validate.mjs, index.html | Verification: 69·2·0 | Commit: b3bf71f

**[Rule 3 - Blocking] nav02:dots contaba 11 labels** — Found during: verificación de wave | Issue: aria-label "Ir al slider siguiente" de los 5 continuar matcheaba el prefijo "Ir al slide" del conteo de dots (6+5=11≠6) | Fix: aria-label de continuar → "Continuar al siguiente slider" (el check nav02:dots queda INTACTO) | Files: index.html | Verification: nav02:dots GREEN con 6 dots | Commit: b3bf71f

**[Rule 3 - Blocking] Commit atómico T1+T2+T3** — ídem 03-02: v4nav:arrows gatea sobre sfx.js (T1) pero asserta HTML/slider.js (T2/T3) → un solo commit (69·2·0). Los números intermedios del plan (68·3) eran inalcanzables.

**Total deviations:** 4 auto-fixed (2×Rule 1, 2×Rule 3). **Impact:** ninguno — suite jamás roja en ningún COMMIT.

## Authentication Gates

None.

## Next Phase Readiness

03-04 (v4.css) cierra los últimos 2 checks; slider.js ya togglea view-embedded (T1 de 03-04 lo agrega).
