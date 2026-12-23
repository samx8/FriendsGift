---
phase: 05-fondos-locales-propios-stickers-interactivos-de-personajes-idea-v6
plan: 04
status: complete
date: 2026-12-23
---

# Plan 05-04: V6-STICK parte 2 — wiring del click — SUMMARY

**Duración:** ~4 min · **Tasks:** 1/1 · **Commit:** e5e7640

## What was built

El circuito completo de la interacción LOCKED de la idea v6: click → SFX + glitch.

1. **src/views/stickers.js** (nuevo) — `initStkv()`: `querySelectorAll('.stkv')` + guard no-op honesto (`if (!stickers.length) return`); click → `dispararSfx('next')` (el SFX WebAudio del sistema v4: LAZY post-gate, toggle punk:v1:sfx, jamás lanza — 0 AudioContext propio) + `classList.add('is-glitch')` con limpieza en `animationend` + `animationcancel` (patrón slider.js nav05). CLASS-ONLY (mus05: 0 appendChild/innerHTML/removeChild/createElement).
2. **src/main.js** (diff EXACTO 3 líneas) — `import './styles/v6.css'` DESPUÉS de v5.css y ANTES de swRegister.js (última capa de la cascada) + `import { initStkv }` junto a los views + `initStkv()` en el boot justo tras `initSfx()`. Boot intacto (checks v4full/v5note/v4hide/v4z OK).

## Key files

- **Created:** src/views/stickers.js (18 líneas)
- **Modified:** src/main.js (+3 líneas), dist/ (fresco — slots + diecut + urls locales viajaron al build)

## Verification

- `node scripts/validate.mjs` → **`VALIDACIÓN: 84 ok · 0 pendientes · 0 fallas`** ✓
- `npm run validate` (build fresco 805ms) → **`VALIDACIÓN: 84 ok · 0 pendientes · 0 fallas`** ✓ — doble corrida idéntica, contrato Nyquist v6 COMPLETO
- dist/index.html contiene stkv-billie + stkv-diecut + url(img/bg/dookie.jpg); dist/img/stickers con los 5 assets
- Los 5 warnings "didn't resolve… remain unchanged" de los fondos siguen siendo el comportamiento esperado
- mus05: count('createController(') === 1 — el player NO fue tocado (R2 intacto)

## Notes for the next plan

- Aritmética completa de la fase: 81·0·0 → 82·0·0 → 82·2·0 → 82·2·0 → 83·1·0 → **84·0·0** — monótona, jamás roja en fronteras.
- 05-05 cierra la fase: sweep reglas de oro (con tokens v6), LEEME, doble corrida ×2, checkpoint UAT auto-aprobado.
