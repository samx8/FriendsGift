---
phase: 03-tableros-grafiti-notas
plan: 02
subsystem: boards
tags: [canvas, pointer-events, devicepixelratio, resizeobserver, spray-determinista, destination-out, toBlob, debounce, slots-estaticos, swap-atomico, validate-nyquist]

# Dependency graph
requires:
  - phase: 03-tableros-grafiti-notas (03-01)
    provides: boardsCore.js con 9 exports puros GREEN (clampSize/sprayDots/normalizePoint/coerceStrokes/debounce/wrapText/composeGrafiti/composeNote/formatNoteDate) + 13 checks estáticos needsFiles-gated en validate.mjs + facade storage punk:v1:*
  - phase: 02-sliders
    provides: slider.js con revealPlayer + guard de swipe (closest canvas/textarea) + isTypingTarget que ya cubre CANVAS/TEXTAREA
provides:
  - "index.html — sexta vista TABLEROS (tabs GRAFITI|NOTAS toggle-only aria-pressed, toolbar completa, canvas tabindex=0 role=img, panel notas con 8 slots estáticos) + #clear-overlay punk a nivel body + labels 'N de 6' ×6 + 6º dot + counter '1/6'"
  - "src/views/boards/boards.js — initBoards() COMPLETO: tabs toggle-only, canvas Pointer Events (setPointerCapture + rect por evento + isPrimary + tap=punto), dpr via setTransform + UN ResizeObserver, suavizado cuadrático, spray con radio size*2.5 y densidad 5-50, borrador destination-out restaurado, undo pop+replay, overlay punk con focus management, export PNG compuesto (toBlob+objectURL), persistencia vectorial coercida con re-escritura, draft debounced 500ms, 8 slots con fecha es-AR, export nota con document.fonts.load"
  - "src/views/slider.js — trigger del revealPlayer DERIVADO DEL DOM (findIndex de #playlist-form), jamás posicional — el tablero NO revela el player"
  - "scripts/validate.mjs — swap ATÓMICO y FORTALECIDO 5→6 en views:slider + nav02:dots + aria:carousel (6 EXACTO)"
  - "src/main.js — boot initBoards() entre initSlider() e initGate()"
affects: [03-03-PLAN (boards.css alimenta graf:canvas + checkpoint humano de fase), mark-complete de GRAF-01..10/NOTE-01..04, REQUIREMENTS.md]

# Tech tracking
tech-stack:
  added: [] # cero dependencias nuevas — todo API de plataforma (Canvas 2D, Pointer Events, ResizeObserver, toBlob, FontFaceSet.load)
  patterns: ["canvas transparente sobre fondo CSS (alpha DEFAULT) + borrador destination-out", "backing store × devicePixelRatio con setTransform (nunca scale acumulativo)", "UN ResizeObserver para reveal-de-vista-oculta Y resize de ventana", "coords de puntero SIEMPRE getBoundingClientRect por evento", "persistencia SOLO en pointerup/undo/clear (jamás por move)", "swap atómico de checks con el HTML que los activa (patrón Phase 2)", "trigger de reveal derivado del DOM (findIndex), sin posición ni constante congelada"]

key-files:
  created:
    - src/views/boards/boards.js
  modified:
    - index.html
    - scripts/validate.mjs
    - src/views/slider.js
    - src/main.js

key-decisions:
  - "Swap 5→6 en UN solo commit con el HTML (f2cfcee: index.html + validate.mjs + slider.js) — la suite jamás estuvo roja: los 3 checks fortalecidos (views:slider, nav02:dots, aria:carousel — 6 EXACTO, no >=) quedaron verdes en el mismo borde"
  - "Trigger del revealPlayer derivado del DOM: views.findIndex(v => v.querySelector('#playlist-form')) + 1 — con 6 vistas el trigger posicional viejo habría revelado el player al ENTRAR AL TABLERO (riesgo #1 de la fase, regresión R2/MUS-05); spotifyPos=0 si el form no existe → nunca dispara"
  - "initNotas implementado COMPLETO en la misma tarea que nace boards.js (regla needsFiles del plan): notes:board/debounce/list/export + reveal:spotify-view corren en ese borde y exigen el comportamiento real — 12 checks pasaron a ✅ al primer corrida"
  - "Tabs GRAFITI|NOTAS como 2 botones toggle-only con aria-pressed (decisión de research: NO el patrón APG tabs completo que duplicaría el guard de teclado del slider)"
  - "El canvas de export se crea con createElement y JAMÁS se agrega al documento (mus05-safe); export PNG con fondo compuesto --punk-charcoal y cap dpr 3 (iOS ~16.7M px)"
  - "requirements GRAF-*/NOTE-* SIN mark-complete aún: el wiring existe y sus 11 checks estáticos están ✅, pero graf:canvas espera boards.css de 03-03 y el checkpoint humano de fase cierra — mark-complete al cerrar 03-03 (anti false-completion, patrón 03-01/02-01)"

