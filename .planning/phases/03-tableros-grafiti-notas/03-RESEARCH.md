# Phase 3: Tableros — Grafiti + Notas — Research

**Researched:** 2026-12-21
**Domain:** Canvas 2D (dibujo Pointer Events + suavizado cuadrático + spray + borrador destination-out + undo por pila de strokes) y notas con auto-guardado debounce — sobre el shell SPA vanilla de Phases 1-2, con persistencia vectorial en localStorage via la facade `punk:v1:*` y el contrato del validador `scripts/validate.mjs`
**Confidence:** ALTA (MDN touch-action re-fetch HOY, act. 2026-04 · MDN Optimizing canvas re-fetch HOY, act. 2026-12-13 · MDN ResizeObserver re-fetch HOY · MDN FontFaceSet.load re-fetch HOY, act. 2026-06 · código real de Phases 1-2 leído completo, incl. validate.mjs línea por línea)

## Summary

Phase 3 agrega la sexta vista del carrusel APG: el tablero donde el receptor deja su marca — **grafiti** (dibujo con pincel suavizado por curvas cuadráticas, efecto spray de puntos aleatorios, colores punk + selector libre, grosor 1-30px, borrador `destination-out`, undo por pila de strokes vectoriales, limpiar con overlay punk, export PNG con fondo compuesto, escala por devicePixelRatio) y **notas** (texto libre con auto-guardado debounce ~500ms, lista agregar/eliminar con fecha, export a imagen). Todo el dominio son **features de plataforma estables** (Canvas 2D, Pointer Events, `toBlob`, `ResizeObserver`, `document.fonts.load`): **cero dependencias nuevas** — el stack de Phase 1 queda intacto y la research de proyecto ya resolvió las decisiones estructurales (trazos vectoriales KB, NUNCA dataURLs; facade única; overlay punk en vez de `confirm()`).

El riesgo #1 de esta fase NO es el canvas — es la **regresión en el contrato del validador**: los checks `views:slider` y `aria:carousel` aserten EXACTAMENTE 5 secciones/dots/labels "N de 5" (verificados línea por línea en validate.mjs), y además `slider.js:61` dispara `revealPlayer()` cuando `current === total` — con 6 vistas, entrar al tablero REVELARÍA el player de Spotify (bug de regresión sobre MUS-05/reveal). Ambos checks y el trigger del reveal deben actualizarse **atómicamente en la misma tarea** que agrega la sexta vista, fortaleciendo (nunca debilitando) — el mismo patrón de swap que Phase 2 ejecutó con `views:placeholder→views:slider`. La segunda decisión estructural: **el modelo de datos de trazos se escribe ANTES del draw loop** (requisito literal del ROADMAP) — coordenadas normalizadas 0..1 + `mode: brush|spray|eraser` + los puntos del spray EMITIDOS se persisten tal cual (replay determinista: undo, resize y export redibujan idéntico).

**Primary recommendation:** Dos módulos siguiendo el patrón `sliderCore`/`slider` de Phase 2 — `src/views/boards/boardsCore.js` (puro, testeable en Node: matemática del spray con RNG inyectable, coerción del shape de strokes, debounce con timer inyectado, wrapText con measure inyectado, composición de export con ctx-stub) + `src/views/boards/boards.js` (wiring DOM toggle-only: canvas Pointer Events, tabs pincel/spray/borrador, undo, overlay, notas con slots estáticos, exports) — una **sexta vista con tabs internos** (GRAFITI | NOTAS), canvas transparente sobre fondo CSS punk, `touch-action: none` solo en el canvas (la intersección touch-action confirmada hoy en MDN lo hace compatible con el `pan-y` del contenedor), `ResizeObserver` para dimensionar/redibujar (el canvas vive en una vista `hidden` que arranca en tamaño 0), y 11-12 checks nuevos en validate.mjs gated con needsFiles (suite nunca roja).

## Restricciones de la Fase (heredadas — no existe CONTEXT.md)

> No hubo `/gsd-discuss-phase` para esta fase (confirmado: `has_context: false`). Estas restricciones vienen del orquestador, de STATE.md (decisiones de Phases 1-2) y del código real — el planner DEBE honrarlas:

