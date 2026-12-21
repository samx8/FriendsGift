---
phase: 03-tableros-grafiti-notas
plan: 01
subsystem: boards
tags: [canvas, pointer-events, spray-determinista, strokes-vectoriales, debounce, wrap-text, validate-nyquist]

# Dependency graph
requires:
  - phase: 01-fundaciones
    provides: facade de storage punk:v1:* (src/storage.js) y contrato validate.mjs (helpers check/read/count/srcJs + needsFiles gating)
  - phase: 02-sliders
    provides: patrón módulo-puro-importable-en-Node (sliderCore) + check slidercore:unit como modelo de estilo
provides:
  - "src/views/boards/boardsCore.js — 9 exports puros: clampSize, sprayDots (rng inyectable, uniforme-en-área via sqrt), normalizePoint, coerceStrokes (shape {v:1, strokes[]} a prueba de corrupto con flag changed), debounce (timers inyectados + cancel), wrapText (measure inyectado), composeGrafiti (fillRect-primero + eraser destination-out restaurado), composeNote, formatNoteDate (es-AR)"
  - "Modelo de trazos DECIDIDO y testeado ANTES del draw loop (requisito literal del ROADMAP): coordenadas normalizadas 0..1, modes brush|spray|eraser, spray persiste dots emitidos"
  - "14 checks Nyquist anclados en scripts/validate.mjs: boardscore:unit (GREEN) + 13 estáticos needsFiles-gated (PENDING hasta 03-02/03-03), incl. 3 negativos (toDataURL/confirm()/alpha:false prohibidos) y guard reveal:spotify-view"
affects: [03-02-PLAN (wiring boards.js consume los 9 exports + los checks estáticos se vuelven verdes), 03-03-PLAN (boards.css alimenta graf:canvas), requisitos GRAF-01..10/NOTE-01..04]

# Tech tracking
tech-stack:
  added: [] # cero dependencias nuevas — todo API de plataforma + node:assert
  patterns: ["módulo puro importable desde Node con top-level libre de globals del browser (contrato mus04, patrón sliderCore)", "TDD con needsFiles: RED = check unit anclado PENDING (suite verde), GREEN = módulo", "ctx-stub grabador para testear composiciones canvas en Node (rec de llamadas + gco history via Object.defineProperty)", "coerción de shape con flag changed → re-escritura de clave corregida (patrón service.js de Phase 1)"]

key-files:
  created:
    - src/views/boards/boardsCore.js
  modified:
    - scripts/validate.mjs

key-decisions:
  - "Modelo de trazos fijado como código testeado en Wave 0 (no parche): { v: 1, strokes: [{ mode, color, size, density?, points: [[nx,ny]…] }] } con coordenadas normalizadas 0..1 — spray persiste dots EMITIDOS (replay determinista), eraser es un stroke más (undo = replay en orden)"
  - "requirements GRAF-03/06/07/08/10 + NOTE-02/03/04 NO marcados completos en REQUIREMENTS.md: este plan (Wave 0) fija el CONTRATO (unit en verde + 13 checks estáticos en ⏭ PENDING); las features de usuario las entregan 03-02/03-03 — el mark-complete se hace al cerrar esos planes (marcarlos ahora sería trazar false-completion, patrón 02-01)"
  - "Gating needsFiles diseñado para que notes:board NO corra hoy (index.html existe pero el textarea no): gateado a index.html + boards.js — la suite jamás queda roja en ningún borde de tarea"

patterns-established:
  - "RED needsFiles-gated: check unit PENDING hasta que el módulo puro exista (suite nunca roja); commit test antes de commit feat"
  - "ctx-stub grabador: rec de llamadas + globalCompositeOperation como historial definido con Object.defineProperty — patrone reproducible para testear canvas en Node"
  - "Negativos Nyquist: count('toDataURL')===0, count('confirm(')===0, alpha:false prohibido, .scale(dpr) prohibido — en validate.mjs (fuera del grep de src/ los literales son seguros)"