patterns-established:
  - "Swap atómico extendido: TRES checks contaban 5 (views:slider + nav02:dots + aria:carousel) — los tres se fortalecen a 6 EXACTO en la misma tarea del HTML"
  - "Vista Spotify derivada del DOM (contiene #playlist-form) — sin comparación contra total"
  - "Overlay punk a nivel body (hermano posterior de .player-layer): los position:fixed dentro de .view se comportan mal mientras la animación glitch aplica transform al ancestro"
  - "tokenColor(name) = getComputedStyle UNA vez a nivel de módulo — tokens.css única fuente de verdad para el canvas (que no resuelve var())"

requirements-completed: [] # El plan lista GRAF-01..10 + NOTE-01..04 como targets: el wiring y 11 checks estáticos quedaron ✅ en este plan, pero graf:canvas espera boards.css (03-03) y el mark-complete se hace al cerrar la fase 03-03 (decisión anti false-completion, instrucción del orquestador)

# Metrics
duration: 2 min
completed: 2026-12-21
---

# Phase 3 Plan 02: Tableros — Wave 1 (HTML vista 6 + swap atómico + wiring grafiti/notas) Summary

**Sexta vista TABLEROS con grafiti y notas completamente cableados (Pointer Events suavizado, spray determinista, borrador, undo, overlay punk, export PNG, persistencia vectorial coercida, draft debounced, 8 slots) + swap atómico 5→6 del contrato del validador + reveal del player derivado del DOM — suite 34 ok · 1 pendiente · 0 fallas, jamás roja.**

## Performance

- **Duration:** 2 min
- **Started:** 2026-12-21T18:47:56Z
- **Completed:** 2026-12-21T18:50:11Z
- **Tasks:** 3
- **Files modified:** 5 (1 created + 4 modified)

## Accomplishments

- El carrusel tiene 6 vistas APG reales: sexta vista TABLEROS con tabs GRAFITI|NOTAS toggle-only (aria-pressed + hidden, cero DOM generado), toolbar punk completa (4 swatches + color libre + grosor 1-30 + densidad 5-50 + 3 tools + undo/clear/export), canvas tabindex="0" role="img" (click → foco → guard NAV-03 aplica mientras se dibuja), panel notas con textarea + 8 slots estáticos con fecha — y el overlay punk de limpieza a NIVEL DE BODY (hermano posterior de .player-layer, orden mus05 intacto)
- El riesgo #1 de la fase eliminado: el trigger del revealPlayer ahora DERIVA la vista Spotify del DOM (`views.findIndex(v => v.querySelector('#playlist-form')) + 1`) — entrar al tablero ya no puede revelar el player de Spotify; el guard `reveal:spotify-view` quedó ✅
- Contrato del validador fortalecido ATÓMICAMENTE con el HTML: views:slider + nav02:dots + aria:carousel ahora exigen 6 EXACTO (secciones, dots, labels "N de 6", counter) — un único commit con los 3 archivos, suite verde en todo momento
- boards.js COMPLETO en una sola tarea (regla needsFiles): dibujo Pointer Events con setPointerCapture + suavizado cuadrático por punto medio + tap=punto, spray con radio size*2.5 y dots EMITIDOS persistidos (replay determinista), borrador destination-out restaurado a source-over, undo pop+replay sin cap, limpiar SOLO tras overlay punk con focus management, export PNG con fondo compuesto, persistencia vectorial via facade con coerceStrokes + re-escritura de clave corregida, draft de notas debounced 500ms que sobrevive F5, cap MAX_NOTES=8 con disabled nativo + msg punk, export de nota con document.fonts.load antes de dibujar
- Boot vivo: initBoards() montado en main.js entre initSlider() e initGate(); build singlefile en verde (dist 33.36 kB — la vista 6 + overlay + wiring sobreviven el inlineado)

## Task Commits

Cada task fue commiteada atómicamente:

1. **Task 1: HTML sexta vista + overlay + swap ATÓMICO 5→6 + fix revealPlayer** - `f2cfcee` (feat)
2. **Task 2: boards.js COMPLETO — wiring GRAFITI + NOTAS en la misma tarea** - `2717b8d` (feat)
3. **Task 3: main.js — boot initBoards entre initSlider e initGate** - `593081a` (feat)

## Files Created/Modified

- `index.html` - Sexta vista data-view="6" TABLEROS (tabs + toolbar + canvas tabindex=0 + panel notas con 8 .note-card) + #clear-overlay a nivel body + labels "N de 6" ×6 + 6º dot + counter "1/6" (comentario del carrusel actualizado a 6 vistas)
- `src/views/boards/boards.js` - NUEVO: initBoards() → initTabs + initGrafiti + initNotas — TODO el wiring del tablero (~330 líneas, toggle-only, sin tocar .player-layer)
- `scripts/validate.mjs` - Swap 5→6 FORTALECIDO en EXACTAMENTE 3 checks: views:slider (6 secciones + 6 dots), nav02:dots (6 "Ir al slide"), aria:carousel (6 roledescription + loop [1..6] con "de 6") — ningún otro check tocado
- `src/views/slider.js` - total derivado del DOM sin número congelado + spotifyPos via findIndex('#playlist-form') + trigger `current === spotifyPos` (el literal posicional viejo: 0 ocurrencias, comentarios incluidos)
- `src/main.js` - import initBoards + boot en slot 5 (después de initSlider, antes de initGate), comentario del gate renumerado a 6)