1. **R1-R3 intocables:** el player vive en `.player-layer` fuera de `#view-container`; el JS del tablero NUNCA toca ese subárbol ni genera marcado (prohibiciones del grep mus05 sobre todo `src/**/*.js`: `innerHTML`, `appendChild(`, `removeChild(`, `.destroy(`, `import(` — verificar: `createElement(` NO está prohibido y es necesario para el canvas de export, que jamás se agrega al documento).
2. **HTML estático + toggles:** la lista de notas NO se genera por JS — patrón slots-estáticos idéntico al de las 6 `.photo-card` de Phase 2 (JS solo `textContent`/`setAttribute`/toggle `hidden`). El overlay de limpiar es HTML estático oculto que se alterna con clase.
3. **El contrato validate.mjs:** 21 checks en verde HOY (`21 ok · 0 pendientes · 0 fallas`). Los checks nuevos van gated con `needsFiles` → PENDING hasta que los artefactos existan (la suite jamás queda roja); los dos checks que cuentan 5 (`views:slider`, `aria:carousel`) se actualizan a 6 EN LA MISMA tarea que cambia el HTML; jamás debilitar ningún check existente.
4. **Sin `confirm()`/`alert()` nativos** (GRAF-05 + Out of Scope de REQUIREMENTS): overlay punk propio.
5. **Persistencia via facade única** (`src/storage.js`): claves `punk:v1:strokes`, `punk:v1:notes`, `punk:v1:noteDraft`. Trazos vectoriales JSON — **dataURLs PROHIBIDOS** (Pitfall 4 de la research de proyecto: explota la cuota ~5MB). La facade ya degrada JSON corrupto → fallback y quota → false; encima se agrega coerción de shape (patrón `service.js` de Phase 1: clave corrupta → fallback Y re-escrita corregida).
6. **Keyboard guard ya escrito para esta fase:** `isTypingTarget` (`sliderCore.js:18`) incluye `'CANVAS'` y `'TEXTAREA'` — el wiring del tablero solo debe HACER QUE APLIQUE: el canvas necesita `tabindex="0"` para recibir foco al click (sin tabindex, `activeElement` queda en body y las flechas navegarían slides mientras se dibuja).
7. **touch-action quirúrgico:** `#view-container` tiene `touch-action: pan-y` (slides.css:6); el canvas necesita su propia regla `touch-action: none` — verificado HOY en MDN: el navegador **intersecta** los valores del elemento tocado y sus ancestros → canvas `none` dentro de contenedor `pan-y` = dibujar funciona y el scroll de página sobrevive fuera del canvas.
8. **El guard de swipe ya ignora el canvas y el textarea:** `slider.js:87` hace `e.target.closest('button, a, input, textarea, select, canvas')` → return. El dibujo no dispara swipes. Nada que cambiar, solo no romperlo.
9. **Presupuesto de performance de Phase 1:** solo se animan `transform`/`opacity`; colores/fuentes SOLO via `var(--punk-*)`/`var(--font-*)`; texturas 100% CSS (el check `est02` cuenta 0 imágenes en src/ — el fondo del export se compone con `fillRect` de color, sin assets).
10. **Fondo del tablero = CSS, canvas transparente:** el eraser `destination-out` borra hacia transparente para revelar el fondo CSS — por eso el contexto se crea con alpha DEFAULT (la optimización `getContext('2d', { alpha: false })` de MDN está PROHIBIDA aquí: sobre canvas opaco el borrador revelaría negro).
11. **Entrega `file://`:** solo imports estáticos; `toBlob` + `URL.createObjectURL` + `<a download>` funcionan bajo `file://` (README del plugin verificado en Phase 1). Descarga en iOS Safari es errática con `download` — aceptable, queda para el test de dispositivo (Phase 4).

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| GRAF-01 | Dibujar con mouse/touch, trazo suave (Canvas 2D + Pointer Events + curvas cuadráticas) | Patrón 4: `pointerdown/move/up` + `setPointerCapture(e.pointerId)` + coordenadas via `getBoundingClientRect()` POR evento (no offsetX); suavizado por punto medio (`quadraticCurveTo(prev, midpoint(prev,curr))`, patrón estándar MDN); `lineCap/lineJoin: round`; tap sin movimiento → punto (arc). `touch-action:none` + intersección MDN verificada hoy |
| GRAF-02 | Color: swatches punk rojo/negro/blanco/gris + `<input type="color">` libre | 4 botones swatch con clases pintadas via tokens (`background: var(--punk-red)` etc.) + un `<input type="color">`; los VALORES hex para `ctx.fillStyle` se leen de tokens.css con `getComputedStyle(document.documentElement).getPropertyValue('--punk-red')` al init (tokens siguen siendo única fuente de verdad — canvas no resuelve `var()`); el input libre entrega hex directo |
| GRAF-03 | Grosor 1-30px | `<input type="range" min="1" max="30">` + label con valor vivo (`textContent`); clamp puro `clampSize(n)` testeado en boardsCore (coerción del shape también clampea al recargar) |
| GRAF-04 | Borrador via `destination-out` | `ctx.globalCompositeOperation = 'destination-out'` para el modo eraser; el trazo eraser se GUARDA como stroke `{mode:'eraser'}` para que undo lo revierta al replay (el orden del array preserva qué borró a quién); PROHIBIDO `alpha:false` en el contexto |
| GRAF-05 | Limpiar todo tras overlay punk (sin `confirm()` nativo) | `#clear-overlay` estático a nivel body (hermano post-`.player-layer` — el orden del check mus05 queda intacto) con `role="dialog"`/`aria-modal`, botones sí/no; toggle-only con clase; FocusManagement mínimo (focus al abrir, devolver al cerrar). Check negativo: `count('confirm(') === 0` en src/ |
| GRAF-06 | Undo ≥10 pasos (pila de strokes, redibujado) | `strokes.pop()` + `redrawAll()` (clearRect + replay en orden); la pila es el mismo array persistido — sin cap necesario (strokes KB), ≥10 trivial; unit: 12 strokes → undo×2 → replay con 10. Sin snapshots PNG (memoria/cuota) |
| GRAF-07 | Efecto spray (N puntos aleatorios en radio por frame; densidad ajustable) | `sprayDots(x, y, radius, density, rng)` PURO con rng inyectable (seeded en test → determinismo/bounds/count asertados); emisión por `pointermove` (los dots EMITIDOS se acumulan en `stroke.points` → replay determinista en undo/resize/export); radio ligado al grosor (`radius = size * k`); control de densidad dedicado (range) |
| GRAF-08 | Export PNG con fondo compuesto (`toBlob` + `<a download>`) | Composición PURO con ctx-stub: `composeGrafiti(ctx, strokes, {w, h, bg})` = `fillRect` fondo + replay de strokes → después `canvas.toBlob` → `URL.createObjectURL` → `<a download="grafiti-punk.png">` → `revokeObjectURL`. Canvas de export a resolución backing-store (nítido); cap de área ~16.7M px (iOS); `createElement('canvas')` no viola mus05 (no se agrega al DOM) |
| GRAF-09 | devicePixelRatio (nitidez retina) | Patrón MDN verificado hoy: `canvas.width = rect.width * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0)` — `setTransform` (NO `scale`, que compone en cada resize); dibujar en coordenadas CSS; export usa el backing store |
| GRAF-10 | Persistencia vectorial JSON (nunca dataURLs), recarga al volver | Shape `{ v: 1, strokes: [{ mode, color, size, density?, points: [[nx,ny]…] }] }` con coordenadas NORMALIZADAS 0..1 (sobreviven resize/export); save en `pointerup`/undo/clear (NO por move); `coerceStrokes(raw)` filtra/clampea y re-escribe la clave corregida (patrón service.js); checks: `save('strokes'` + `count('toDataURL') === 0` en todo src/ |
| NOTE-01 | Texto libre en notas | `<textarea>` estática en la vista tableros (el guard NAV-03 ya la protege: TEXTAREA está en isTypingTarget) |
| NOTE-02 | Auto-guardado con debounce ~500ms | `debounce(fn, 500, timers)` puro con setTimeout/clearTimeout INYECTADOS (testeable sin esperar reloj real); wiring: evento `input` del textarea → guarda `punk:v1:noteDraft`; la lista se persiste al agregar/eliminar (inmediato, no necesita debounce) |
| NOTE-03 | Lista agregar/eliminar con fecha | 8 slots estáticos `.note-card` (patrón photo-card: JS llena `textContent` + toggle hidden); modelo `{ text, addedAt: number }` (consistente con `saved[].addedAt` de playlists); cap del modelo = 8 (una sola verdad, botón agregar deshabilitado + msg punk al lleno); `formatNoteDate(ts)` puro (`toLocaleDateString('es-AR')`, Node full-icu lo testea) |
| NOTE-04 | Nota como imagen con fondo compuesto | `wrapText(text, maxWidth, measure)` puro + `composeNote(ctx, note, opts)` puro (paper bg + fecha + líneas) con ctx-stub testeable; `await document.fonts.load('16px "Special Elite"')` ANTES de dibujar texto (verificado hoy: la Promise resuelve cuando la fuente cargó; `.catch(() => {})` para que el export nunca falle offline); mismo `toBlob`→download |
| (NAV-03 re) | Flechas no navegan con foco en canvas/textarea | Guard ya unit-testeado (12 asserts `slidercore:unit`); el wiring debe dar FOCO al canvas: `tabindex="0"` + `role="img"` + `aria-label` en el `<canvas>` (click → activeElement=CANVAS → guard bloquea) |
| (MUS-05 re) | La música jamás se corta | Checks mus05/mus06/mus07 SIN modificaciones; **fix obligatorio del trigger**: `slider.js:61` usa `current === total` → con 6 vistas revelaría el player al entrar al TABLERO. Derivar la vista Spotify del DOM (la que contiene `#playlist-form`), no de la posición |
| (regresión 5→6) | Suite verde durante toda la fase | `views:slider` (5 secciones/dots) y `aria:carousel` ("N de 5" ×5, roledescription ×5, dots ×5) → 6 EN LA MISMA tarea del HTML; counter inicial "1/6"; labels de las 6 vistas + 6 dots nuevos |
</phase_requirements>

## Standard Stack

### Core — 100% APIs de plataforma, CERO dependencias nuevas

