---
phase: 05-fondos-locales-propios-stickers-interactivos-de-personajes-idea-v6
plan: 03
status: complete
date: 2026-12-23
---

# Plan 05-03: V6-STICK parte 1 — slots estáticos + capa v6.css — SUMMARY

**Duración:** ~6 min · **Tasks:** 2/2 · **Commits:** e6aa411 (slots) + 59ff0bd (v6.css + fix check)

## What was built

La banda de stickers interactivos de personajes: HTML estático + la capa CSS nueva (última de la cascada).

1. **index.html** (+13 líneas, SOLO adiciones) — capa `<div class="stkv-layer" aria-hidden="true">` con EXACTO 5 slots `<img>` estáticos DESPUÉS del botón ♪ (el orden aside</aside<♪ de v5note:pin intacto): billie=tr, kira=tl, chico-gafas=bl+diecut, chica-bate=mr, dallon=br — clases/src EXACTAS del registro stickerCore.js; cada slot con aria-hidden + tabindex="-1" + alt="" + draggable="false". mus05 intacto (jamás JS genera DOM).
2. **src/styles/v6.css** (nuevo, VERBATIM del plan) — `.stkv-layer` fixed inset:0 **z-40 EXACTO** pointer-events:none (patrón #nav-arrows) + `.stkv` pointer-events:auto (SOLO las cajas capturan) + 5 posiciones en las zonas libres verificadas (bl POR ENCIMA de la ♪ a bottom:64px; mr POR DEBAJO de la flecha a calc(50% + 48px)) + `.stkv-diecut` (border 3px solid var(--punk-white) + radius 12px + sombra + rotate(-3deg) — sticker físico) + wiggle SOLO en :hover con `rotate` INDIVIDUAL compositable (no pelea con el transform de posición) + glitch `.is-glitch` con `translate` individual + steps(2) + @media 768px (mr/tr visibility:hidden + pointer-events:none — OCULTOS_EN_MOBILE; resto height 120→84px) + @media prefers-reduced-motion (animation/transition none).

## Corrección aplicada en ejecución [Rule 1 - Bug]

El check `v6stkv:layer` contaba `display:none` sobre el archivo CRUDO y mi comentario de cabecera de v6.css documenta la regla con esas palabras → 1 falla transitoria (82·1·**1**). Fix con el patrón del proyecto (v4size/v4stick): el conteo de declaraciones corre sobre el archivo SIN comentarios (`replace(/\/\*[\s\S]*?\*\//g, '')`). La frontera del PLAN se cerró verde (la roja vivió ~1 corrida DENTRO de la ventana de trabajo de la Task 2, jamás en un commit).

## Key files

- **Created:** src/styles/v6.css (57 líneas)
- **Modified:** index.html (+13), scripts/validate.mjs (conteo sin comentarios en v6stkv:layer)

## Verification

- Frontera Task 1: `VALIDACIÓN: 82 ok · 2 pendientes · 0 fallas` (layer aún PENDING — falta v6.css)
- **Frontera del plan: `VALIDACIÓN: 83 ok · 1 pendiente · 0 fallas`** ✓ (v6stkv:layer OK al primer corrida del contrato corregido; wire sigue PENDING)
- est03:stickers OK (13 stickers decorativos intactos — el namespace stkv NO engancha su conteo); v5note/v5bg/mus05 OK

## Notes for the next plan

- 05-04 crea stickers.js (el gate de v6stkv:wire) + importa v6.css en main.js DESPUÉS de v5.css — al primer corrida el contrato queda 84·0·0.
- El wiggle anima `rotate` individual y el glitch `translate` individual: ambos COMPONEN sobre el transform de posición (sin saltos visuales) — detalle documentado en el CSS.
