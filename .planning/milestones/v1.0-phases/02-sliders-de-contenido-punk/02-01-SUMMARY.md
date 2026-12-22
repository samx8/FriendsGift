---
phase: 02-sliders-de-contenido-punk
plan: 01
subsystem: ui
tags: [vanilla-js, es-modules, node-assert, validador-nyquist, slider, apg-carousel, data-uri-svg, tdd]

# Dependency graph
requires:
  - phase: 01-fundaciones
    provides: Shell SPA con #view-container + .player-layer, validate.mjs (13 checks + mecanismo needsFiles/PENDING), src/config.js con DEFAULT_PLAYLIST_URL, check mus05 (prohibiciones grep sobre src/), patrón núcleo-puro-importable-en-Node (normalize.js)
provides:
  - src/views/sliderCore.js — núcleo PURO del slider con 3 exports: nextIndex (circular 1..total), classifySwipe (umbral 50px + dominancia horizontal), isTypingTarget (guard INPUT/TEXTAREA/SELECT/CANVAS/contentEditable) — contrato FIJADO para 02-02/02-03
  - check slidercore:unit en validate.mjs — 20 asserts unit corriendo en Node desde Wave 0 (✅)
  - 7 checks estáticos nuevos needsFiles-gated (nav02:dots, nav03:keyboard, nav04:swipe, nav05:transition, nav06:fonts-slides, nav07:photos, aria:carousel) — el contrato Nyquist completo de Phase 2, en ⏭ PENDING hasta que 02-02/02-03 entreguen slider.js/slides.css
  - DEFAULT_PHOTOS en src/config.js — 6 entradas { src, caption, alt } con data-URI SVG punk + comentario PEGÁ ACÁ TUS FOTOS (patrón DEFAULT_PLAYLIST_URL)
affects: [02-02 (wiring DOM slider.js + index.html APG), 02-03 (slides.css punk), 03-grafiti (reusa isTypingTarget para el canvas)]

# Tech tracking
tech-stack:
  added: [] # cero dependencias nuevas — node:assert + import dinámico, ya existentes de Phase 1
  patterns: [núcleo-puro-importable-en-Node (patrón normalize.js de Phase 1), needsFiles-gated → PENDING (suite jamás roja), constantes editables con comentario prominente (patrón DEFAULT_PLAYLIST_URL), TDD RED/GREEN con commits separados]

key-files:
  created:
    - src/views/sliderCore.js
  modified:
    - scripts/validate.mjs
    - src/config.js

key-decisions:
  - "TDD RED/GREEN con needsFiles: RED = check slidercore:unit anclado PENDING (suite verde, exit 0), GREEN = módulo puro → checks ✅ inmediato. 2 commits atómicos (test a7daec8 → feat baffce4) en vez de 1"
  - "NAV-02/03/04/07 NO marcados completos en REQUIREMENTS.md: este plan (Wave 0) fija el CONTRATO (unit + checks estáticos, hoy ⏭ PENDING); las features de usuario las entregan 02-02/02-03 — el mark-complete se hace al cerrar esos planes, no acá (marcarlos ahora sería trazar false-completion)"
  - "DEFAULT_PHOTOS = EXACTAMENTE 6 entradas data-URI SVG (no picsum): offline-proof bajo file://, determinista, cero assets (est02:textures sigue ✅ contando 0 imágenes en src/) — el wiring de 02-02 iguala cards.length === DEFAULT_PHOTOS.length"

patterns-established:
  - "Check unit Wave 0: check('name', ['modulo.js'], async () => { const {...} = await import(...); assert... }) — replicable para cualquier módulo puro futuro"
  - "Check estático por requisito con needsFiles de artefactos futuros: exige EXACTAMENTE lo que el requisito necesita, PENDING hasta que exista el archivo, jamás FAIL en Wave 0"
  - "mus05-lección aplicada: cero strings prohibidos (innerHTML/appendChild(/removeChild(/.destroy(/import() NI SIQUIERA en comentarios de src/*.js — verificado con grep en cada tarea"

requirements-completed: [] # NAV-02/03/04/07 figuran en frontmatter del PLAN como targets, pero las features de usuario las entregan 02-02/02-03 — ver "Deviations" y "Next Phase Readiness"

# Metrics
duration: 3min
completed: 2026-12-21
---