| Tecnología | Versión | Propósito | Por qué es estándar aquí |
|------------|---------|-----------|--------------------------|
| Canvas 2D API | estable (~década) | Dibujo, borrador, spray, export | `globalCompositeOperation='destination-out'` (GRAF-04), `quadraticCurveTo` (GRAF-01), `toBlob` (GRAF-08) — documentados en MDN Canvas Tutorial (cited en research de proyecto, FEATURES.md #6) |
| Pointer Events | Level 2, universal 2026 | Dibujo unificado mouse+touch (GRAF-01) | La misma API que el swipe de Phase 2; `setPointerCapture` mantiene el trazo aunque el puntero salga del canvas; `isPrimary`+`pointerId` descartan multi-touch |
| `touch-action: none` | CSS Compat spec | El dedo dibuja en vez de scrollear | **Verificado HOY (MDN, act. 2026-04):** "the browser intersects the touch-action values of the touched element and its ancestors" → canvas `none` dentro de `#view-container { pan-y }` = dibujo sin matar el scroll de página |
| `devicePixelRatio` + `setTransform` | estable | Nitidez retina (GRAF-09) | Patrón exacto verificado HOY en MDN "Optimizing canvas" (act. 2026-12-13); `setTransform` en vez de `scale` para que los resizes repetidos no compongan la matriz |
| `ResizeObserver` | Baseline "widely available" | Dimensionar/redibujar en resize Y en el reveal de la vista oculta | **Verificado HOY (MDN):** reporta cambios del content/border box — el canvas arranca en tamaño 0 (vista `hidden`), el RO dispara al volverse visible Y en cada resize de ventana: UN mecanismo para ambos |
| `toBlob` + `URL.createObjectURL` + `<a download>` | estable | Export PNG (GRAF-08/NOTE-04) | MDN: async, menor pico de memoria que `toDataURL`; funciona bajo `file://` (plugin singlefile, verificado Phase 1) |
| `document.fonts.load()` | CSS Font Loading, Baseline | Texto del export de notas con la fuente correcta | **Verificado HOY (MDN FontFaceSet.load):** Promise que resuelve con las FontFace cargadas — sin esto el canvas dibuja con la FALLBACK y el PNG sale en Courier (el canvas no tiene FOUT-recovery) |
| `<input type="range">` / `<input type="color">` | HTML estable | Grosor 1-30 / color libre | Nativos, cero JS de UI, estilizables con tokens |

### Supporting (ya existe de Phases 1-2 — NO reinstalar nada)

| Tecnología | Versión | Propósito | Cuándo usar |
|------------|---------|-----------|-------------|
| `src/storage.js` facade | existente | Única puerta a localStorage (`punk:v1:*`, try/catch) | Siempre — el tablero NUNCA toca localStorage directo |
| `node:assert` en `scripts/validate.mjs` | existente | Unit de boardsCore + checks estáticos GRAF/NOTE | Mismo patrón que `mus03`/`mus04`/`slidercore:unit` |
| Tokens `--punk-*` / `--font-*` | existentes | Colores del tablero, del overlay y del export | Única fuente de verdad; el canvas los lee via `getComputedStyle` |
| `isTypingTarget` / `classifySwipe` (sliderCore) | existentes | Guard de teclado / ignorar swipe sobre canvas-textarea | Ya cubren CANVAS y TEXTAREA — solo wiring correcto (tabindex) |
| Google Fonts (5 familias cargadas) | existentes | `Special Elite` para notas/export | `document.fonts.load` antes de `fillText` |

### Alternativas Consideradas

| En vez de | Podría ser | Tradeoff |
|-----------|-----------|----------|
| Tabs internos en UNA sexta vista (recomendado) | Dos vistas nuevas (6=grafiti, 7=notas) | 2 checks que contar 7; navegación más larga para poca ganancia; una vista "TABLEROS" con tabs aria-pressed mantiene el carrusel compacto y UN solo swap de checks |
| Sexta vista | Tableros fuera del carrusel (overlay/sección propia) | Rompe el paradigma APG único, pelea con el swipe/teclado de `#view-container`, exige un segundo sistema de navegación — costo alto para un regalo |
| Slots estáticos para notas (cap 8) | Lista dinámica con `append()`/`cloneNode` de `<template>` | Pasaría el grep literal de mus05 pero VIOLA la convención documentada de Phases 1-2 ("el JS nunca genera DOM"); el cap 8 es honesto, y `disabled` nativo en "agregar" al lleno es semántica real, no el caso APG de los dots |
| Coordenadas normalizadas 0..1 | Coordenadas CSS px absolutas | px absolutos rompen el redraw en resize (se recortan/desubican); normalizados + `aspect-ratio` CSS fijo en el board = redraw proporcional exacto y export a cualquier escala |
| Spray guardando dots emitidos | Regenerar dots aleatorios en cada replay | El dibujo "vibraría" en cada undo/resize/export (no determinista); guardar los dots emitidos ≈ 3-4KB por stroke spray — dentro del presupuesto vectorial |
| `getComputedStyle` para leer tokens | Hex duplicado en un const JS | Duplicar hex rompe la invariant "tokens.css única fuente de verdad" (EST-01); leerlos una vez al init es 3 líneas |
| `debounce` con timer inyectado | `await sleep(550)` real en el test | 550ms por corrida de suite vs 0ms — el inyectado es determinista y instantáneo |
| `quadraticCurveTo` por punto medio | `perfect-freehand` 1.2.3 | La research de proyecto ya lo marcó BAJA/no-verificado; el suavizado manual (~10 líneas) cubre GRAF-01 — cero dependencias es la decisión de stack del proyecto |

**Instalación:**

```bash
# NADA nuevo. Stack idéntico al de Phase 1 (vite 8.4.5 + singlefile instalados).
npm install   # solo si node_modules no existe (restaurar lockfile)
```

**Verificación de versiones:** No hay paquetes nuevos. Las APIs usadas son de plataforma universal/Baseline 2026, verificadas en vivo HOY contra MDN (touch-action act. 2026-04; Optimizing canvas act. 2026-12-13; ResizeObserver; FontFaceSet.load act. 2026-06).

## Architecture Patterns

### Decisión abierta clave: dónde viven los tableros (peso de opciones — decide el planner)

| Opción | Qué implica | Veredicto |
|--------|-------------|-----------|
| **A) Sexta vista "TABLEROS" con tabs internos** (GRAFITI \| NOTAS alternados con 2 botones `aria-pressed` que hacen toggle `hidden` de 2 sub-paneles estáticos) | +1 sección, +1 dot, labels "N de 6"; swap atómico de `views:slider`+`aria:carousel`; fix del trigger `revealPlayer` | **RECOMENDADA** — respeta el paradigma APG único, toggle-only (mus05-safe), un solo swap de checks, el receptor descubre los tableros navegando como el resto del regalo |
| B) Dos vistas nuevas (6 y 7) | Mismo swap pero contando 7; navegación inflada para contenido hermano | Válida si el planner prefiere un tablero por slide; más clicks para el usuario |
| C) Fuera del carrusel (sección/overlay propio) | Segundo sistema de navegación; pelea con swipe/teclado/guard | **NO recomendada** — rompe la estructura APG que REQUIREMENTS/Phase 2 fijaron |

Con A, el slide completo es: `<h2>TABLEROS</h2>` + tab-bar + panel-grafiti (toolbar + canvas) + panel-notas (textarea + lista + export). El overlay `#clear-overlay` va a NIVEL DE BODY (hermano posterior de `.player-layer`) porque los `position:fixed` dentro de `.view` se comportan mal mientras la animación glitch aplica `transform` al ancestro.

### Estructura recomendada (delta sobre la existente)

```
index.html                    # MODIFICAR: sección .view data-view="6" (tabs + toolbar + canvas + textarea
                              #   + 8 .note-card estáticos + export buttons) + labels "N de 6" ×6 + 6º dot
                              #   + counter "1/6" + #clear-overlay a nivel body (antes de los scripts)
src/
├── main.js                   # MODIFICAR mínimo: initBoards() entre initSlider() e initGate()
│                             #   + import boards.css después de slides.css (cascada por orden)
├── styles/
│   └── boards.css            # NUEVO: touch-action:none del canvas, aspect-ratio del board,
│                             #   toolbar/swatches/overlay punk — SOLO var(--punk-*)/var(--font-*)
├── views/
│   └── boards/
│       ├── boardsCore.js     # NUEVO PURO (importable en Node): sprayDots(rng), clampSize,
│       │                     #   normalizePoint, coerceStrokes, debounce(timers), wrapText(measure),
│       │                     #   composeGrafiti(ctx-stub), composeNote(ctx-stub), formatNoteDate
│       └── boards.js         # NUEVO DOM (toggle-only): initBoards() — tabs, canvas pointer events,
│                             #   dpr+ResizeObserver, undo/clear/export, notas slots, overlay
└── (storage.js / config.js INTACTOS — los colores se leen de tokens, no de config)
scripts/
└── validate.mjs              # MODIFICAR: views:slider y aria:carousel pasan de 5→6 + 11 checks nuevos
                              #   (needsFiles-gated: PENDING hasta que existan los artefactos)
```

Si `boards.js` supera ~200 líneas, el planner puede partirlo en `graf.js` + `notes.js` (mismo patrón; decisión menor).

### Patrón 1: modelo de datos de trazos — se decide ANTES del draw loop (requisito literal del ROADMAP)

```js
// Shape persistido bajo punk:v1:strokes (via facade — jamás localStorage directo):
// {
//   v: 1,
//   strokes: [
//     { mode: 'brush' | 'spray' | 'eraser',
//       color: '#e01e1e',          // ignorado por eraser
//       size: 8,                   // px CSS 1..30 (spray: radio del rocío = size * k)
//       density: 24,               // solo spray: dots por emisión
//       points: [[0.12, 0.34], …]  // NORMALIZADOS 0..1 respecto del board en el momento del trazo
//     }
//   ]
// }
```

- **Normalizados, no px:** el redraw tras resize y el export a cualquier escala son proporciones exactas. Condición: el board mantiene `aspect-ratio` fijo via CSS (ej. `aspect-ratio: 16 / 10`) — sin distorsión posible.
- **Claves de diseño:** (a) el eraser es un stroke más (replay en orden = undo correcto); (b) el spray persiste los dots EMITIDOS (replay determinista); (c) `points` es par-de-números plano (JSON compacto).
- **Opcional (thinning):** al capturar brush, guardar un punto solo si dista >1.5px del último guardado — reduce el tamaño sin costo visual. Decisión del planner.

### Patrón 2: boardsCore.js — el núcleo puro (testeable en Node, patrón sliderCore/normalize)

