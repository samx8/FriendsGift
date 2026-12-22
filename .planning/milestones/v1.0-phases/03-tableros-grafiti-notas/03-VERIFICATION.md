---
phase: 03-tableros-grafiti-notas
verified: 2026-12-21T19:11:20-05:00
status: human_needed
score: 8/8 must-haves automatizables verificados
re_verification: null
gaps: []
human_verification:
  - test: "Criterio 1 — Trazo fluido, spray visual, color/grosor (UAT pasos 1-4): dibujar curvas largas/rápidas con pincel rojo + un TAP; elegir spray y mover densidad 5→50 y grosor; probar los 4 swatches, color libre y range 1-30"
    expected: "Trazo continuo sin escalones ni lag (curvas cuadráticas); el TAP deja un punto; el spray SE VE rocío granulado cuyo radio crece con el grosor (size×2.5); cada swatch pinta su color punk con anillo .is-active; el número de grosor se actualiza en vivo"
    why_human: "Feel del trazo, latencia y apariencia del spray son sensoriales — ningún check estático puede verlos"
  - test: "Criterio 2 — Borrador, overlay punk y undo ≥10 mixto (UAT pasos 5-7): borrar con borrador; 'limpiar todo' → probar 'no' y luego 'sí'; dibujar 12 trazos mezclando pincel/spray/borrador y deshacer 12 veces"
    expected: "El borrador revela el fondo carbón (destination-out, JAMÁS manchas); el dialog '¿BORRÁS TODO EL MURO?' abre/cierra sin dialog nativo y el foco vuelve al botón; cada undo revierte en orden inverso y el borrador deshecho RESTAURA lo borrado"
    why_human: "Comportamiento visual del borrado, gestión de foco y secuencia real de undo requieren navegador"
  - test: "Criterio 3 — Export PNG + retina (UAT paso 8): dibujar → 'exportar PNG'; observar trazo en pantalla dpr≥2"
    expected: "Baja grafiti-punk.png con FONDO CARBÓN visible (no ajedrezado) y trazo nítido; en retina el trazo vivo es nítido (setTransform ×dpr)"
    why_human: "Descarga real de archivo y nitidez retina requieren dispositivo físico"
  - test: "Criterio 4 — Persistencia + corrupto + resize (UAT pasos 9-11): dibujar → F5; poner punk:v1:strokes = {\"v\":1,\"strokes\":{\"a\":1}} y punk:v1:notes = {basura → F5; redimensionar ventana y cambiar de vista y volver"
    expected: "El dibujo reaparece tras F5 (JSON vectorial {v:1,strokes}, NO dataURLs); la app NO se rompe con basura y la clave queda re-escrita corregida (coerceStrokes); los trazos se re-dibujan en su lugar, proporcionales, sin doble-agradado"
    why_human: "localStorage real, F5 y resize de ventana no son simulables por checks estáticos"
  - test: "Criterio 5 — Notas (UAT pasos 12-14): escribir y parar ~500ms → F5 a mitad; agregar ×3, eliminar con ✕, llenar 8 y agregar una más; 'guardar como imagen'"
    expected: "~500ms tras parar aparece punk:v1:noteDraft y el borrador sobrevive F5; papelitos con fecha dd/mm/aaaa y rotaciones alternadas; al 8º el botón queda disabled con msg 'el muro está lleno'; baja nota-punk.png con fondo papel, fecha y Special Elite real"
    why_human: "Debounce con F5 real, descarga y tipografía cargada en canvas requieren navegador"
  - test: "NAV-03 re + touch físico (UAT paso 15): click en canvas → ←/→; ídem en textarea; click fuera → ←/→; con dedo: dibujar y hacer swipe desde fuera del canvas"
    expected: "Con foco en canvas/textarea las flechas NO cambian de slide (guard isTypingTarget CANVAS/TEXTAREA); fuera sí; con el dedo dibuja sin scrollear (touch-action:none SOLO en el canvas) y el swipe de slides sobrevive fuera del canvas"
    why_human: "Foco real y gesto táctil físico no automatizables"
  - test: "MUS-05 humo extendido + consola limpia (UAT paso 16): con música sonando recorrer las 6 vistas ida y vuelta ×2; colapsar el player y entrar al TABLERO; ir a la vista 5; inspeccionar el iframe"
    expected: "El audio NO se corta en ninguna navegación; entrar al TABLERO NO auto-expande el player (trigger derivado del DOM); la vista 5 SÍ lo expanda; UN solo iframe de Spotify, nunca recreado; consola limpia"
    why_human: "Playback real de Spotify + navegación viva requieren navegador con internet"
