---
phase: 3
slug: tableros-grafiti-notas
status: complete
nyquist_compliant: true
wave_0_complete: true
created: 2026-12-21
---

# Phase 3 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.
> Fuente: `03-RESEARCH.md` → `## Validation Architecture`. Se EXTIENDE `scripts/validate.mjs` (patrón Phases 1-2: checks estáticos + unit de módulos puros con mocks de Map/ctx) — cero frameworks de test nuevos. Lo sensorial (feel del trazo, spray visual, retina, descarga) es manual-browser.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Script propio `scripts/validate.mjs` (Node ≥ 20, `node:assert`) + `vite build` — SIN dependencias nuevas |
| **Config file** | ninguno (script plano, igual que Phases 1-2) |
| **Quick run command** | `node scripts/validate.mjs` (estáticos + unit sliderCore/boardsCore, < 5s) |
| **Full suite command** | `npm run validate` (= `vite build` + script, < 30s) |
| **Estimated runtime** | ~5s quick / ~30s full |

---

## Sampling Rate

- **After every task commit:** Run `node scripts/validate.mjs` (< 5s — invariantes + units puros)
- **After every plan wave:** Run `npm run validate` (build + checks sobre dist, < 30s)
- **Before `/gsd-verify-work`:** Full suite must be green **+ checklist manual de navegador** (5 criterios de éxito del ROADMAP uno a uno + humo MUS-05 con la vista tableros incluida)
- **Max feedback latency:** 30 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| (W0) `boardsCore.js` módulo puro + check `boardscore:unit` | 01 | 0 | GRAF-03/06/07 + NOTE-02 | unit (pura) | sprayDots seeded (count===density, bounds ≤ radio, determinismo, sqrt uniforme), clampSize (0→1, 31→30, 'x'→8, null→8), coerceStrokes (basura→[], shape filtrado, flag changed), debounce timers inyectados (5→1, cancel), wrapText, composeGrafiti/composeNote con ctx-stub, formatNoteDate | ❌ W0 | ⬜ pending |
| (W0) 13 checks estáticos nuevos needsFiles-gated (`graf:canvas`, `graf:tools`, `graf:eraser`, `graf:overlay`, `graf:undo`, `graf:spray`, `graf:export`, `graf:persist`, `notes:board`, `notes:debounce`, `notes:list`, `notes:export`, `reveal:spotify-view` — OBLIGATORIO, no opcional) | 01 | 0 | infra | script | `node scripts/validate.mjs` — todos ⏭ PENDING hasta que existan los artefactos (notes:board gated a index.html + boards.js — jamás rojo en el ínterin); NEGATIVOS incluidos: `count('toDataURL')===0`, `count('confirm(')===0`, `alpha:false` prohibido | ❌ W0 | ⬜ pending |
| (W1) HTML vista tableros + swap 5→6 de `views:slider` + `nav02:dots` + `aria:carousel` ATÓMICO | 02 | 1 | (regresión 5→6) + NOTE-01 | static-grep | views:slider, nav02:dots y aria:carousel actualizados a 6 EXACTO en la MISMA tarea que el HTML (labels "N de 6", 6 dots); textarea + canvas + overlay + slots de notas en index.html — notes:board sigue ⏭ acá (needsFiles boards.js, nace en 02-T2) | ⚠ atómico | ⬜ pending |
| (W1) wiring boards.js COMPLETO (grafiti + notas en la MISMA tarea — regla needsFiles) + fix trigger reveal (vista Spotify derivada del DOM, no posición) | 02 | 1 | GRAF-01/02/04/05/06/07/08/09/10 + NOTE-01..04 | static-grep + unit | pointer events + setPointerCapture + dpr setTransform + destination-out + overlay + undo + save('strokes',{v:1,strokes}) + debounce 500 + listas + export; guard OBLIGATORIO `reveal:spotify-view` pasa a ✅ acá (con el fix del 02-T1); notes:* pasan a ✅ EN ESTA tarea (initNotas se implementa completo junto al grafiti — boards.js nace con TODO el comportamiento) | ❌ W1 | ⬜ pending |
| (W2) boards.css punk (touch-action none SOLO en canvas — 1 ocurrencia exacta, overlay, notas) | 03 | 2 | GRAF-01/04 | static-grep + manual | `touch-action: none` en el canvas (intersección con pan-y del contenedor verificada MDN hoy); feel/spray visual → manual | ❌ W2 | ⬜ pending |
| (build) dist singlefile sobrevive | 03 | 2 | (Criterio general) | build | `build:dist` existente en verde (canvas/overlay/6 vistas sobreviven el inlineado) | ✅ existe | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