```js
// src/views/boards/boardsCore.js — top-level 100% libre de window/document/storage (contrato mus04)
export function clampSize(n) { /* 1..30, no-numérico → 8 (default) */ }

export function sprayDots(x, y, radius, density, rng = Math.random) {
  // PURO: density puntos uniformes en el disco de radio `radius` alrededor de (x,y)
  const dots = [];
  for (let i = 0; i < density; i++) {
    const a = rng() * Math.PI * 2;
    const r = Math.sqrt(rng()) * radius;      // sqrt → uniforme en ÁREA (no aglomerado al centro)
    dots.push([x + Math.cos(a) * r, y + Math.sin(a) * r]);
  }
  return dots;
}

export function coerceStrokes(raw) {
  // PURO: cualquier basura → array válido. Stroke válido: mode ∈ set, size clamped,
  // points array de pares numéricos clamped a 0..1. Devuelve { strokes, changed }
  // — `changed`=true → el wiring RE-ESCRIBE la clave (patrón "clave corregida" de service.js).
}

export function debounce(fn, delay, timers = { setTimeout, clearTimeout }) {
  // PURO-con-inyección: trailing call único. En el test, timers falsos → flush instantáneo.
}

export function wrapText(text, maxWidth, measure) {
  // PURO: measure(str) → ancho. Corta por espacios, línea larga sin espacios → corte duro.
}

export function composeGrafiti(ctx, strokes, { width, height, bg }) {
  // PURO con ctx-stub: fillRect fondo PRIMERO (PNG nunca transparente) + replay strokes
  // en orden: brush→stroke path cuadrático; spray→dots; eraser→destination-out.
}

export function composeNote(ctx, note, { width, height, bg, font, ink }) {
  // PURO con ctx-stub: fillRect papel + fillText fecha + wrapText + fillText líneas.
}

export function formatNoteDate(ts, locale = 'es-AR') { /* '21/12/2026' — Node full-icu lo testea */ }
```

**Casos de test obligatorios** (van en `boardscore:unit`): sprayDots con rng seeded → count === density, todos los dots dentro del radio, determinismo (dos llamadas idénticas → mismo array); clampSize: 0→1, 31→30, 'x'→8; coerceStrokes: basura total→[], stroke con points no-pares→filtrado, size 99→30, changed flag; debounce: 5 llamadas rápidas → 1 ejecución con el último argumento, cancel con clearTimeout; wrapText con measure=nombre-chars: palabras completas no partidas, línea larga sin espacios se corta; composeGrafiti con stub grabador: fillRect llamado ANTES de cualquier stroke, eraser establece destination-out y LO RESTAURA; composeNote: fecha + ≥1 línea dibujadas; formatNoteDate: timestamp conocido → '21/12/2026'.

### Patrón 3: DPR + ResizeObserver — el canvas vive en una vista oculta

```js
// Dentro de initBoards() — boards.js
const canvas = document.getElementById('board-canvas');
const ctx = canvas.getContext('2d'); // alpha default TRUE — el borrador necesita transparencia

function resizeBoard() {
  const rect = canvas.getBoundingClientRect();
  if (rect.width === 0 || rect.height === 0) return;      // vista oculta: nada que hacer
  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.round(rect.width * dpr);            // backing store (GRAF-09)
  canvas.height = Math.round(rect.height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);                 // setTransform (NO scale: no compone)
  redrawAll();                                            // los trazos normalizados se re-dibujan
}

// UN mecanismo para DOS problemas: la vista 6 arranca hidden (tamaño 0) y la ventana puede
// cambiar de tamaño. El RO dispara al revelarse (0→W) y en cada resize. (MDN, fetch hoy.)
new ResizeObserver(resizeBoard).observe(canvas);
```

- Coordenadas de puntero SIEMPRE `e.clientX - rect.left` con `getBoundingClientRect()` POR evento (nunca cacheadas, nunca `offsetX`).
- Cap de memoria iOS (Pitfall 8 de research de proyecto): si `rect.width*dpr * rect.height*dpr` > ~16.7M, capar el dpr efectivo para el export (el board de esta UI, ~700×420 CSS × dpr 3 ≈ 5.3M px, ya está holgado — el cap es seguro barato).

### Patrón 4: dibujo Pointer Events — captura, suavizado cuadrático, tap-dot

```js
let live = null; // stroke en curso
canvas.addEventListener('pointerdown', (e) => {
  if (!e.isPrimary) return;                       // multi-touch: solo el primer puntero
  canvas.setPointerCapture(e.pointerId);          // el trazo sigue aunque salga del canvas
  const p = toNorm(e);                            // (clientX-rect.left)/rect.width, clamp 0..1
  live = { mode: toolActual, color, size, density, points: [p] };
  if (modeBrush) drawDot(p, size, color);         // tap sin move → punto visible (si no, "no dibuja")
});
canvas.addEventListener('pointermove', (e) => {
  if (!live || e.pointerId !== live.pointerId) return;
  const p = toNorm(e);
  const last = live.points[live.points.length - 1];
  if (live.mode === 'brush') drawSegmentSmooth(last, p);   // quadratic por punto medio
  if (live.mode === 'spray') sprayDots(...).forEach(d => drawDot(d)); // densidad configurable
  live.points.push(p);                            // (opcional thinning: solo si dist>1.5px normalizado)
});
const finish = (e) => {
  if (!live) return;
  strokes.push(live); live = null;
  save('strokes', { v: 1, strokes });             // persistir SOLO al terminar el trazo
};
canvas.addEventListener('pointerup', finish);
canvas.addEventListener('pointercancel', () => { live = null; });
```

```js
// Suavizado por punto medio — el trazo anterior se dibuja como curva hacia el midpoint:
// ctx.quadraticCurveTo(prev.x, prev.y, mid.x, mid.y) — patrón estándar (MDN Canvas Tutorial).
```

```css
/* boards.css — regla PROPIA del canvas (la intersección touch-action es con los ancestros: MDN hoy) */
#board-canvas { touch-action: none; cursor: crosshair; display: block; width: 100%; aspect-ratio: 16 / 10; }
```

### Patrón 5: borrador + undo + limpiar con overlay punk

- **Borrador:** al replay y al vivo, `ctx.globalCompositeOperation = 'destination-out'` para `mode:'eraser'` (y restaurar `'source-over'` después — el compose-stub lo aserte). Borrar hacia transparente revela el fondo CSS del board.
- **Undo:** `const s = strokes.pop(); if (s) { redrawAll(); save(...); }` — `redrawAll()` = `ctx.clearRect` + replay completo en orden. Sin cap (strokes KB) — GRAF-06 (≥10) queda trivialmente satisfecho y testeado con 12.
- **Limpiar:** botón → toggle `#clear-overlay` (clase `is-open`) → confirmar: `strokes = []; redrawAll(); save(...)` → cerrar overlay. Cancelar: solo cerrar. La limpieza NO es undoable — por eso existe el overlay (decisión de diseño: el confirm punk ES la protección; documentarla).

```html
<!-- index.html — a nivel body, después de </aside> (el orden main</main<aside del check mus05 queda intacto) -->
<div id="clear-overlay" role="dialog" aria-modal="true" aria-labelledby="clear-title" hidden>
  <div class="clear-box cardboard">
    <h3 id="clear-title">¿BORRÁS TODO EL MURO?</h3>
    <p>no hay vuelta atrás pa esta</p>
    <div class="clear-actions">
      <button id="clear-yes">sí, borrá todo</button>
      <button id="clear-no">no, me arrepiento</button>
    </div>
  </div>
</div>
```

### Patrón 6: export PNG compuesto (grafiti y notas)

```js
async function exportBoard() {
  const rect = canvas.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, capPorArea(rect)); // GRAF-09 + cap iOS
  const out = document.createElement('canvas');        // permitido por mus05: jamás se agrega al DOM
  out.width = Math.round(rect.width * dpr);
  out.height = Math.round(rect.height * dpr);
  const octx = out.getContext('2d');
  octx.setTransform(dpr, 0, 0, dpr, 0, 0);
  composeGrafiti(octx, strokes, { width: rect.width, height: rect.height, bg: bgColorDelBoard });
  out.toBlob((blob) => {
    if (!blob) return;                                 // degrade silencioso (facade-style)
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'grafiti-punk.png'; a.click();
    URL.revokeObjectURL(url);
  }, 'image/png');
}
```

```js
// NOTE-04 — antes de dibujar TEXTO (Pitfall 9 de research de proyecto: canvas sin FOUT-recovery):
await document.fonts.load('16px "Special Elite"').catch(() => {}); // offline → fallback, jamás rompe
composeNote(octx, note, { width: 480, height: 360, bg: '--punk-paper→valor', font: '16px "Special Elite"', ink });
```

### Patrón 7: notas — draft con debounce + slots estáticos (contrato mus05)

