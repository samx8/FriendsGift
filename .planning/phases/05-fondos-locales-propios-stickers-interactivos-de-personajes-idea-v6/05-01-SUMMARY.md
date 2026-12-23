---
phase: 05-fondos-locales-propios-stickers-interactivos-de-personajes-idea-v6
plan: 01
status: complete
date: 2026-12-23
---

# Plan 05-01: Wave 0 — Contrato Nyquist v6 + stickerCore.js — SUMMARY

**Duración:** ~4 min · **Tasks:** 2/2 · **Commit:** 87838f9

## What was built

Wave 0 (6ta vez del proyecto): el contrato de verificación de la fase v6 existe ANTES de cualquier artefacto.

1. **src/views/stickerCore.js** (nuevo) — registro PURO y CONGELADO de la banda de stickers: `STICKERS_V6` (5 entradas: billie=tr, kira=tl, chico-gafas=bl+dieCut, chica-bate=mr, dallon=br — srcs EXACTOS img/stickers/*.png|webp) + `OCULTOS_EN_MOBILE = ['stkv-pos-mr','stkv-pos-tr']` (los 2 más grandes: chica-bate 513×966, billie 432×462) + `Z_CAPA_STKV = 40` + helpers `esDieCut(id)`/`srcDeSticker(id)`/`clasesDeSticker(id)` (jamás lanzan). Top-level sin window/document — importable desde Node.
2. **scripts/validate.mjs** (+3 checks v6, sección propia tras los checks v5):
   - `v6stkv:unit` ✅ GREEN (unit del registro — orden/ids/srcs congelados, existsSync de los 5 assets en public/, die-cut solo chico-gafas, posiciones únicas, helpers con basura, pureza de código sin comentarios)
   - `v6stkv:layer` ⏭ PENDING (gate src/styles/v6.css — crea 05-03: capa z-40 EXACTO, contenedor pointer-events none, die-cut border 3px var(--punk-white), keyframes compositables, 0 display:none/hex/touch-action, reduced-motion, responsive con OCULTOS_EN_MOBILE)
   - `v6stkv:wire` ⏭ PENDING (gate src/views/stickers.js — crea 05-04: dispararSfx sistema + 0 AudioContext propio + guard + is-glitch con limpieza animationend/animationcancel + mus05 + cascada v6>v5>sw)
3. **Corrección aplicada en ejecución** [Rule 1 - Bug]: el callback del check v6stkv:layer quedó como arrow NO-async con `await import(...)` adentro (syntax error latente). Fix inmediato (`async () =>`) ANTES de correr la suite — la frontera jamás se cerró en rojo (0 corridas rojas).

## Key files

- **Created:** src/views/stickerCore.js (41 líneas)
- **Modified:** scripts/validate.mjs (+~110 líneas de contrato)

## Verification

- **Frontera del plan: `VALIDACIÓN: 82 ok · 2 pendientes · 0 fallas`** ✓ (81 previos +1 v6stkv:unit GREEN +2 PENDING nuevos; 0 fallas — aritmética EXACTA del plan)
- Los cuerpos exact-string de v5 (v5bg:urls, pwa:manifest-config, pwa:dist-artifacts) quedaron INTACTOS (viajan atómicos en 05-02)

## Notes for the next plan

- Los cuerpos de los 2 checks PENDING son CONTRATO verbatim: 05-03 (v6.css + slots) y 05-04 (wiring) deben implementarlos AL PRIMER CORRIDA.
- v6stkv:layer/wire quedan PENDING hasta que existan sus artefactos — comportamiento esperado, no regresión.
- El registro congelado es la ÚNICA fuente de verdad de clases/src/posiciones: el HTML (05-03) y el wiring (05-04) cruzan contra él.
