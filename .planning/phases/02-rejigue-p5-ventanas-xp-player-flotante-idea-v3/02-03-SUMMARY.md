---
phase: 02-rejigue-p5-ventanas-xp-player-flotante-idea-v3
plan: 03
status: complete
started: 2026-12-22
completed: 2026-12-22
duration: ~6 min
commits: [b9e7934]
key-files:
  created: [src/player/drag.js]
  modified: [src/main.js, index.html, src/styles/player.css]
requirements: [V3-DRAG]
---

# Plan 02-03 — Player flotante arrastrable

## What Was Built

**V3-DRAG**: `src/player/drag.js` (patrón collapse.js — top-level puro importable desde Node) con `coercePos`/`clampPos` unit-testables y `initPlayerDrag`: pointer events sobre el handle, `setPointerCapture`/`releasePointerCapture`, umbral click-vs-drag de 4px, `pointercancel` aborta sin guardar, posición persistida en `punk:v1:playerPos` vía la facade storage.js, clamp en boot (antes de quitar el gate — sin FOUC), durante el drag y en `resize`. El HOST `.player-layer` se mueve con `transform: translate3d(var(--punk-x), var(--punk-y), 0)` — las transiciones de collapse siguen viviendo en `.player-panel` (no pisan al HOST). El player ahora es la ventana XP con title-bar handle "♪ LA BANDA SONORA — ARRASTRÁME" y el slot del iframe intacto (wrapper .punk-window-body ESTÁTICO — mus05/R2).

## Verification

- Suite tras T1: **55 ok · 6 pendientes · 0 fallas** (drag:unit + player:drag verdes)
- Suite tras T2: **55 ok · 6 pendientes · 0 fallas** (mus06:collapse + mus07:gate + embed:css-only + player:card + mus05:player-static intactos)
- `npm run validate` (build fresco): **55 ok · 6 pendientes · 0 fallas**
- `initPlayerDrag` degrada con guard si falta el handle (modos degradados nunca rompen el boot)

## Self-Check: PASSED

- key-files.created existe: src/player/drag.js ✅
- Commit b9e7934 ✅

## Deviations from Plan

**[Rule 1 - Bug] Assert del check Wave 0 con aritmética errada** — Found during: Task 1 | Issue: `clampPos({x:500,y:500},{w:900,h:700},{w:1000,h:800})` esperaba `{x:100,y:300}` pero 800−700=100 → el valor correcto es `{x:100,y:100}` | Fix: assert corregido en validate.mjs (el check es contrato propio de hoy, no decisión del usuario) | Files: scripts/validate.mjs | Verification: drag:unit verde | Commit: b9e7934

**Total deviations:** 1 auto-fixed (R1). **Impact:** ninguno — el diseño clamp/origen top-left es idéntico al plan.

## Authentication Gates

None.

## Next Phase Readiness

Plan 02-04 (TAREA ATÓMICA) puede extender playerCard.js con seek/aleatorio/progreso/foco track — el card vive dentro del window-body.
