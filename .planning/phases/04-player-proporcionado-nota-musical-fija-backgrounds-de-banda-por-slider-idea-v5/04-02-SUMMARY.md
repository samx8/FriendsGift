---
phase: 04-player-proporcionado-nota-musical-fija-backgrounds-de-banda-por-slider-idea-v5
plan: 02
status: complete
date: 2026-12-23
---

# Plan 04-02: V5-PROP — Geometría del panel — SUMMARY

**Duración:** ~3 min · **Tasks:** 2/2 · **Commit:** (04-02)

## What was built

Re-geometría del panel del player (V5-PROP: "se ve MAL PROPORCIONADO"). Root cause medido: `.player-panel` width 380px con padding 12 + border 3 (box content-box) → content 350px < embed 352px → desborde de 2px e internos desalineados.

Edits quirúrgicos en src/styles/player.css (7 declaraciones):
1. `.player-panel` width 380→**382px** (352 + 2×12 + 2×3 = EXACTO)
2. `.player-card` gap 10→**8px**
3. `#player-track` max-width 320→**336px** (ellipsis conservado)
4. `.player-track-info` max-width 320→**336px**
5. `#player-track-title` max-width 320→**336px**
6. `.punk-progress` max-width 320→**336px**
7. `.player-btns` flex-wrap wrap→**nowrap** + width 100% (5 botones en UNA fila centrada)

## Verification

- Aritmética en vivo: `panel: 382 | card: 336 | botones: 252` ✓
- Frontera: **`VALIDACIÓN: 74 ok · 7 pendientes · 0 fallas`** — idéntica a la entrada (v5prop:geometry sigue PENDING: su gate bg.js llega en 04-04)
- Regresión cero: v4size:compacto ✅ (scale(, cover 64px, btn 44px, 0 display:none, 352×352), v4z:player-arrows ✅, mus06:collapse ✅, mus05:player-static ✅

## Notes for the next plan

- El check v5prop:geometry (gate bg.js) pasará a OK al cerrar 04-04 — sus asserts ya matchean el CSS implementado.
- La regla `.player-toggle` de player.css NO fue tocada (contrato v4z + re-diseño pineado es de 04-03).