```html
<!-- Vista 6, panel NOTAS: textarea + acciones + 8 slots estáticos (patrón photo-card de Phase 2) -->
<textarea id="note-input" placeholder="escribí tu nota acá…"></textarea>
<button id="note-add">agregar al muro</button>
<button id="note-export">guardar como imagen</button>
<ul id="note-list">
  <li class="note-card" hidden><span class="note-date"></span><p class="note-text"></p>
      <button class="note-del" aria-label="Eliminar nota"></button></li>
  <!-- ×8 exactos -->
</ul>
```

- **Draft:** `note-input` evento `input` → `debouncedSaveDraft()` (500ms) → `save('noteDraft', { v: 1, text })`. Al boot, restaurar el draft en el textarea (la nota a medio escribir sobrevive F5 — NOTE-02 fuerte).
- **Agregar:** toma el texto del draft, hace `push` al modelo (cap 8), persiste `punk:v1:notes` INMEDIATO (una alta no necesita debounce), limpia textarea+draft, re-renderiza slots (textContent + hidden). Al lleno: `note-add.disabled = true` + msg punk (`textContent`) — `disabled` nativo aquí es semántica correcta (no es el caso APG de los dots, que es específico de indicadores de posición de carrusel).
- **Eliminar:** click en `.note-del` (del slot i) → `notes.splice` del índice real → persistir → re-render.
- **Render de slots = función pura-ish:** `renderNotes(slotsEls, notes)` en boards.js con `textContent`/`hidden`/`setAttribute` solamente.

### Patrón 8: integración con el slider — lo que YA está y lo que hay que tocar

| Punto | Estado hoy | Acción Phase 3 |
|-------|-----------|----------------|
| Guard de teclado (NAV-03) | `isTypingTarget` incluye CANVAS y TEXTAREA; unit 12 asserts | Solo wiring: `tabindex="0"` + `role="img"` + `aria-label` en el canvas (click → foco → guard aplica). Sin tabindex el guard NUNCA aplica al canvas (canvas no es focusable por default) |
| Swipe (NAV-04) | `closest('button, a, input, textarea, select, canvas')` ignora el canvas/textarea/botones | NADA — no romperlo. Con `setPointerCapture` el dibujo jamás dispara swipe |
| `revealPlayer()` | `slider.js:61`: `if (current === total && prev !== total)` | **FIX OBLIGATORIO en la misma tarea del HTML:** derivar la vista Spotify del DOM (la `.view` que contiene `#playlist-form`) — con 6 vistas, `total` apuntaría al TABLERO y revelaría el player al entrar a dibujar (regresión directa del contrato R2/reveal de Phase 2) |
| Checks del carrusel | `views:slider` cuenta 5 secciones/5 dots; `aria:carousel` cuenta "N de 5"×5, roledescription×5, "Ir al slide"×5 | Swap a 6 atómico con el HTML; counter inicial "1/6"; labels de las 6 vistas |
| Boot | `main.js`: initSlider en slot 4 | `initBoards()` en slot nuevo (después de initSlider, antes de initGate); `import './styles/boards.css'` después de slides.css |

### Anti-Patterns to Avoid

- **Actualizar el HTML a 6 vistas sin el swap de checks en la misma tarea** → suite roja a mitad de wave (el error de proceso más caro de Phase 2, ya documentado). Tampoco dejar `revealPlayer` con `current === total`.
- **`getContext('2d', { alpha: false })`** (tip de optimización de MDN) → el borrador destination-out sobre canvas opaco revela NEGRO en vez del fondo. Alpha default siempre.
- **`ctx.scale(dpr, dpr)` en cada resize** → la matriz COMPOONE (2º resize = dpr²) y el dibujo se agranda. Usar `setTransform` (reset explícito).
- **Persistir dataURL / snapshots PNG por paso de undo** → cuota ~5MB explota (Pitfall 4 de research de proyecto). Vector JSON o nada. El check nuevo `count('toDataURL') === 0` lo cazará.
- **Guardar strokes por `pointermove`** → decenas de writes/seg a localStorage. Persistir en `pointerup`/undo/clear.
- **Generar los `.note-card` por JS** (`append`/`cloneNode`/`insertAdjacentHTML`) → pasa el grep literal pero viola la convención documentada "JS nunca genera DOM" de Phases 1-2. Slots estáticos.
- **Dibujar texto del export sin `document.fonts.load`** → el PNG de la nota sale en Courier (la fuente no llegó). Await + catch.
- **`confirm()` nativo para limpiar** → prohibido (GRAF-05 + anti-feature declarada). Check negativo nuevo.
- **Dibujar colores con `var(--punk-red)`** → canvas NO resuelve custom properties; leer los valores una vez con `getComputedStyle`.
- **Confiar en el shape de storage sin coerción** → `coerceStrokes` al boot (la facade cubre JSON roto, NO el shape inválido-pero-parseable — mismo gap que Phase 1 resolvió en service.js).
- **Coords de puntero cacheadas o `offsetX`** → rect por evento (`getBoundingClientRect`), distinto entre browsers y con transforms.
- **`touch-action: none` en `#view-container`** → mataría el scroll/swipe ganado en Phase 2. SOLO el canvas.

## Don't Hand-Roll

| Problema | No construir | Usar en su lugar | Por qué |
|----------|--------------|------------------|---------|
| Unificación mouse/touch | Handlers touchstart/mouse separados | Pointer Events + `setPointerCapture` | Una API para mouse+touch+pen; `pressure` gratis; ya es el idioma del proyecto |
| Detección de foco para el guard | Trails de focusin/focusout con estado global | `document.activeElement` EN el keydown (ya implementado) | El guard existe y está testeado — solo hacer que el canvas sea focusable |
| Dimensionamiento responsivo del canvas | Listener `window.resize` + lógica manual de visibilidad | `ResizeObserver` sobre el canvas | Un solo mecanismo cubre reveal-de-vista-oculta Y resize de ventana; MDN Baseline |
| Descarga de archivos | `toDataURL` + navigators raros | `toBlob` + `URL.createObjectURL` + `<a download>` | Async/menor memoria; funciona bajo file://; revokeObjectURL limpia |
| Carga de fuentes para canvas-texto | Polling de `document.fonts.check` | `await document.fonts.load(...)` | API estándar del CSS Font Loading (MDN fetch hoy); una línea con catch |
| Debounce | Contadores de timestamp manuales | `debounce(fn, 500, timers)` con timers inyectados | 10 líneas, testeable sin reloj real; patrones MDN |
| Confirmación de UI | `confirm()` nativo | Overlay punk estático + toggles | Requisito GRAF-05 explícito + anti-feature declarada en REQUIREMENTS |
| Estructura de lista accesible | ARIA tabs pattern completo (tablist/tab/panels + flechas) | 2 botones toggle con `aria-pressed` | El APG tabs exige gestión de teclado propia que duplicaría el guard del slider; toggle buttons es honesto y ligero (decisión: planner puede optar por tabs APG si prefiere el patrón completo) |

