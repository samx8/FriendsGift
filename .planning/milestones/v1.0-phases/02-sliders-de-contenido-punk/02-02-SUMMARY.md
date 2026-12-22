---
phase: 02-sliders-de-contenido-punk
plan: 02
subsystem: ui
tags: [vanilla-js, apg-carousel, pointer-events, toggle-only, aria-live, reveal-player, validador-nyquist]

# Dependency graph
requires:
  - phase: 02-sliders-de-contenido-punk (plan 02-01)
    provides: sliderCore.js con exports nextIndex/classifySwipe/isTypingTarget (contrato fijado), DEFAULT_PHOTOS (6 data-URI SVG) en config.js, 7 checks needsFiles-gated ⏭ PENDING en validate.mjs (nav02..nav07 + aria), mecanismo ✅/⏭/❌ del validador
  - phase: 01-fundaciones
    provides: Shell SPA (#view-container + .player-layer hermana, contrato mus05/mus06/mus07), collapse.js con toggle+save KEY 'player', boot de 5 pasos en main.js, check views:placeholder (reemplazado acá)
provides:
  - index.html — carrusel APG definitivo de 5 vistas estáticas (3 texto + fotos + Spotify): main role=region aria-roledescription=carousel aria-live=polite aria-atomic=false, 5 secciones role=group + aria-roledescription=slide + aria-label "N de 5", #nav-dots con 5 .nav-dot (dot actual aria-disabled), contador aria-hidden, 6 figures .photo-card vacíos con img lazy 480x360, #playlist-form en la vista 5 (IDs intactos)
  - src/views/slider.js — initSlider: wiring toggle-only completo (prev/next, dots con salto directo, keydown global con guard isTypingTarget, swipe Pointer Events umbral 50px + dominancia horizontal + guard de interactivos, fotos pobladas con setAttribute/textContent, clases enter-left/right limpiadas en animationend + timeout) — 0 innerHTML/appendChild/removeChild/setInterval
  - revealPlayer() export en src/player/collapse.js — mismo contrato que el toggle del ♪: classList.remove('is-collapsed') + save(KEY,{collapsed:false}), no-op si ya visible, jamás auto-colapsa al salir
  - main.js — boot con initSlider en el slot 4 (orden intacto: storage → player → collapse → slider → gate); wiring del form sin cambios
  - check views:slider en validate.mjs (REEMPLAZA a views:placeholder, exige MÁS: 5 vistas + 4 ids nav + 5 dots + wiring slider.js) — suite en 17 ok · 4 pendientes · 0 fallas
  - src/views/placeholder.js BORRADO (su lógica circular vive en sliderCore.nextIndex)
affects: [02-03 (slides.css punk — los 4 checks ⏭ restantes especifican exactamente qué exigir), 03-grafiti (isTypingTarget ya cableado a nivel document), verificación manual MUS-05 con navegación real]

# Tech tracking
tech-stack:
  added: [] # cero dependencias nuevas — Pointer Events / aria / setTimeout / classList, todos APIs de plataforma
  patterns: [HTML estático + JS toggle-only (solo hidden/clases/atributos/textContent), swap de check atómico con el HTML (suite jamás roja), reveal-vía-clase del player persistente (jamás montar embed propio), guard de foco leído en el keydown (document.activeElement), swipe down→up sin setPointerCapture con pointercancel]

key-files:
  created:
    - src/views/slider.js
  modified:
    - index.html
    - scripts/validate.mjs
    - src/player/collapse.js
    - src/main.js
  deleted:
    - src/views/placeholder.js

key-decisions:
  - "Swap views:placeholder→views:slider hecho EN LA MISMA tarea que el cambio de HTML (contrato del orquestador): la suite pasó de 14 ok · 7 pendientes a 13 ok · 8 pendientes (Task 1) y a 17 ok · 4 pendientes (Task 2) sin un solo FAIL en ningún boundary"
  - "revealPlayer replica EXACTAMENTE el contrato del toggle ♪ (una clase CSS + save persistente); no-op sin write de storage si el player ya está visible; NUNCA auto-colapsa al salir del slide 5 (pelea con la intención del usuario)"
  - "Teclado ←/→ GLOBAL a nivel document con guard isTypingTarget (desviación consciente del APG, pedida por NAV-03); los botones siguen operables por tab para AT; el iframe de Spotify consume sus propias teclas gratis"
  - "NAV requirements SIN mark-complete aún: views:slider/nav02/nav03/aria ya están ✅ pero nav04/05/06/07 siguen ⏭ esperando slides.css (02-03) — misma lógica de trazabilidad de 02-01, el mark-complete se hace al cerrar 02-03"

patterns-established:
  - "Reveal-vía-clase: exponer estado persistente de otra capa con una función mínima que replica su contrato de escritura (revealPlayer ≡ toggle con collapsed:false) — sin acoplarse a internals"
  - "Guard de gestos en el contenedor: pointerdown ignora targets dentro de button/a/input/textarea/select/canvas con closest() — el swipe no secuestra el form ni los dots"
  - "Animación reiniciable: limpiar clases → void el.offsetWidth (reflow) → agregar direccional; cleanup doble (animationend once + timeout de seguridad)"

requirements-completed: [] # El frontmatter del PLAN lista NAV-01/02/03/04/06/07, pero NO se marcan aún: 4 checks (nav04/05/06/07) siguen ⏭ PENDING esperando slides.css de 02-03 y el mark-complete se hará al cerrar ese plan (decisión heredada de 02-01 — evitar false-completion)

# Metrics
duration: 2min
completed: 2026-12-21
---

# Phase 2 Plan 2: HTML APG 5 Vistas + Wiring del Slider + Reveal del Player Summary

**Carrusel APG de 5 vistas estáticas con wiring toggle-only (prev/next, dots con salto directo, teclado ←/→ con guard de foco, swipe Pointer Events 50px) y revealPlayer del reproductor persistente en el slide Spotify — placeholder.js eliminado y suite en `17 ok · 4 pendientes · 0 fallas` sin un solo FAIL.**

## Performance

- **Duration:** 2 min
- **Started:** 2026-12-21T22:29:55Z
- **Completed:** 2026-12-21T22:32:00Z
- **Tasks:** 2
- **Files modified:** 5 (1 creado, 3 modificados, 1 borrado)

## Accomplishments
- `index.html`: el placeholder de 4 vistas pasó al carrusel APG definitivo de 5 vistas (3 texto + fotos + Spotify) — `aria-roledescription="carousel"` + `aria-live="polite"` + `aria-atomic="false"` en el main, `role="group"` + `aria-roledescription="slide"` + `aria-label="N de 5"` ×5, `#nav-dots` con 5 `.nav-dot` (dot 1 `aria-disabled` inicial), contador `aria-hidden` `1/5`, 6 `<figure class="photo-card">` vacíos con `img loading="lazy" width="480" height="360"`, y `#playlist-form` reubicado en la vista 5 con los 5 IDs intactos (el aside queda solo con `#embed-iframe` — mus05/mus06 intactos)
- `src/views/slider.js` (nuevo): `initSlider` con toda la navegación — la matemática y el guard viven en sliderCore (testeado), el módulo solo alterna `hidden`/clases/atributos/`textContent` (cero strings prohibidos por mus05, ni siquiera en comentarios)
- `src/player/collapse.js`: `revealPlayer()` exportada — el slide Spotify REVELA el player persistente con una clase CSS; el iframe jamás se toca (R2-safe, un solo createController)
- `src/main.js`: boot con `initSlider` en el slot de initViews (después de initCollapse, antes de initGate); el wiring del `#playlist-form` quedó byte a byte igual aunque el form ahora viva en la vista 5 (hidden ≠ ausente del DOM)
- `scripts/validate.mjs`: check `views:placeholder` REEMPLAZADO por `views:slider` EN LA MISMA tarea que el HTML — el nuevo check exige MÁS (5 secciones + 4 ids de nav + exactamente 5 dots + wiring en slider.js); `src/views/placeholder.js` borrado con `git rm`
- Estados de suite verificados en cada boundary: 14 ok · 7 ⏭ (inicio) → 13 ok · 8 ⏭ (Task 1, suite verde) → **17 ok · 4 ⏭ · 0 fallas** (Task 2, `npm run validate` con build exit 0)

## Task Commits

Cada task se commiteó atómicamente:

1. **Task 1: HTML APG 5 vistas + dots + form a la vista 5 + swap views:placeholder→views:slider** — `15fd75e` (feat) — index.html + validate.mjs en el MISMO commit
2. **Task 2: revealPlayer + slider.js (wiring toggle-only) + boot initSlider + baja placeholder.js** — `65c06fe` (feat) — 4 archivos

## Files Created/Modified
- `index.html` (modificado) — 5 vistas APG + #nav-dots + contador aria-hidden + 6 figures + #playlist-form en la vista 5 + aside minimal (embed-slot intacto); head/gate/scripts API SIN tocar
- `scripts/validate.mjs` (modificado) — SOLO el bloque views:placeholder → views:slider (los otros 13 checks byte a byte intactos)
- `src/views/slider.js` (creado) — initSlider: wiring nav/dots/teclado/swipe/fotos/reveal (~90 líneas toggle-only)
- `src/player/collapse.js` (modificado) — revealPlayer() agregada AL FINAL; initCollapse e imports intactos
- `src/main.js` (modificado) — 2 cambios quirúrgicos: import + bloque del boot paso 4
- `src/views/placeholder.js` (borrado) — su lógica circular vive en sliderCore.nextIndex

## Decisions Made
- **Swap atómico check+HTML (Task 1):** views:slider quedó ⏭ PENDING (slider.js no existía aún) pero la suite NUNCA se roja — exactamente el contrato del orquestador; el check nuevo exige estrictamente más que el viejo
- **revealPlayer con no-op sin write:** si el player ya está visible, no hay `save()` — evita escrituras de storage innecesarias y respeta el estado existente
- **Teclado global con guard (desviación APG documentada):** NAV-03 pide ←/→ globales; el guard `isTypingTarget` evita robar flechas al input del playlist (y mañana al canvas de Phase 3)
- **Requirements no marcados aún:** ver `requirements-completed` en frontmatter — los checks ✅ de hoy (views:slider/nav02/nav03/aria) prueban la capa de comportamiento/estructura, pero NAV-04/05/06/07 esperan slides.css; el mark-complete masivo se hace al cerrar 02-03

## Deviations from Plan

**Ninguno de código — el plan se ejecutó tal cual está escrito** (HTML y slider.js verbatim de los bloques prescriptos). Dos notas de proceso documentadas:

### Auto-fixed Issues

**1. [Proceso - Criterio vs plan] El string "views:placeholder" sobrevive en un comentario que el propio plan prescribe verbatim**
- **Found during:** Task 1 (verificación de acceptance criteria)
- **Issue:** el criterio dice "validate.mjs ya NO contiene el string `views:placeholder`", PERO el bloque de reemplazo que el plan prescribe con "EXACTAMENTE este bloque" incluye el comentario `// ── ... (reemplaza a views:placeholder — Phase 2) ──`, que CONTIENE ese string — el plan se contradice a sí mismo
- **Fix:** se respetó la acción (bloque verbatim, que es la instrucción operativa); el CHECK `views:placeholder` está eliminado del listado de la suite (0 líneas en la salida), y la única ocurrencia restante del string es la del comentario prescrito (verificado: exactamente 1)
- **Files modified:** scripts/validate.mjs (tal cual el plan lo pide)
- **Verification:** `node scripts/validate.mjs` → views:placeholder DESAPARECIÓ del listado; grep: 1 ocurrencia (comentario)
- **Committed in:** 15fd75e

**2. [Proceso - Comentario] Comentario R1 sobre `<main>` actualizado al nuevo rol del bloque**
- **Found during:** Task 1 (edición de index.html)
- **Issue:** el comentario inmediato sobre `<main>` decía "Las vistas placeholder se alternan acá (plan 01-03)" — habría quedado mentindo sobre el bloque que justo se reemplaza
- **Fix:** actualizado a "El carrusel APG de 5 vistas se alterna acá (plan 02-02)" — cambio SOLO de comentario, sin impacto en ningún check
- **Files modified:** index.html
- **Verification:** suite verde en el boundary de Task 1
- **Committed in:** 15fd75e

---

**Total deviations:** 0 de código (2 notas de proceso documentadas)
**Impact on plan:** Ninguno — suite verde en ambos boundaries de commit; HTML y wiring verbatim del plan.

## Issues Encountered
- Verificación manual de navegador (sección `<verification>` del plan: `npm run dev` con red — NEXT/PREV recorriendo 5 vistas, click en dot 4 → contador 4/5, flechas no navegando mientras se escribe en el input, reveal del player colapsado al entrar a la vista 5, UN solo iframe en DevTools) queda como checklist humano pendiente — patrón idéntico al UAT de Phase 1 (01-04-UAT.md); todo lo automatizable ya está en verde por los 4 checks que pasaron a ✅
- `.planning/idea.md` sigue untracked (archivo del usuario, visible desde 02-01) — fuera del alcance: no se commitea ni se ignora

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- **Listo para 02-03 (Wave 2, slides.css):** los 4 checks ⏭ (nav04:swipe, nav05:transition, nav06:fonts-slides, nav07:photos) ya tienen TODOS sus artefactos JS/HTML listos y especifican exactamente qué exigir del CSS: `touch-action: pan-y`, `@keyframes` glitch-in-left/right + steps() + tachon-flicker (sin `transition: all` ni background-position), 3 tokens `--font-*` distintos por `data-view` 1-3, `scroll-snap-type/align` + estilos de figcaption
- `slider.js` ya usa las clases `enter-left`/`enter-right`, `animationend` y el reflow `offsetWidth` que nav05 exige del JS — el CSS solo tiene que definir las animaciones
- El HTML ya trae el contenido lorem definitivo (nav06) y las 6 figures vacías que nav07 cuenta; DEFAULT_PHOTOS ya se vuelca con setAttribute/textContent en cada boot
- Pendiente heredado: UAT manual de Phase 1 en dispositivo (01-04-UAT.md) + checklist manual de esta plan (arriba)

---

## Self-Check: PASSED

- ✅ `src/views/slider.js` existe en disco; `src/views/placeholder.js` NO existe
- ✅ Commit `15fd75e` (Task 1) presente en git log
- ✅ Commit `65c06fe` (Task 2) presente en git log
- ✅ `node scripts/validate.mjs` exit 0 → `VALIDACIÓN: 17 ok · 4 pendientes · 0 fallas`
- ✅ `npm run validate` exit 0 → build ✅ + mismo resultado; los 4 pendientes son EXACTAMENTE nav04:swipe, nav05:transition, nav06:fonts-slides, nav07:photos (todos por falta de src/styles/slides.css)
- ✅ grep src/: 0 innerHTML/appendChild(/removeChild(/setInterval(/.destroy(/import( — mus05 en verde sin tocar sus checks

---
*Phase: 02-sliders-de-contenido-punk*
*Completed: 2026-12-21*
