---
phase: 04-player-proporcionado-nota-musical-fija-backgrounds-de-banda-por-slider-idea-v5
plan: 03
status: complete
date: 2026-12-23
---

# Plan 04-03: V5-NOTE — Nota musical pineada — SUMMARY

**Duración:** ~4 min · **Tasks:** 2/2 · **Commits:** (04-03)

## What was built

La ♪ salió del `<aside class="player-layer">` y ahora es HERMANA POSTERIOR (edición del HTML estático — jamás reparenting en runtime; el iframe ni se enteró). Causa raíz del flotado: el HOST transformado por drag.js es containing block de los descendientes fixed (04-RESEARCH Pitfall 1).

1. **index.html** — el botón migró a después de `</aside>` con comentario V5-NOTE; el resto del aside intacto (R2).
2. **src/styles/v5.css** (nueva) — ÚLTIMA capa de cascada: `.player-toggle` position fixed left/bottom 10px, z-65, horizontal-tb, 44px (WCAG); `.player-layer.is-boot-hidden + .player-toggle` (V4-HIDE por hermano adyacente); indicación roja con `.is-collapsed +`.
3. **src/main.js** — `import './styles/v5.css'` después de v4.css.
4. **scripts/validate.mjs** — FIX DE GATE: `v5bg:urls` pasó de gate `v5.css` a gate `bg.js` (crea 04-04, el MISMO plan que añade las URLs). **Lección:** gatear un check sobre el archivo que crea OTRO plan distinto del que aporta el contenido da frontera roja transitoria (ocurrió: 76·4·1 tras 04-03; fix inmediato → frontera jamás cerró en rojo).

## Verification

- Prueba estructural: `iAside < iAsideEnd < iToggle → true` (la ♪ está FUERA del subárbol transformado → position:fixed ancla al viewport → matemáticamente no puede flotar con el drag)
- v5note:pin ✅ al primer corrida · v4hide:reveal-banda ✅ (regex hermano matchea v5.css)
- Frontera: **`VALIDACIÓN: 76 ok · 5 pendientes · 0 fallas`** ✓ (74 + v5note:pin + v4hide; 7−2 pendientes)
- mus05 ✅ (aside sigue tras </main>), mus06 ✅, v4z ✅ (pointer-events auto intacto en player.css)

## Notes for the next plan

- 04-04 añade la sección V5-BG AL FINAL de v5.css (la sección V5-NOTE queda intacta) y crea bg.js — al existir bg.js, los 5 checks gated pasan a OK.
- collapse.js NO cambió: querySelector('.player-toggle') funciona a nivel documento.