---

# Phase 3: Tableros — Grafiti + Notas — Verification Report

**Phase Goal:** El receptor deja su marca: dibuja con efecto graffiti real (color, grosor, borrador, undo, export PNG) y escribe notas que se guardan solas y se exportan como imagen — todo persistente y a prueba de localStorage corrupto.
**Verified:** 2026-12-21T19:11:20-05:00
**Status:** human_needed (todo lo automatizable VERIFICADO en verde; los ítems sensoriales quedan para el dispositivo — ver human_verification)
**Re-verification:** No — verificación inicial (no existía 03-VERIFICATION.md previo)

## Method

Verificación goal-backward CONTRA EL CÓDIGO REAL, sin fiar de los SUMMARY: re-corrida independiente de la suite (`node scripts/validate.mjs` Y `npm run validate`), lectura completa de `boardsCore.js` (177 líneas), `boards.js` (347 líneas), `boards.css` (132 líneas), `slider.js`, `main.js`, conteo de selectores en `index.html`, verificación del bundle `dist/` (38 138 bytes), invariants negativos (toDataURL/confirm(/localStorage directo = 0) y git log (7 commits de la fase presentes).

## Goal Achievement

### Observable Truths (consolidadas de los 3 PLAN must_haves + 5 Success Criteria del ROADMAP)

| # | Truth | Status | Evidence |
| --- | --- | --- | --- |
| 1 | **Criterio 1 (GRAF-01/02/03/07):** dibujo mouse/touch con curvas cuadráticas, tap=punto, spray seeded radio size×2.5 densidad 5-50, 4 swatches + color libre, grosor 1-30 | ✓ VERIFIED (automatizable) | `boards.js`: pointerdown/move/up con `setPointerCapture` (L131-147), `strokeSegment` cuadrático (L76-89), `drawTapDot` (L99-110), `emitSpray` radio `size*2.5` (L112-117); `index.html`: 4 `.swatch` + `type="color"` + `min="1" max="30"` + `min="5" max="50"`; `boardsCore.js`: `sprayDots` seeded uniforme-en-área (L29-38), `clampSize` 1..30 (L13-18). Feel/spray visual → human (UAT pasos 1-4) |
| 2 | **Criterio 2 (GRAF-04/05/06):** borrador destination-out restaurado, overlay punk sin `confirm()`, undo ≥10 (pop + replay sin cap) | ✓ VERIFIED (automatizable) | `boards.js`: eraser `destination-out` + restauración a `source-over` SIEMPRE (L77/88, L101-106); overlay abrir/cerrar con focus management (L211-235); undo `pop`+`redrawAll`+`persistir` (L202-208, pila sin cap). `boardsCore.js` `composeGrafiti` restaura el gco (L125/156). `count('confirm(')===0` en todo src/ (re-grepeado hoy: 0). Visual/undo mixto → human (pasos 5-7) |
| 3 | **Criterio 3 (GRAF-08/09):** export PNG con fondo compuesto (`toBlob` + objectURL + revoke) y trazo nítido retina (`setTransform` ×dpr, NUNCA `ctx.scale`) | ✓ VERIFIED (automatizable) | `boards.js` export (L238-258): dpr cap 3, canvas `createElement` jamás en DOM, `composeGrafiti` con bg `--punk-charcoal`, `toBlob`→`createObjectURL`→`a.download`→`revokeObjectURL`; `resizeBoard` dpr+`setTransform`+UN `ResizeObserver` (L60-70). Check `graf:export` ✅. Descarga/retina física → human (paso 8) |
| 4 | **Criterio 4 (GRAF-10):** persistencia vectorial JSON normalizado en `punk:v1:strokes` via facade (NUNCA dataURLs ni localStorage directo), restauración con coerción + re-escritura de clave corrupta, save SOLO en pointerup/undo/clear | ✓ VERIFIED (automatizable) | `boards.js` L45-47 (`coerceStrokes(load(...))` + `if (cruda.changed) save(...)`) y `persistir` SOLO en pointerup/undo/clear (L56, L149-156); `boardsCore.js` `coerceStrokes` a prueba de basura con flag changed (L44-78); facade `punk:v1` confirmada en `storage.js` (PREFIX L3). 0 `toDataURL`, 0 `localStorage` directo en boards. F5/corrupto real → human (pasos 9-11) |
| 5 | **Criterio 5 (NOTE-01..04):** notas texto libre, draft debounced 500ms restaurado al boot, 8 slots con fecha es-AR, cap MAX_NOTES=8 disabled+msg, export nota con `document.fonts.load` antes de fillText | ✓ VERIFIED (automatizable) | `boards.js` initNotas (L264-347): `debounce(...,500)` (L275), `load/save('noteDraft')`, 8 slots con `textContent`+`hidden` (L285-295), `note-del` con `splice`+persistencia inmediata (L297-304), `addBtn.disabled` + msg (L293-294), export con `fonts.load('16px "Special Elite"')` + `composeNote` + `toBlob` (L317-344). `formatNoteDate` es-AR (boardsCore L173-177). F5/descarga real → human (pasos 12-14) |
| 6 | **Regresión #1 de la fase:** el carrusel tiene 6 vistas APG y entrar al TABLERO NO revela el player — la vista Spotify se DERIVA DEL DOM (`#playlist-form`) | ✓ VERIFIED | `slider.js` L23 (`findIndex(v => v.querySelector('#playlist-form')) + 1`) + trigger L65; `index.html`: 6 `.view noise`, 6 `.nav-dot`, 7 "de 6", counter; guard `reveal:spotify-view` ✅ en la suite re-corrida |
| 7 | **CSS quirúrgico (GRAF-01/04/09):** `touch-action: none` SOLO en `#board-canvas` (intersección con `pan-y` del contenedor), aspect-ratio 16/10, tokens punk únicos + scrim rgba documentado, overlay fixed a nivel body | ✓ VERIFIED | `boards.css`: `touch-action: none` EXACTAMENTE 1 vez (L56, dentro de `#board-canvas`), `aspect-ratio: 16 / 10` (L57), 0 hex literales (62 `var(--punk-*)`), `#clear-overlay` `position: fixed; z-index: 90` (L107-110), tape `::before` (L91), reduced-motion (L128); `slides.css` L6 `#view-container { touch-action: pan-y; }`; `main.js` L13 import DESPUÉS de slides.css (L12); overlay HTML a nivel body (`role="dialog" aria-modal="true"`) fuera de `.view` |
| 8 | **Suite Nyquist completa:** `npm run validate` → `VALIDACIÓN: 35 ok · 0 pendientes · 0 fallas` (boardscore:unit + 13 checks de fase + 21 intactos de Phases 1-2) y el bundle singlefile conserva todo | ✓ VERIFIED | Re-corrida independiente HOY: `node scripts/validate.mjs` exit 0 (35 ✅ listados, 0 ⏭, 0 ❌) Y `npm run validate` exit 0. `dist/index.html` (38 138 bytes): `data-view="6"` ×3, `touch-action:pan-y`+`touch-action:none`, `aspect-ratio`, 14 note-card, `grafiti-punk.png`/`nota-punk.png`/`destination-out`×3/`setPointerCapture`/`ResizeObserver` presentes (initBoards minificado por esbuild, esperado) |

**Score:** 8/8 truths verificadas en lo automatizable. Ninguna truth FAILED ni STUB.

### Required Artifacts (3 niveles: existe · sustantivo · wired)

| Artifact | Expected | Status | Details |
| --- | --- | --- | --- |
| `src/views/boards/boardsCore.js` | 9 exports puros (clampSize, sprayDots, normalizePoint, coerceStrokes, debounce, wrapText, composeGrafiti, composeNote, formatNoteDate) | ✓ VERIFIED | Existe (177 líneas); sustantivo: 9 `export function` con lógica completa (sin stubs); wired: importado por `boards.js` (8 exports directos + wrapText consumido internamente por composeNote); top-level 100% libre de globals del browser; GREEN en `boardscore:unit` |
| `src/views/boards/boards.js` | initBoards() completo: tabs + grafiti + notas | ✓ VERIFIED | Existe (347 líneas); sustantivo: wiring real sin handlers vacíos; wired: llamado en `main.js` boot slot 5 (después de initSlider, antes de initGate) |
| `src/styles/boards.css` | Capa punk del tablero | ✓ VERIFIED | Existe (132 líneas); sustantivo: todos los selectores contrato; wired: import en `main.js` L13 tras slides.css; sobrevive el inlineado en dist |
| `index.html` (vista 6) | Tabs + toolbar + canvas + 8 slots + overlay body-level | ✓ VERIFIED | Conteo: 1× cada id del contrato, 8 `.note-card`, 4 `.swatch`, canvas `tabindex="0" role="img"`, overlay `role="dialog" aria-modal="true"` entre `</aside>` y el script; 6 vistas/dots/labels |
| `src/views/slider.js` | revealPlayer derivado del DOM | ✓ VERIFIED | `findIndex('#playlist-form')` L23; `current === total` = 0 ocurrencias; consume `revealPlayer` de collapse.js |
| `src/main.js` | Boot initBoards + import boards.css | ✓ VERIFIED | L8 import, L25 initBoards() (slot 5); L13 `import './styles/boards.css';` > L12 slides.css |
| `scripts/validate.mjs` | boardscore:unit + 13 checks estáticos | ✓ VERIFIED | 14 checks de fase presentes y ✅ en la re-corrida; los 21 de Phases 1-2 intactos |
| `.planning/.../03-03-UAT.md` | Registro del checkpoint | ✓ VERIFIED | Existe: verificación automatizada 35/35 + 16 pasos `pending-human-device-test` agrupados por los 5 criterios + humo MUS-05; checkpoint auto-aprobado (auto mode) |

### Key Link Verification

| From | To | Via | Status | Details |
| --- | --- | --- | --- | --- |
| `boards.js` | `boardsCore.js` | import de 8 exports | ✓ WIRED | L4-7: `clampSize, sprayDots, normalizePoint, coerceStrokes, debounce, composeGrafiti, composeNote, formatNoteDate` — todos usados |
| `boards.js` | `storage.js` facade | `save('strokes')` / `load` / `save('noteDraft')` / `save('notes')` / `remove` | ✓ WIRED | 2× `save('strokes'`; 0 `localStorage` directo en boards; facade `punk:v1` verificada |
| `boards.js` | `index.html` selectores | getElementById / querySelectorAll | ✓ WIRED | Todos los ids del contrato existen ×1; `#note-list .note-card` ×8 casan con los slots estáticos |
| `slider.js` | `player/collapse.js` | revealPlayer con trigger DOM | ✓ WIRED | Import L5 + llamada condicional L65 (`current === spotifyPos && prev !== spotifyPos`); guard `reveal:spotify-view` ✅ |
| `main.js` | `boards.js` | initBoards() en boot | ✓ WIRED | Import L8 + llamada L25 entre initSlider (L23) e initGate (L27) |
| `main.js` | `boards.css` | import tras slides.css | ✓ WIRED | L13 después de L12 — cascada por orden confirmada |
| `boards.css` (#board-canvas `touch-action: none`) | `slides.css` (#view-container `pan-y`) | intersección MDN | ✓ WIRED | `none` ×1 solo en el canvas; `pan-y` en el contenedor — el swipe sobrevive fuera del canvas |
| `boards.css` (swatches data-color) | `tokens.css` | `var(--punk-red/black/white/gray-light)` | ✓ WIRED | L30-33 pintan por el mismo nombre de token que `tokenColor()` lee con getComputedStyle en boards.js |
| `boards.css` (#clear-overlay fixed) | `index.html` (overlay body-level) | fuera de .view | ✓ WIRED | Overlay HTML entre `</aside>` y el script; CSS `position: fixed; inset: 0; z-index: 90` |
| `index.html` (#board-canvas tabindex=0) | `sliderCore.js` (isTypingTarget) | guard NAV-03 | ✓ WIRED | sliderCore L22 incluye `'CANVAS'` y `'TEXTAREA'`; slider.js L81 consulta `activeElement` |
| `validate.mjs` (boardscore:unit) | `boardsCore.js` | import dinámico en Node | ✓ WIRED | Check ✅ en la re-corrida (el módulo importa limpio sin globals) |

### Requirements Coverage (trazabilidad GRAF/NOTE × REQUIREMENTS.md)

| Requirement | Source Plan | Descripción | Status | Evidence |
| --- | --- | --- | --- | --- |
| GRAF-01 | 02, 03 | Dibujo mouse/touch trazo suave (Pointer Events + cuadráticas) | ✓ SATISFIED (feel → human) | pointer events + setPointerCapture + strokeSegment cuadrático + drawTapDot; `graf:canvas` ✅ |
| GRAF-02 | 02 | Color: 4 swatches punk + input color libre | ✓ SATISFIED | 4 `.swatch data-color` + `#board-color-free type="color"` wired a `colorActual` |
| GRAF-03 | 01, 02 | Grosor 1-30px | ✓ SATISFIED | `min="1" max="30"` + `clampSize` (contrato testeado: 0→1, 31→30, basura→8) |
| GRAF-04 | 02, 03 | Borrador destination-out | ✓ SATISFIED | eraser en strokeSegment/drawTapDot/composeGrafiti con restauración SIEMPRE; check negativo `graf:eraser` ✅ (sin `alpha:false`) |
| GRAF-05 | 02 | Limpiar tras overlay punk (sin confirm() nativo) | ✓ SATISFIED | `#clear-overlay` dialog + abrir/cerrar + focus management; `count('confirm(')===0` re-verificado |
| GRAF-06 | 01, 02 | Undo ≥10 pasos | ✓ SATISFIED | pop + redrawAll replay completo, pila sin cap (≥10 trivial); `graf:undo` ✅ |
| GRAF-07 | 01, 02 | Efecto spray (N puntos por frame, densidad ajustable) | ✓ SATISFIED (visual → human) | `sprayDots` seeded density 5-50, radio size×2.5, dots emitidos persistidos; `graf:spray` ✅ |
| GRAF-08 | 01, 02 | Export PNG fondo compuesto (toBlob + download) | ✓ SATISFIED (descarga → human) | composeGrafiti con bg token + toBlob + createObjectURL + revoke; `graf:export` ✅ |
| GRAF-09 | 02, 03 | devicePixelRatio (nitidez retina) | ✓ SATISFIED (retina real → human) | backing ×dpr + `setTransform` (nunca `ctx.scale` — prohibido por check), ResizeObserver dual |
| GRAF-10 | 01, 02 | Persistencia strokes vectoriales JSON (no dataURLs), recarga al volver | ✓ SATISFIED (F5 → human) | `save('strokes',{v:1,strokes})` + coerceStrokes + re-escritura; coords normalizadas 0..1; 0 toDataURL |
| NOTE-01 | 02 | Texto libre en notas | ✓ SATISFIED | `#note-input` textarea wired (valor restaurado del draft al boot) |
| NOTE-02 | 01, 02 | Auto-guardado con debounce ~500ms | ✓ SATISFIED | `debounce(fn, 500)` con timers inyectados (testeado: 5 llamadas→1 ejecución, cancel); `notes:debounce` ✅ |
| NOTE-03 | 01, 02 | Lista agregar/eliminar con fecha | ✓ SATISFIED | 8 slots estáticos + note-del splice + `formatNoteDate` es-AR (`21/12/2026`) + cap 8 disabled+msg; `notes:list` ✅ |
| NOTE-04 | 01, 02 | Export nota como imagen con fondo | ✓ SATISFIED (descarga → human) | composeNote (papel+fecha+wrapText) + `document.fonts.load` antes de fillText + toBlob; `notes:export` ✅ |

**Cobertura de requisitos: 14/14 SATISFIED — 0 huérfanos, 0 bloqueados.** Los IDs declarados en los frontmatter de los 3 PLAN (03-01: GRAF-03/06/07/08/10 + NOTE-02/03/04; 03-02: los 14; 03-03: GRAF-01/04/09) casan exactamente con los GRAF-01..10 + NOTE-01..04 que el ROADMAP mapea a Phase 3. REQUIREMENTS.md: 14/14 en `[x]` y traceability "Phase 3 | Complete" (verificado hoy por grep: 14 `[x]`, 0 `[ ]`). En REQUIREMENTS.md el único requisito v1 pendiente es EST-03 (Phase 4) — fuera del alcance de esta fase.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
| --- | --- | --- | --- | --- |
| — | — | 0 anti-patterns reales tras el scan | — | — |

Detalle del scan: los hits de "TODO/placeholder" en `index.html` son falsos positivos del español ("limpiar **todo**", "¿BORRÁS **TODO** EL MURO?", "navegás **todo** el regalo") y atributos HTML `placeholder=` funcionales (inputs/textarea), no stubs. El único `=> {}` de boards.js (L321) es el `.catch(() => {})` DOCUMENTADO del `document.fonts.load` (offline → fallback tipográfico, jamás lanza) — el `.then()` posterior hace el trabajo real. `boardsCore.js`, `boards.js`, `boards.css`, `slider.js`, `main.js`: 0 TODO/FIXME/HACK, 0 `return null` de stub, 0 handlers solo-preventDefault. Invariants negativos re-verificados: 0 `toDataURL`, 0 `confirm(`, 0 `localStorage` directo en boards, 0 `ctx.scale(`, 0 `alpha: false`.

### Doc item conocido (NO es code gap)

`03-VALIDATION.md` conserva frontmatter `status: draft / nyquist_compliant: false / wave_0_complete: false`, su Per-Task Verification Map con todas las filas en `⬜ pending` y el Sign-Off sin marcar — desactualizado respecto de la realidad (suite 35/35 en verde, wave 0 cerrado, checkpoint auto-aprobado). Ítem documental de sync, señalado por el orquestador como conocido; **no afecta el código ni el goal**.

### Human Verification Required

Los 7 ítems del frontmatter (agrupados por los 5 Success Criteria del ROADMAP + NAV-03 re + humo MUS-05) corresponden a los 16 pasos de `03-03-UAT.md` — todos `pending-human-device-test`, con resultado esperado definido y checkpoint auto-aprobado en auto mode (`workflow._auto_chain_active=true`). Resumen:

1. **Criterio 1 — Trazo/spray/color/grosor** (pasos 1-4): feel fluido, rocío granulado visible, swatches/color libre/range en vivo.
2. **Criterio 2 — Borrador/overlay/undo mixto** (pasos 5-7): borrado revela carbón, dialog punk sin nativo, 12 undos con borrador que restaura.
3. **Criterio 3 — Export + retina** (paso 8): grafiti-punk.png con fondo carbón; trazo nítido en dpr≥2.
4. **Criterio 4 — Persistencia/corrupto/resize** (pasos 9-11): F5 restaura; basura en `punk:v1:strokes`/`notes` no rompe y se corrige; resize re-dibuja proporcional.
5. **Criterio 5 — Notas** (pasos 12-14): draft a los ~500ms sobrevive F5; 8 slots con fecha y cap; nota-punk.png con Special Elite.
6. **NAV-03 re + touch físico** (paso 15): flechas no navegan con foco en canvas/textarea; dedo dibuja sin scrollear; swipe sobrevive fuera del canvas.
7. **MUS-05 humo extendido + consola limpia** (paso 16): 6 vistas con audio intacto; TABLERO no expande el player, vista 5 sí; un solo iframe.

**Cómo ejecutar:** `npm run dev` → http://localhost:5173 con internet; marcar ✅/❌ + notas directamente sobre `03-03-UAT.md` (instrucciones de registro incluidas en el archivo).

### Gaps Summary

**Ningún gap automatizable.** Los 8 must-haves consolidados están VERIFIED a los 3 niveles (existencia, sustancia, wiring); los 11 key links están WIRED; los 14 requisitos GRAF/NOTE están SATISFIED con evidencia de código real (sin stubs); la suite Nyquist re-corrida independiente da `35 ok · 0 pendientes · 0 fallas` (exit 0, quick y full con build); los 7 commits de la fase existen en git log (`60d8425`, `69490f9`, `f2cfcee`, `2717b8d`, `593081a`, `f0392fe`, `dfbc73c`); el bundle singlefile conserva la vista 6, el CSS del tablero y todo el wiring. Lo único pendiente es la confirmación sensorial en dispositivo (7 ítems agrupados de los 16 pasos del UAT), que por naturaleza no es verificable programáticamente → **status: human_needed**, no gaps_found.

---

_Verified: 2026-12-21T19:11:20-05:00_
_Verifier: Claude (gsd-verifier)_