# Phase 2 Plan 1: Wave 0 — sliderCore + Contrato Nyquist del Validador + DEFAULT_PHOTOS Summary

**Núcleo puro del slider testeable en Node (slidercore:unit ✅ con 20 asserts) + 7 checks estáticos needsFiles-gated en ⏭ PENDING que fijan el contrato Nyquist de NAV-01..07 + DEFAULT_PHOTOS (6 data-URI SVG editables) — suite en `14 ok · 7 pendientes · 0 fallas` sin un solo FAIL en todo el plan.**

## Performance

- **Duration:** 3 min
- **Started:** 2026-12-21T22:22:32Z
- **Completed:** 2026-12-21T22:25:20Z
- **Tasks:** 3 (Task 1 en 2 commits por TDD RED/GREEN)
- **Files modified:** 3 (1 creado, 2 modificados)

## Accomplishments
- `src/views/sliderCore.js`: 3 funciones puras (nextIndex/classifySwipe/isTypingTarget) con top-level 100% libre de DOM/storage — importables en Node, cero window/document/localStorage, cero strings prohibidos por mus05
- `scripts/validate.mjs`: 8 checks nuevos (slidercore:unit ✅ verde en Wave 0 + nav02..nav07/aria ⏭ PENDING gated a artefactos de 02-02/02-03) — los 13 checks de Phase 1 byte a byte intactos (diff: 119 inserciones, 0 borrados)
- `src/config.js`: DEFAULT_PHOTOS con 6 entradas { src, caption, alt } data-URI SVG punk + comentario prominente PEGÁ ACÁ TUS FOTOS — DEFAULT_PLAYLIST_URL intacto (contrato mus02 ✅)
- Suite verificada por doble vía: `node scripts/validate.mjs` → `14 ok · 7 pendientes · 0 fallas` Y `npm run validate` (build + suite) → idéntico con `✅ build:dist`

## Task Commits

Cada task se commiteó atómicamente (Task 1 es TDD → 2 commits):

1. **Task 1 (RED): check slidercore:unit** — `a7daec8` (test) — 20 asserts + needsFiles → ⏭ PENDING, suite verde
2. **Task 1 (GREEN): src/views/sliderCore.js** — `baffce4` (feat) — los 3 exports puros, check ✅
3. **Task 2: 7 checks estáticos** — `268d950` (feat) — nav02:dots, nav03:keyboard, nav04:swipe, nav05:transition, nav06:fonts-slides, nav07:photos, aria:carousel → 14 ok · 7 pendientes · 0 fallas
4. **Task 3: DEFAULT_PHOTOS** — `0d6aaad` (feat) — 6 data-URI SVG + comentario PEGÁ ACÁ TUS FOTOS

## Files Created/Modified
- `src/views/sliderCore.js` (creado) — núcleo puro: nextIndex (circular 1..total con delta con signo > total), classifySwipe ({dx,dy,threshold=50} → 'next'|'prev'|null con dominancia horizontal, izquierda=avanzar), isTypingTarget (guard de foco para el input del playlist hoy y el canvas de Phase 3 mañana)
- `scripts/validate.mjs` (modificado) — 8 checks nuevos insertados ENTRE views:placeholder (intacto, se reemplaza en 02-02) y build:dist; asserts con los valores CORREGIDOS del checker (classifySwipe: dx=50→'prev', dx=-50→'next'; regex nav06 `[a-z0-9-]+` admite font-p5)
- `src/config.js` (modificado) — bloque DEFAULT_PHOTOS agregado AL FINAL, debajo del export DEFAULT_PLAYLIST_URL (que quedó byte a byte igual)

## Decisions Made
- **TDD con needsFiles:** el RED se commitea como check PENDING (la suite NO se roja — el validador de 3 estados ✅/⏭/❌ trata archivo-faltante como ⏭, no ❌); el GREEN crea el módulo y el check pasa a ✅
- **Requirements no marcados aún:** NAV-02/03/04/07 quedan Pending en REQUIREMENTS.md hasta que 02-02/02-03 entreguen las features (los checks que las exigen están ⏭ justo ahora — esa es la prueba de que aún no existen)
- **Cero assets de imagen:** los placeholders son strings data-URI, no archivos — el check est02:textures (0 imágenes en src/) sigue ✅

## Deviations from Plan