requirements-completed: [] # GRAF-03/06/07/08/10 + NOTE-02/03/04 figuran en el frontmatter del PLAN como targets, pero las features de usuario (wiring) las entregan 03-02/03-03 — ver "Deviations" y "Next Phase Readiness"

# Metrics
duration: 2 min
completed: 2026-12-21
---

# Phase 3 Plan 01: Tableros — Wave 0 (contrato antes del wiring) Summary

**boardsCore.js: 9 funciones puras del tablero en GREEN (spray determinista seeded, coerción de strokes a prueba de corrupto, debounce inyectable, composiciones de export con ctx-stub) + 14 checks Nyquist anclados en validate.mjs — suite 22 ok · 13 pendientes · 0 fallas, jamás roja.**

## Performance

- **Duration:** 2 min
- **Started:** 2026-12-21T18:38:06-05:00
- **Completed:** 2026-12-21T18:43:41-05:00
- **Tasks:** 2
- **Files modified:** 2 (1 created + 1 extended)

## Accomplishments
- Modelo de trazos vectoriales decidido ANTES del draw loop (requisito literal del ROADMAP) y fijado como código testeado: coordenadas normalizadas 0..1 + modes brush|spray|eraser + spray que persiste los dots EMITIDOS (replay determinista en undo/resize/export)
- boardsCore.js GREEN en el primer corrida (código verbatim del plan, pre-verificado en sandbox por el checker): sprayDots seeded determinista uniforme-en-área, coerceStrokes que jamás lanza y filtra/clampea basura con flag changed, debounce con timers inyectados, wrapText con corte duro, composeGrafiti (fillRect ANTES del replay + eraser destination-out SIEMPRE restaurado), composeNote, formatNoteDate es-AR
- Andamiaje Nyquist completo de Phase 3 anclado: 14 checks nuevos (boardscore:unit ✅ + 13 estáticos ⏭ PENDING incl. los 3 NEGATIVOS críticos toDataURL/confirm()/alpha:false y el guard de regresión reveal:spotify-view) — los 21 checks existentes quedaron byte a byte intactos (git diff: 283 additions, 0 deletions)

## Task Commits

Cada task fue commiteada atómicamente:

1. **Task 1: validate.mjs — boardscore:unit (RED anclado via needsFiles) + 13 checks estáticos PENDING** - `60d8425` (test)
2. **Task 2: boardsCore.js — módulo puro GREEN (9 exports, modelo de trazos normalizados)** - `69490f9` (feat)

_Nota TDD: RED = check unit anclado PENDING (commit test); GREEN = módulo verbatim (commit feat) — patrón 02-01 de Phase 2._

## Files Created/Modified
- `src/views/boards/boardsCore.js` - NÚCLEO PURO del tablero: clampSize (1..30, null/no-numérico→8), normalizePoint (clamp 0..1, dims 0→[0,0]), sprayDots (density puntos uniformes en área, rng inyectable), coerceStrokes (cualquier basura→{strokes, changed}, density SOLO en spray clamp 5..50 default 24), debounce (trailing, timers inyectados, cancel), wrapText (palabras completas + corte duro + \n), composeGrafiti (bg→fillRect primero; bg null→sin fillRect; eraser→destination-out restaurado a source-over), composeNote (papel+fecha+líneas envueltas), formatNoteDate (dd/mm/yyyy es-AR, basura→''). Top-level 100% libre de globals del browser (contrato mus04)
- `scripts/validate.mjs` - +283 líneas: sección "Phase 3: Tableros" con helper boardsJs(), check boardscore:unit (import dinámico del módulo puro, ~70 asserts) y 13 checks estáticos needsFiles-gated (graf:canvas/tools/eraser/overlay/undo/spray/export/persist, notes:board/debounce/list/export, reveal:spotify-view) — todos ⏭ PENDING hasta que 03-02/03-03 creen sus artefactos

