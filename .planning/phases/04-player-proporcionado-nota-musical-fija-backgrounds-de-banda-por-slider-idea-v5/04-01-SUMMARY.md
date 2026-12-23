---
phase: 04-player-proporcionado-nota-musical-fija-backgrounds-de-banda-por-slider-idea-v5
plan: 01
status: complete
date: 2026-12-23
---

# Plan 04-01: Wave 0 — Contrato Nyquist v5 + bgCore.js — SUMMARY

**Duración:** ~4 min · **Tasks:** 2/2 · **Commit:** 6702b10

## What was built

Wave 0 (5ta vez del proyecto): el contrato de verificación de la fase v5 existe ANTES de cualquier artefacto.

1. **src/views/bgCore.js** (nuevo) — módulo PURO del mapeo vista→cover: `CLASES_BG = ['bg-v1','bg-v2','bg-v3','bg-v4',null,'bg-v6']` + `claseBgDeVista(n)` (Number.isInteger + clamp 1..6; vista5 → null: canvas del tablero neutro). Top-level sin window/document — importable desde Node.
2. **scripts/validate.mjs** (+7 checks, 1 actualizado):
   - `v5bg:unit` ✅ GREEN (unit del módulo puro — 15 asserts + pureza de código sin comentarios)
   - `v5note:pin` ⏭ PENDING (gate src/styles/v5.css — crea 04-03)
   - `v5prop:geometry` ⏭ PENDING (gate src/views/bg.js — crea 04-04; los cuerpos son el contrato verbatim de la geometría 04-02)
   - `v5bg:layer` / `v5bg:crossfade` / `v5bg:urls` / `v5bg:offline` ⏭ PENDING (gates v5.css/bg.js)
   - `v4hide:reveal-banda` EVOLUCIONADO: needsFiles + v5.css; la aserción descendente del toggle reemplazada por la regex hermano `\.player-layer\.is-boot-hidden \+ \.player-toggle` sobre v5.css
3. **Corrección aplicada en ejecución:** la aserción de pureza de bgCore contaba 'window'/'document' dentro del comentario de cabecera (2 ≠ 0 → 1 falla transitoria, suite roja ~1 corrida). Fix con el patrón del proyecto (v4size/v4hide): strip de comentarios antes de contar. La frontera jamás se cerró en rojo (fix verificado inmediato).

## Key files

- **Created:** src/views/bgCore.js (18 líneas)
- **Modified:** scripts/validate.mjs (+~120 líneas de contrato)

## Verification

- Frontera Task 1 (intermedia): 75 ok · 0 pendientes · 0 fallas
- **Frontera del plan: `VALIDACIÓN: 74 ok · 7 pendientes · 0 fallas`** ✓ (aritmética exacta corregida por el plan-checker: −1 v4hide a PENDING +1 v5bg:unit +6 nuevos)

## Notes for the next plan

- Los cuerpos de los 6 checks PENDING son CONTRATO verbatim: 04-02 (geometría), 04-03 (v5.css ♪ pineada), 04-04 (bg) deben implementarlos AL PRIMER CORRIDA.
- v4hide queda PENDING hasta que 04-03 cree v5.css — comportamiento esperado, no regresión.
- La URL fa (PERSONA5) y los hashes exactos de las 5 carátulas están congelados en v5bg:urls.