**Ninguno de fondo — el plan se ejecutó tal cual está escrito** (los asserts de classifySwipe y el regex nav06 ya venían CORREGIDOS por el checker, commits 07ee9a2/8b38c99). Dos notas de proceso (no alteran el alcance):

### Auto-fixed Issues

**1. [Proceso - TDD] Task 1 dividida en 2 commits (RED/GREEN) en vez de 1**
- **Found during:** Task 1 (tdd="true")
- **Issue:** el flujo TDD exige commit separado para el test que falla y la implementación que lo hace pasar
- **Fix:** RED = bloque slidercore:unit solo (⏭ PENDING porque sliderCore.js no existe — el equivalente a "failing" en el semáforo de 3 estados del validador) → commit test; GREEN = módulo → commit feat
- **Files modified:** scripts/validate.mjs (RED), src/views/sliderCore.js (GREEN)
- **Verification:** RED: 13 ok · 1 pendientes · 0 fallas (exit 0); GREEN: 14 ok · 0 pendientes · 0 fallas
- **Committed in:** a7daec8 + baffce4

**2. [Proceso - Trazabilidad] requirements mark-complete OMITIDO a propósito**
- **Found during:** fase de metadata (post-tasks)
- **Issue:** el frontmatter del plan lista NAV-02/03/04/07, pero marcarlos completos ahora sería falso: los 7 checks que exigen esas features están ⏭ PENDING y las features de usuario (dots/teclado/swipe/carrusel visibles) las entregan 02-02/02-03
- **Fix:** REQUIREMENTS.md queda sin tocar; el executor de 02-03 (o el verificador de fase) hace el mark-complete cuando los checks pasen a ✅
- **Files modified:** ninguno (decisión de no-edición)
- **Verification:** grep en REQUIREMENTS.md: NAV-02/03/04/07 siguen "Pending" — consistente con los 7 ⏭ del validador
- **Committed in:** n/a

---

**Total deviations:** 0 de código (2 notas de proceso documentadas)
**Impact on plan:** Ninguno — suite verde en los 4 boundaries de commit, contrato Nyquist fijado tal como el plan exige.

## Issues Encountered
- `.planning/idea.md` figura como untracked PREVIO a la ejecución (visible en el primer git status) — archivo del usuario, fuera del alcance del plan: NO se commiteó ni se ignoró (decisión pendiente del usuario). Sin impacto en la suite.
- Mojibake de UTF-8 en la salida de Select-String de PowerShell (solo display): los checks del validador que grepean 'PEGÁ ACÁ TUS FOTOS' pasan ✅, lo que confirma que el contenido de config.js es correcto.

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- **Listo para 02-02 (Wave 1):** sliderCore.js exporta el contrato exacto que el wiring consume (`import { nextIndex, classifySwipe, isTypingTarget } from './sliderCore.js'`); DEFAULT_PHOTOS lista para poblarse vía `setAttribute('src')`/`textContent` (NUNCA innerHTML — mus05); los checks nav02/nav03/aria pasan a ✅ en cuanto exista `src/views/slider.js` + el HTML APG (5 vistas, dots, aria-roledescription)
- **02-03 (Wave 2):** los checks nav04/nav05/nav06/nav07 exigen además `src/styles/slides.css` (touch-action: pan-y, steps() glitch, scroll-snap, tokens por data-view) — las especificaciones exactas están EN los asserts de cada check
- **Al cerrar 02-02/02-03:** reemplazar views:placeholder → views:slider EN LA MISMA tarea que cambia el HTML (jamás suite roja); marcar NAV-02..07 completos cuando los checks lo confirmen
- Pendiente heredado: UAT manual de Phase 1 en dispositivo (01-04-UAT.md)

---

## Self-Check: PASSED

- ✅ `src/views/sliderCore.js` existe en disco
- ✅ Commit `a7daec8` (test RED) presente en git log
- ✅ Commit `baffce4` (feat GREEN) presente en git log
- ✅ Commit `268d950` (feat 7 checks) presente en git log
- ✅ Commit `0d6aaad` (feat DEFAULT_PHOTOS) presente en git log
- ✅ `node scripts/validate.mjs` exit 0 → `VALIDACIÓN: 14 ok · 7 pendientes · 0 fallas`
- ✅ `npm run validate` exit 0 → build ✅ + mismo resultado

---
*Phase: 02-sliders-de-contenido-punk*
*Completed: 2026-12-21*