## Decisions Made
- Modelo de trazos fijado en Wave 0 como el plan exige (el ROADMAP lo pedía LITERALMENTE antes del draw loop): shape `{ v: 1, strokes: [...] }` con puntos normalizados 0..1, density SOLO en spray (clamp 5..50, default 24), eraser ignorando color
- Guard nullish PRIMERO en clampSize (null/undefined→8 ANTES de Number(), que convertiría null en 0 y daría clamp 1) — corrección del checker ya integrada en el código verbatim
- asserts de coerción apuntan a coer.strokes[1] (tras descartar el eraser inválido el output preserva orden: [brush30, brushClamped, spray]) — jamás reordenar el output (rompería la semántica de replay del eraser)
- requirements NO marcados completos (anti false-completion): ver Deviations

## Deviations from Plan

None - plan executed exactly as written. (Los checks y el módulo se ejecutaron verbatim de los bloques corregidos por el checker — boardscore:unit pasó GREEN en el primer corrida, sin ningún auto-fix.)

**Nota de trazabilidad (decisión de proceso, no desviación):** `requirements mark-complete` OMITIDO a propósito. Los requisitos GRAF-03/06/07/08/10 + NOTE-02/03/04 tienen su unit GREEN o su check estático ⏭ PENDING, pero la feature de usuario (wiring en boards.js, HTML, CSS) no existe todavía. Marcarlos hoy sería false-completion (anti-patrón documentado en STATE.md de Phase 2). El executor de 03-02 hace el mark-complete de los GRAF/NOTE cuando sus checks pasen a ✅.

## Issues Encountered
None — ejecución limpia: dos corridas de `node scripts/validate.mjs` (21·14→22·13, ambas exit 0) + `npm run validate` completo (build + suite, exit 0). Grep de invariants en boardsCore.js: window/document/localStorage/confirm(/toDataURL/innerHTML/appendChild(/removeChild(/import(/.destroy(/alpha:false = 0 ocurrencias cada uno.

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- **03-02 (Wave 1) puede arrancar ya:** consume los 9 exports de boardsCore.js (interfaces firmadas y testeadas) y al crear boards.js/index.html vista-6 pondrá en verde los 13 checks estáticos — INCLUYE el swap ATÓMICO 5→6 (views:slider + nav02:dots + aria:carousel) y el fix del trigger revealPlayer (derivar la vista Spotify del DOM via #playlist-form) que activa el guard reveal:spotify-view
- **Suite:** 22 ok · 13 pendientes · 0 fallas (35 checks totales) — semáforo estable: cada artefacto de 03-02/03-03 pone su check en verde al nacer
- **Pendiente manual (checklist de fase, 03-03):** feel del trazo, spray visual, retina, touch, download PNG, resize, persistencia con corrupto, overlay, undo real, teclado, humo MUS-05 con 6 vistas

## Self-Check: PASSED

- [x] `src/views/boards/boardsCore.js` existe en disco (creado, 9 `export function` verificados por grep)
- [x] `scripts/validate.mjs` contiene los 14 checks nuevos (grep: boardscore:unit L359, graf:* L524+, notes:* L596+, reveal:spotify-view L631)
- [x] Commit `60d8425` existe (test 03-01) y commit `69490f9` existe (feat 03-01) — verificados en git log
- [x] `node scripts/validate.mjs` → exit 0, salida EXACTA `VALIDACIÓN: 22 ok · 13 pendientes · 0 fallas` con `✅ boardscore:unit`
- [x] `npm run validate` → exit 0 (build + suite completa)
- [x] Invariants mus05 + negativos: 0 ocurrencias de los literales prohibidos en src/ (incluyendo el archivo nuevo)

---
*Phase: 03-tableros-grafiti-notas*
*Completed: 2026-12-21*