**Key insight:** como en Phase 2, la fase no necesita NINGUNA librería: todo el dominio canvas/notas es plataforma estable. Lo genuinamente propio es el modelo de trazos (~30 líneas puras) + wiring (~180) + CSS (~120). La research de proyecto ya dejó escrito el blueprint (PITFALLS #6/7/8 tienen la prevención literal de cada gotcha de esta fase).

## Common Pitfalls

### Pitfall 1: Regresión del contrato — checks en 5 y `revealPlayer` con `total` (EL riesgo de la fase)
**Qué pasa:** El HTML pasa a 6 vistas y la suite queda roja (`views:slider`, `aria:carousel`, `nav02:dots` cuentan 5); peor, `slider.js:61` revela el player de Spotify al ENTRAR AL TABLERO (current===total ahora es el slide 6).
**Por qué:** Tres artefactos hard-codean la cantidad de vistas: dos checks y el trigger del reveal.
**Cómo evitarlo:** Swap 5→6 de `views:slider`+`aria:carousel` (y counter/labels) EN LA MISMA tarea del HTML; reemplazar `current === total` por la vista Spotify derivada del DOM (contiene `#playlist-form`). Fortalecer, jamás debilitar.
**Señales:** `❌ views:slider` / `❌ aria:carousel` en la salida; el player se expande solo al navegar al tablero.

### Pitfall 2: El canvas arranca en tamaño 0 (vista oculta) y "no dibuja nunca"
**Qué pasa:** El canvas de la vista 6 `hidden` mide 0×0 al boot; un setup único de dpr cachea 0 y el primer dibujo sale invisible o con excepción.
**Por qué:** `getBoundingClientRect()` de un elemento en vista `display:none` devuelve 0.
**Cómo evitarlo:** Setup perezoso via `ResizeObserver` (dispara 0→W al revelar la vista) + guard `if (rect.width === 0) return` + re-setup en cada callback. Rect por evento en el puntero.
**Señales:** trazo invisible hasta redimensionar la ventana; `canvas.width === 300` (default) tras revelar.

### Pitfall 3: El dedo scrollea en vez de dibujar (o el swipe de sliders se dispara mientras se dibuja)
**Qué pasa:** En touch, el gesto sobre el canvas hace pan de página o navega de slide.
**Por qué:** Falta `touch-action: none` EN el canvas (o se puso en el contenedor equivocado), o falta `setPointerCapture`.
**Cómo evitarlo:** Regla propia `#board-canvas { touch-action: none; }` — la intersección con el `pan-y` ancestral (verificada HOY en MDN) garantiza que solo el canvas cede todo; captura del pointer en `pointerdown`; el swipe ya ignora targets-canvas (slider.js:87 — no romper).
**Señales:** página scrollea con el dedo sobre el board; slide cambia tras dibujar una línea horizontal.

### Pitfall 4: Borrador que pinta negro / export transparente
**Qué pasa:** El borrador revela negro; o el PNG descargado sale con fondo transparente.
**Por qué:** (a) contexto creado con `alpha:false` → destination-out no tiene alfa que borrar; (b) el export replaya strokes sin pintar el fondo ANTES.
**Cómo evitarlo:** Contexto con alpha default (fondo = CSS debajo); `composeGrafiti` hace `fillRect` del fondo PRIMERO (asertado con ctx-stub). El check `graf:export` exige fillRect en el compose.
**Señales:** manchas negras al borrar; PNG con tablero ajedrezado al abrirlo.

### Pitfall 5: Nitidez retina perdida después del primer resize (matriz compuesta)
**Qué pasa:** Tras dos resizes, el dibujo se ve doble-de-agrado o borroso.
**Por qué:** `ctx.scale(dpr, dpr)` acumula sobre la matriz existente en cada resize (dpr², dpr³…).
**Cómo evitarlo:** `ctx.setTransform(dpr, 0, 0, dpr, 0, 0)` — reset explícito en cada setup (patrón MDN verificado hoy, ajustado a setTransform para resizes repetidos).
**Señales:** el trazo engorda tras mover la ventana.

### Pitfall 6: La nota exportada sale en Courier / el dibujo reaparece corrupto
**Qué pasa:** El PNG de la nota usa la fuente fallback; o tras tocar a mano `punk:v1:strokes` la app dibuja basura o lanza.
**Por qué:** (a) `fillText` sin `document.fonts.load` — el canvas no re-renderiza cuando la fuente llega después; (b) la facade cubre JSON roto pero NO shapes inválidos-parseables (p. ej. `{"strokes": {"a":1}}`).
**Cómo evitarlo:** `await document.fonts.load('16px "Special Elite"').catch(()=>{})` antes de componer; `coerceStrokes` al boot con re-escritura de la clave corregida (patrón service.js de Phase 1). Test manual: escribir basura en las 3 claves punk:v1 y recargar.
**Señales:** export en typewriter-fallback; exception al boot con shapes manuales.

### Pitfall 7: El teclado sigue navegando slides mientras se usa el tablero
**Qué pasa:** El usuario dibuja, aprieta ← para… lo que sea, y cambia de slide; o escribe en la nota y las flechas mueven el cursor Y cambian de slide.
**Por qué:** El guard existe pero el canvas NO es focusable por default: `activeElement` queda en body y el guard no aplica.
**Cómo evitarlo:** `tabindex="0"` + `role="img"` + `aria-label` en el canvas (click lo enfoca → guard CANVAS aplica). El textarea ya es focusable (TEXTAREA cubierto). Verificación manual con teclado real.
**Señales:** slide cambia con foco "en" el canvas.

### Pitfall 8 (moderado): mus05 cae por un descuido del wiring
**Qué pasa:** Algo del código nuevo usa `appendChild`/`innerHTML` (p. ej. para armar la lista de notas o clonar slots) y `mus05:player-static` queda rojo con la suite entera bloqueada.
**Por qué:** El grep de mus05 corre sobre TODO `src/**/*.js` — no solo views/.
**Cómo evitarlo:** Slots estáticos + `textContent`/`setAttribute`/toggle `hidden`; `createElement('canvas')` para export está OK (no se inserta en el DOM). Antes de cerrar cada tarea: `node scripts/validate.mjs`.
**Señales:** `❌ mus05:player-static — prohibido en src/**/*.js: "…"`.

### Pitfall 9 (moderado): cuota y memoria
**Qué pasa:** `QuotaExceededError` al guardar, o canvas en blanco en iOS viejos.
**Por qué:** dataURLs persistidos (prohibidos), o backing store gigante (full-window × dpr 3 supera ~16.7M px en iOS viejos).
**Cómo evitarlo:** Solo vector JSON via facade (degrada a false — la app nunca lanza); cap de área para el export; spray con densidad razonable (los dots emitidos son KB).
**Señales:** `save() === false` silencioso; canvas vacío en el device.

## Code Examples

Los patrones completos 1-8 de Architecture Patterns son los ejemplos verificados (MDN fetch hoy + código real de Phases 1-2). Los 3 más críticos, condensados:

### DPR + setTransform (fuente: MDN "Optimizing canvas", act. 2026-12-13 — setTransform en vez de scale por resizes repetidos)

```js
const dpr = window.devicePixelRatio;
const rect = canvas.getBoundingClientRect();
canvas.width = Math.round(rect.width * dpr);
canvas.height = Math.round(rect.height * dpr);
ctx.setTransform(dpr, 0, 0, dpr, 0, 0); // dibujar SIEMPRE en coordenadas CSS
```

### Suavizado cuadrático por punto medio (fuente: MDN Canvas Tutorial — quadraticCurveTo, patrón estándar)

```js
// entre el punto previo y el nuevo: curva con control en prev, fin en el midpoint
const mid = { x: (prev.x + p.x) / 2, y: (prev.y + p.y) / 2 };
ctx.quadraticCurveTo(prev.x, prev.y, mid.x, mid.y);
ctx.stroke();
```

### Export con fondo compuesto (fuente: MDN toBlob/createObjectURL + Pitfall 8 de research de proyecto)

```js
octx.fillStyle = bg;               // PRIMERO el fondo — el PNG jamás transparente
octx.fillRect(0, 0, width, height);
replayStrokes(octx, strokes, width, height);
out.toBlob((blob) => { /* URL.createObjectURL → <a download> → revokeObjectURL */ }, 'image/png');
```

## State of the Art

| Enfoque viejo | Enfoque actual | Cuándo cambió | Impacto |
|--------------|----------------|---------------|---------|
| touchstart/touchmove + mouse separados | Pointer Events + setPointerCapture + touch-action | Estable ~2019 | Un solo código de dibujo para mouse+touch |
| Canvas 1:1 CSS (borroso en retina) | backing store × dpr + setTransform | Estable | GRAF-09 es una línea bien puesta |
| Persistir el dibujo como PNG dataURL | Trazos vectoriales JSON + replay | Decisión de stack del proyecto (STACK.md) | Cuota KB vs MB; undo/resize/export derivan del mismo modelo |
| `toDataURL` síncrono para export | `toBlob` async + objectURL + download | Estable ~2015+ | Menor pico de memoria |
| Fuentes en canvas "y rezar" | `document.fonts.load()` del CSS Font Loading | Baseline | El export de notas sale con Special Elite real |
| Confirm()/alert() nativos | Overlays propios | Práctica moderna de UX | GRAF-05 explícito en requisitos |
| Listas por innerHTML | Slots estáticos + textContent (contrato del proyecto) | Convención Phases 1-2 | mus05 en verde por diseño |

**Deprecated/outdated para esta fase:** `offsetX/offsetY` para coords de puntero (inconsistente entre browsers); `ctx.scale` acumulativo en re-setups; `alpha:false` junto a destination-out; `toDataURL` para persistir.

## Open Questions

1. **¿Vista única con tabs (opción A) o dos vistas (opción B)?**
   - Qué sabemos: A es la recomendada (un swap de checks, carrusel compacto); B es válida.
   - Qué falta: decisión del planner.
   - Recomendación: A — tabs `aria-pressed` toggling dos paneles estáticos.
2. **¿Cap de notas = 8 slots?**
   - Qué sabemos: el patrón photo-card usa 6 estáticos; un cap del modelo = una sola verdad.
   - Qué falta: número exacto.
   - Recomendación: 8 (`MAX_NOTES` const junto a los slots; `disabled`+msg punk al lleno).
3. **¿Densidad del spray con control dedicado o derivada del grosor?**
   - Qué sabemos: GRAF-07 dice "densidad ajustable"; un segundo range (5-50) es barato.
   - Recomendación: control dedicado `#spray-density` (default ~24); radio del rocío derivado del grosor (`size * 2.5`).
4. **¿El brush guarda todos los puntos o aplica thinning (~1.5px)?**
   - Qué sabemos: sin thinning un garabato largo puede llegar a decenas de KB (sigue OK para la cuota).
   - Recomendación: thinning simple (2 líneas, test incluido); simplifica si complica el replay.
5. **¿Los colores del canvas se leen con getComputedStyle o const JS?**
   - Qué sabemos: getComputedStyle mantiene la invariant EST-01 (tokens única verdad); const JS es 1 línea menos.
   - Recomendación: getComputedStyle al init de boards (4 tokens: red, black, white, gray-light).
6. **¿`aspect-ratio` del board?**
   - Qué sabemos: las coords normalizadas exigen aspect fijo para no distorsionar.
   - Recomendación: `16 / 10` en desktop; media query puede bajarlo a `4 / 3` en pantallas angostas (coords siguen OK: el aspect cambia SOLO entre sesiones de dibujo, nunca dentro de un trazo).
7. **¿El panel de notas comparte el debounce para la LISTA?**
   - Qué sabemos: altas/bajas de lista son eventos discretos → persistencia inmediata; solo el DRAFT necesita debounce (NOTE-02).
   - Recomendación: debounce SOLO para el draft (500ms); lista inmediata.

## Validation Architecture

> Nyquist habilitada (`workflow.nyquist_validation: true` en config.json). Se EXTIENDE la infraestructura existente (`scripts/validate.mjs`, patrón Phases 1-2: checks estáticos + unit de módulos puros con mocks de Map/ctx) — cero frameworks de test nuevos. Lo sensorial (el trazo se siente bien, el spray SE VE graffiti, la nitidez retina, la descarga) es manual-browser, como en Phases 1-2.

### Test Framework

| Property | Value |
|----------|-------|
| Framework | Script propio `scripts/validate.mjs` (Node ≥ 20, `node:assert`) + `vite build` — SIN dependencias nuevas |
| Config file | ninguno (script plano, igual que Phases 1-2) |
| Quick run command | `node scripts/validate.mjs` (estáticos + unit sliderCore/boardsCore/normalize/storage, < 5s) |
| Full suite command | `npm run validate` (= `vite build` + script, < 30s) |

### Phase Requirements → Test Map

| Req | Comportamiento | Test Type | Comando automatizado / método | ¿Existe? |
|-----|----------------|-----------|-------------------------------|----------|
| GRAF-01 | Trazo suave Pointer Events + cuadráticas + touch | static-grep + manual | check `graf:canvas`: boards.js contiene `pointerdown`+`pointermove`+`pointerup`+`pointercancel`+`setPointerCapture`+`getBoundingClientRect`+`isPrimary`; boards.css contiene `touch-action: none` en el selector del canvas; unit: normalizePoint/clamp 0..1 (en `boardscore:unit`); el FEEL del trazo → manual | ❌ Wave 0 |
| GRAF-02 | Swatches punk + color libre | static-grep | check `graf:tools`: index.html con 4 swatches (data-color) + `<input type="color">`; boards.js con `getComputedStyle` (colores desde tokens) y `fillStyle`; range de grosor min="1" max="30" | ❌ Wave 0 |
| GRAF-03 | Grosor 1-30 | unit + static | `boardscore:unit`: clampSize(0)→1, clampSize(31)→30, clampSize('x')→8; wiring range→stroke.size | ❌ Wave 0 |
| GRAF-04 | Borrador destination-out | static-grep (negativo incl.) | check `graf:eraser`: boardsCore/boards contienen `destination-out` + `globalCompositeOperation` + restauración `source-over`; NEGATIVO: `count('alpha:false') + count('alpha: false') === 0` en src/ | ❌ Wave 0 |
| GRAF-05 | Limpiar con overlay punk, sin confirm() | static-grep (negativo incl.) | check `graf:overlay`: index.html `id="clear-overlay"` con `role="dialog"` + botones clear-yes/clear-no; boards.js los cablea + toggle de clase; NEGATIVO: `count('confirm(') === 0` en src/ | ❌ Wave 0 |
| GRAF-06 | Undo ≥10 pasos | unit + static | `boardscore:unit`: replay tras pop — 12 strokes, undo×2 → 10 restantes y replay en orden; check `graf:undo`: botón undo cableado + `save('strokes'` tras pop | ❌ Wave 0 |
| GRAF-07 | Spray N puntos/radio, densidad ajustable | unit + static | `boardscore:unit`: sprayDots seeded (count===density, bounds ≤ radio, determinismo, distribución uniforme-en-área via sqrt); check `graf:spray`: `sprayDots` + control de densidad en HTML + wiring | ❌ Wave 0 |
| GRAF-08 | Export PNG fondo compuesto | static-grep + unit + manual | check `graf:export`: `toBlob` + `download` + `createObjectURL` + `revokeObjectURL` + compose con `fillRect` ANTES del replay; unit: composeGrafiti con ctx-stub (orden fillRect→strokes, eraser→destination-out restaurado); archivo descargado → manual | ❌ Wave 0 |
| GRAF-09 | Nitidez por devicePixelRatio | static-grep + manual | check `graf:canvas` (mismo): `devicePixelRatio` + `setTransform` en boards.js; NEGATIVO: `count('.scale(dpr') === 0` (matriz compuesta prohibida); retina real → manual | ❌ Wave 0 |
| GRAF-10 | Persistencia vectorial, no dataURLs, sobrevive corrupto | unit + static | check `graf:persist`: boards.js con `save('strokes', { v: 1, strokes })` y `coerceStrokes`; unit: coerceStrokes (basura→[], shape inválido filtrado, clamp, flag changed); NEGATIVO FUERTE: `count('toDataURL') === 0` en TODO src/; prefix punk:v1 via facade (sin `localStorage.` directo fuera de storage.js — check nuevo opcional) | ❌ Wave 0 |
| NOTE-01 | Texto libre | static-grep | check `notes:board`: index.html `<textarea id="note-input">` en la vista tableros | ❌ Wave 0 |
| NOTE-02 | Auto-guardado debounce ~500ms | unit + static | `boardscore:unit`: debounce con timers inyectados (5 llamadas→1 ejecución con último valor, cancel); check `notes:debounce`: wiring `'input'` + `debounce(` + `500` + `save('noteDraft'` | ❌ Wave 0 |
| NOTE-03 | Lista agregar/eliminar con fecha | unit + static | check `notes:list`: EXACTAMENTE 8 `.note-card` en index.html (patrón photo-card); boards.js llena textContent + toggle hidden + `.note-del` cableado; unit: formatNoteDate(ts)→'21/12/2026'; modelo {text, addedAt:number} persistido | ❌ Wave 0 |
| NOTE-04 | Nota como imagen con fondo | static-grep + unit + manual | check `notes:export`: `document.fonts.load` + `composeNote` + `fillText` + `toBlob` + `download`; unit: composeNote con stub (papel + ≥1 línea); archivo → manual | ❌ Wave 0 |
| (NAV-03 re) | Guard aplica con foco en canvas/textarea | heredado + manual | `slidercore:unit` ya cubre CANVAS/TEXTAREA (12 asserts ✅); tabindex del canvas + teclado real → manual (check `graf:canvas` puede exigir `tabindex="0"` en index.html) | ✅ unit + ❌ wiring |
| (regresión 5→6) | Suite verde con 6 vistas | proceso (must-have de tarea) | `views:slider` y `aria:carousel` actualizados a 6 EN LA MISMA tarea del HTML — jamás antes (PENDING no aplica: son swaps, no checks nuevos) | ⚠ atómico |
| (MUS-05 re) | Música no se corta + reveal NO se dispara en el tablero | heredado + manual | mus05/mus06/mus07 SIN modificaciones; el fix del trigger puede asertarse: check opcional `reveal:spotify-view` (boards.js/slider.js derivan la vista del form, sin `current === total`); humo manual play→tableros→volver | ✅ + manual |
| (build) | dist singlefile sobrevive la fase | build + static | `build:dist` existente en verde (canvas/overlay/6 vistas sobreviven el inlineado) | ✅ existe |

**Nota crítica de proceso (must-have de tarea, patrón Phase 2):** los checks nuevos van gated con `needsFiles` → PENDING hasta que los artefactos existan (la suite sigue `21 ok · N pendientes · 0 fallas`); el swap 5→6 de `views:slider`+`aria:carousel` es ATÓMICO con el HTML (jamás suite roja); los 21 checks existentes quedan INTACTOS salvo esos dos, que se FORTALECEN (6 exactos, no `>=`).

### Sampling Rate

- **Per task commit:** `node scripts/validate.mjs` (< 5s — invariantes + units puros)
- **Per wave merge:** `npm run validate` (build + todos los checks sobre dist, < 30s)
- **Phase gate:** suite completa verde + **checklist manual de navegador** (los 5 criterios de éxito del ROADMAP uno a uno + humo MUS-05 con la vista tableros incluida)

### Wave 0 Gaps

- [ ] `src/views/boards/boardsCore.js` — módulo puro (sprayDots/clampSize/normalizePoint/coerceStrokes/debounce/wrapText/composeGrafiti/composeNote/formatNoteDate) — puede nacer rojo→verde según disciplina del planner; el check usa needsFiles PENDING hasta que exista
- [ ] `scripts/validate.mjs` — check `boardscore:unit` + checks estáticos `graf:canvas`, `graf:tools`, `graf:eraser`, `graf:overlay`, `graf:undo`, `graf:spray`, `graf:export`, `graf:persist`, `notes:board`, `notes:debounce`, `notes:list`, `notes:export` (todos needsFiles-gated PENDING; suite nunca roja)
- [ ] Framework install: NINGUNO — la infraestructura existe (Node + validate.mjs + vite); solo se extiende

*(El HTML de la vista 6 + swap de checks 5→6 + wiring + boards.css son Wave 1+, igual que Phase 2 partió HTML/wiring y CSS en waves.)*

**Lo que SOLO puede verificarse manual/browser (checklist de fase):**
1. El dibujo SE SIENTE fluido: suavizado cuadrático sin escalones, latencia cero (sensorial — criterio 1).
2. El spray SE VE graffiti: densidad/radio correctos en pantalla; ajustar k del radio y default de densidad si hace falta (sensorial).
3. Nitidez retina real (criterio 3): trazo y export nítidos en el device dpr≥2.
4. Touch físico: el dedo dibuja, la página no scrollea, y el swipe de slides no se dispara desde el canvas (criterio 1 + Pitfall 3).
5. Download PNG: archivo baja con nombre, fondo punk visible (NO transparente), trazo nítido; nota exportada con Special Elite real (criterios 3 y 5).
6. Resize de ventana → trazos re-renderizados en su lugar (criterio 4 / Pitfall 2 y 5).
7. Persistencia: cerrar y reabrir → dibujo y notas (y draft a medio escribir) reaparecen; test de resistencia: escribir basura en `punk:v1:strokes`/`punk:v1:notes`/`punk:v1:noteDraft` y recargar → la app sobrevive y corrige (criterio 4).
8. Overlay punk de limpiar se ve punk y confirma/cancela correctamente; grep visual de que no aparece ningún dialog nativo (criterio 2).
9. Undo ≥10 pasos con trazos reales mezclando brush/spray/eraser — el borrador deshecho restaura lo borrado (criterio 2).
10. Teclado real: foco en canvas (click) → ←/→ NO navegan; foco en textarea → igual; fuera → navegan (NAV-03 en el contexto nuevo).
11. Humo MUS-05 extendido: play → navegar las 6 vistas (el tablero NO revela el player; la vista 5 SÍ) → audio ininterrumpido, UN solo iframe (regresión del reveal).
12. Consola limpia recorriendo todo (sin errores de canvas ni de storage).

## Sources

### Primary (ALTA — verificadas en vivo HOY, 2026-12-21)

- MDN — [touch-action](https://developer.mozilla.org/en-US/docs/Web/CSS/touch-action) (fetch hoy, act. 2026-04-20): "the browser intersects the touch-action values of the touched element and its ancestors, up to the one that implements the gesture" → canvas `none` dentro de contenedor `pan-y` es la arquitectura correcta; `pointercancel` cuando el browser toma el gesto
- MDN — [Optimizing canvas — Scaling for high resolution displays](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API/Tutorial/Optimizing_canvas) (fetch hoy, act. 2026-12-13): patrón dpr exacto (backing = css × dpr + scale del contexto + style size); tips citados (batch de paths, evitar shadowBlur, clearRect vs fillRect)
- MDN — [ResizeObserver](https://developer.mozilla.org/en-US/docs/Web/API/ResizeObserver) (fetch hoy): reporta cambios de content/border box; loop-de-notificaciones y su mitigación
- MDN — [FontFaceSet.load()](https://developer.mozilla.org/en-US/docs/Web/API/FontFaceSet/load) (fetch hoy, act. 2026-06-09): Promise resuelta = fuentes listas antes de `fillText`
- Código real de Phases 1-2 leído completo HOY: `scripts/validate.mjs` (21 checks línea por línea — los recuentos de 5 en `views:slider`/`aria:carousel`, las prohibiciones mus05, el mecanismo needsFiles/PENDING), `src/views/slider.js` (guard keydown:74-80, swipe ignore-canvas:87, `revealPlayer` en `current === total`:61), `src/views/sliderCore.js` (isTypingTarget con CANVAS/TEXTAREA), `src/storage.js` (facade punk:v1:*, try/catch), `src/playlists/service.js` vía validate.mjs (patrón clave-corregida), `index.html` (estructura main/aside/overlay-gate), `src/styles/slides.css` (`touch-action: pan-y` en #view-container:6), `src/styles/shell.css` (margen 440px, nav), `src/config.js` (patrón constantes editables)

### Secondary (MEDIA-ALTA — patrones de plataforma estables, consistentes con las fuentes primarias)

- Curvas cuadráticas por punto medio para suavizado de trazo — MDN Canvas Tutorial (quadraticCurveTo) + patrón universal de drawing boards (FEATURES.md del proyecto lo describe)
- `globalCompositeOperation='destination-out'` para borrador — MDN Compositing (cited en FEATURES.md #6 del proyecto)
- `toBlob` + `createObjectURL` + `<a download>` bajo `file://` — MDN + README vite-plugin-singlefile (verificado en Phase 1)
- Comportamiento click-focus de elementos con `tabindex="0"` (activeElement = canvas) — plataforma estable
- Cuota localStorage ~5MB y límite de área de canvas iOS ~16.7M px — Pitfall 4/8 de la research de proyecto (MEDIA, consistente en browsers)

### Tertiary (BAJA — marcado para validación en navegador)

- `ResizeObserver` disparando exactamente en el momento hidden→visible (0→W): comportamiento estándar de la API (reporta cambios de tamaño al renderizarse), pero la confirmación del timing exacto entra en el checklist manual #6
- Valores de diseño del spray (k del radio ≈ 2.5×size, density default 24, sqrt para uniformidad de área): puntos de partida — el criterio real es sensorial (checklist manual #2)
- Descarga con atributo `download` en iOS Safari errática — probar en el dispositivo final (Phase 4)

## Metadata

**Confidence breakdown:**
- Standard stack: ALTA — cero dependencias nuevas; las 4 APIs clave (touch-action, dpr, ResizeObserver, fonts.load) re-fetch HOY contra MDN con las citas textuales
- Architecture: ALTA — replica el patrón núcleo-puro+wiring de Phases 1-2 (probado con suite en verde); el modelo de trazos vectoriales ya fue decidido por la research de proyecto (STACK/PITFALLS #4) y solo se concreta (normalizados + modes + spray-determinista)
- Pitfalls: ALTA — los 7 críticos (swap-5→6 + revealPlayer, canvas-en-vista-oculta, touch-action, alpha-false/export-transparente, matriz-compuesta, fonts-shape-storage, foco-canvas) tienen prevención estructural verificada contra el código real y el validador existente
- Estética del spray/feel del trazo: MEDIA — valores concretos = punto de partida; el criterio es sensorial y se valida manual (como el glitch en Phase 2)

**Research date:** 2026-12-21
**Valid until:** ~2026-01-20 (30 días — APIs de plataforma estables; no hay releases que vigilar)