**Nota crítica de proceso (must-have de tarea, patrón Phase 2):** los checks nuevos van gated con needsFiles → PENDING hasta que los artefactos existan, y el gating INCLUYE un artefacto nacido en la MISMA tarea que el comportamiento requerido (p.ej. notes:* gated a boards.js, que nace en 02-T2 junto a initNotas completo — la suite nunca queda roja en ningún borde de tarea); el swap 5→6 de views:slider+nav02:dots+aria:carousel es ATÓMICO con el HTML (jamás suite roja); los 21 checks existentes quedan INTACTOS salvo esos tres, que se FORTALECEN (6 exactos, no `>=`). El fix del trigger `revealPlayer` (derivar la vista Spotify del DOM vía `#playlist-form`, jamás por posición) viaja con el cambio de HTML.

---

## Wave 0 Requirements

- [ ] `src/views/boards/boardsCore.js` — módulo puro (sprayDots/clampSize/normalizePoint/coerceStrokes/debounce/wrapText/composeGrafiti/composeNote/formatNoteDate) — RED→GREEN según disciplina del planner
- [ ] `scripts/validate.mjs` — check `boardscore:unit` + 13 checks estáticos incl. `reveal:spotify-view` OBLIGATORIO (todos needsFiles-gated PENDING; suite nunca roja)
- [ ] Framework install: NINGUNO — infraestructura existente, solo se extiende

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| El dibujo SE SIENTE fluido (cuadráticas, latencia) | GRAF-01 | Sensorial | Dibujar trazos largos: sin escalones, sin lag |
| El spray SE VE graffiti | GRAF-07 | Sensorial | Densidad/radio correctos; ajustar k si hace falta |
| Nitidez retina real | GRAF-09 | Device dpr≥2 | Trazo y export nítidos en pantalla retina |
| Touch físico: dibuja, no scrollea, swipe no se dispara desde el canvas | GRAF-01 + NAV-04 | Gesto físico | Dedo/stylus sobre el canvas: dibujo; fuera: swipe |
| Download PNG (grafiti y nota) con fondo punk, no transparente | GRAF-08 + NOTE-04 | Descarga real | Archivo baja con nombre; Special Elite real en la nota |
| Resize → trazos re-renderizados en su lugar | GRAF-10 | Resize real | Redimensionar ventana: trazos proporcionales |
| Persistencia + resistencia a corrupto | GRAF-10 + NOTE-02/03 | localStorage real | Cerrar/reabrir → todo reaparece; basura en punk:v1:strokes/notes/noteDraft → app sobrevive y corrige |
| Overlay punk de limpiar (sin dialog nativo) | GRAF-05 | Visual | Confirmar/cancelar correctamente; cero confirm() nativo |
| Undo ≥10 mezclando brush/spray/eraser | GRAF-06 | Interacción real | El borrador deshecho restaura lo borrado |
| Teclado: foco en canvas/textarea NO navega; fuera sí | NAV-03 re | Foco real | Click en canvas → ←/→ no cambian slide; Escape/fuera → sí |
| Humo MUS-05 extendido (6 vistas, tablero NO revela player) | MUS-05 re | Audio real | play → 6 vistas (tablero no revela; vista 5 SÍ) → audio intacto, UN iframe |
| Consola limpia recorriendo todo | (Criterio general) | Consola real | Sin errores de canvas ni storage |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references
- [x] No watch-mode flags
- [x] Feedback latency < 30s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** approved 2026-12-21 (suite 35/35 verde doble vía; QA exploratorio 43/43; verificación manual deferida a 03-03-UAT.md)