## Decisions Made

- Swap atómico en un solo commit (HTML + validate.mjs + slider.js en `f2cfcee`) — verificación al momento: 22 ok · 13 pendientes · 0 fallas, MISMO conteo que al arrancar (ningún check nuevo en verde, ninguno rojo)
- initNotas COMPLETO en Task 2 (no stub): los checks notes:* y reveal:spotify-view tienen boards.js en needsFiles → al nacer el archivo corren y exigen comportamiento real; 12 checks pasaron a ✅ en la primera corrida sin ningún auto-fix
- Colores del canvas leídos UNA vez via getComputedStyle (tokenColor a nivel de módulo, 1 ocurrencia) — EST-01 intacta
- El borrador usa contexto con alpha DEFAULT (transparencia para destination-out revelando el fondo CSS) — la "optimización" opaca queda prosrita por el check negativo graf:eraser

## Deviations from Plan

### Auto-fixed Issues

**1. [In-scope] Comentario del carrusel en index.html actualizado a "6 vistas"**
- **Found during:** Task 1
- **Issue:** El comentario de cabecera de #view-container decía "El carrusel APG de 5 vistas" — mentiría con 6 vistas (no listado entre los 5 edits quirúrgicos de labels del plan)
- **Fix:** 1 línea de comentario actualizada a "6 vistas" (mismo archivo, mismo alcance conceptual que los labels; ningún check lo grepea)
- **Files modified:** index.html
- **Verification:** suite verde (22 ok · 13 pendientes · 0 fallas al cierre de Task 1)
- **Committed in:** f2cfcee (Task 1 commit)

---

**Total deviations:** 1 menor (consistencia de comentario, dentro del alcance del archivo de Task 1).
**Impact on plan:** Ninguno — el resto se ejecutó verbatim del plan; ningún auto-fix de código fue necesario.

## Issues Encountered

None — ejecución limpia: `npm run validate` exit 0 en los 3 bordes (Task 1: 22 ok · 13 pendientes · 0 fallas; Task 2: 34 ok · 1 pendiente · 0 fallas; Task 3: 34 ok · 1 pendiente · 0 fallas con build full). Grep de invariants en boards.js: `.scale(dpr`/`alpha:false`/`alpha: false`/`offsetX`/`toDataURL`/`confirm(`/`appendChild(`/`removeChild(`/`innerHTML`/`.destroy(`/`import(` = 0 ocurrencias cada uno; `getComputedStyle` = 1 (solo tokenColor); `querySelectorAll('#note-list .note-card')` = 1.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- **03-03 (Wave 2) puede arrancar ya:** solo falta `src/styles/boards.css` para poner graf:canvas en ✅ (touch-action: none en #board-canvas + aspect-ratio — la única ⏭ de la suite) + su checkpoint humano de fase (feel del trazo, spray visual, retina, touch, downloads, resize, persistencia con corrupto, overlay, undo real, teclado, humo MUS-05 con 6 vistas)
- **Suite:** 34 ok · 1 pendiente · 0 fallas (35 checks totales) — el semáforo quedó como el plan esperaba EXACTO
- **Mark-complete de GRAF-01..10/NOTE-01..04:** diferido al cierre de 03-03 (instrucción del orquestador + anti false-completion)
- **Estado del artefacto:** el wiring ya responde a todos los ids que boards.css necesitará (board-canvas, swatches, toolbar, note-card, clear-overlay con is-open) — 03-03 es solo estética + checkpoint

## Self-Check: PASSED

- [x] `src/views/boards/boards.js` existe en disco (creado, export initBoards + initTabs/initGrafiti/initNotas)
- [x] Commits `f2cfcee`, `2717b8d`, `593081a` existen — verificados en git log (3 commits 03-02)
- [x] `npm run validate` → exit 0, salida EXACTA `VALIDACIÓN: 34 ok · 1 pendientes · 0 fallas` con la única ⏭ = graf:canvas (falta src/styles/boards.css)
- [x] index.html: data-view="6" ×1, aria-label="6 de 6", canvas tabindex="0", #clear-overlay role="dialog" aria-modal="true" + clear-yes/no, note-input, 8 note-card, 4 swatch data-color, 6 nav-dot, 6 "Ir al slide", 6 roledescription, 6 labels "N de 6", counter 1/6; orden main→</main→aside intacto y overlay entre </aside> y el script de Spotify
- [x] slider.js: findIndex + '#playlist-form' + spotifyPos presentes; `current === total` = 0 ocurrencias
- [x] validate.mjs: git diff muestra SOLO los 3 bloques swapped (views:slider, nav02:dots, aria:carousel)
- [x] Invariants mus05 + negativos: 0 ocurrencias de los literales prosritos en TODO src/ (suite ✅: mus05, graf:eraser, graf:overlay, graf:persist)

---
*Phase: 03-tableros-grafiti-notas*
*Completed: 2026-12-21*
