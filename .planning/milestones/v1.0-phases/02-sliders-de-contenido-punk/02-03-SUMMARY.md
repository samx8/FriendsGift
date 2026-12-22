---
phase: 02-sliders-de-contenido-punk
plan: 03
subsystem: ui
tags: [css-glitch, steps-animation, scroll-snap, touch-action, punk-typography, pseudo-elementos, cascade-order, validador-nyquist]

# Dependency graph
requires:
  - phase: 02-sliders-de-contenido-punk (planes 02-01 y 02-02)
    provides: slider.js que alterna enter-left/enter-right + aria-disabled en dots (cleanup animationend + reflow offsetWidth), HTML APG de 5 vistas (lorem ×3, .photo-strip con 6 figures, form en vista 5), 4 checks ⏭ needsFiles-gated (nav04/05/06/07) que especifican qué exigir del CSS, contrato est0456:fonts sobre shell.css
  - phase: 01-fundaciones-punk-shell-spa-audio-persistente
    provides: tokens.css (--punk-*/--font-* única fuente de verdad), textures.css (.noise::after = textura → el tachón debía ir en ::BEFORE), presupuesto de performance (solo transform/opacity), boot de main.js con orden de imports
provides:
  - src/styles/slides.css — capa punk completa (~90 líneas): glitch-in-left/right .30s steps(5,end) solo transform/opacity, tachón flicker en ::BEFORE (no pisa la textura .noise::after), prefers-reduced-motion, tipografía por data-view (1=--font-gd, 2=--font-p5, 3=--font-gd-alt; 4/5=--font-body), dots punk (activo rojo escalado vía [aria-disabled="true"]), photo-strip scroll-snap + captions zine con tape, #view-container touch-action: pan-y
  - src/styles/shell.css — limpio: 0 selectores .view (migrados), nav punk #view-nav > button (hijos directos, no pisa los dots nietos) con var(--font-gd)/borde rojo/rotación, #welcome-gate + modo offline intactos — est0456:fonts sigue verde
  - src/main.js — import './styles/slides.css' DESPUÉS de shell.css (orden de cascada)
  - Suite COMPLETA en verde: npm run validate → VALIDACIÓN: 21 ok · 0 pendientes · 0 fallas (exit 0)
  - 02-03-UAT.md — checkpoint auto-aprobado con checklist manual de 11 pasos (pending-human-device-test)
  - NAV-01..07 marked-complete en REQUIREMENTS.md (los 3 requisitos restantes de la fase cerrados)
affects: [03-grafiti (isTypingTarget ya cableado + slides.css como ejemplo de capa de estética por dominio), 04-pulido (prefers-reduced-motion ya incluido; UAT sensorial pendiente hereda a la verificación de entrega), /gsd-verify-work 2]

# Tech tracking
tech-stack:
  added: [] # cero dependencias nuevas — @keyframes/steps()/scroll-snap/touch-action son CSS de plataforma
  patterns: [animaciones reiniciables por clase direccional limpiada en animationend (el CSS completa el ciclo que slider.js abre), tachón en ::BEFORE para no pisar la pseudo-capa de textura (.noise::after), selector de hijos directos (#view-nav > button) para no filtrar estilo a nietos, cascada por orden de import (slides.css gana sobre cualquier regla residual), solo transform/opacity animados + @media prefers-reduced-motion]

key-files:
  created:
    - src/styles/slides.css
    - .planning/phases/02-sliders-de-contenido-punk/02-03-UAT.md
  modified:
    - src/main.js
    - src/styles/shell.css

key-decisions:
  - "Tachón en ::BEFORE (resolución de conflicto de pseudo-elementos del plan): .noise::after es la textura de ruido de textures.css — animar el tachón en ::after la habría pisado durante los 300ms"
  - "Selector #view-nav > button (hijos DIRECTOS): los 5 .nav-dot son nietos (dentro de #nav-dots) y NO reciben el estilo de botón grande — quedan como círculos chicos punk"
  - "Import de slides.css DESPUÉS de shell.css en main.js: gana la cascada sobre cualquier regla residual sin necesidad de !important ni especificidad artificial"
  - "Mark-complete de los 7 NAV al cerrar Tasks 1-2 (NAV-03/04 quedaron pendientes desde 02-01/02-02 a propósito): los 4 checks ⏭ pasaron a ✅ con slides.css — sin false-completion"
  - "Checkpoint 02-03 auto-aprobado en auto mode: verificación manual (glitch sensorial, swipe real, guard de foco, audio con navegación real) queda en 02-03-UAT.md como pending-human-device-test (patrón idéntico al 01-04-UAT.md de Phase 1)"

patterns-established:
  - "Capa de estética por dominio en su propio archivo CSS (slides.css = todo lo de sliders; shell.css = gate+layout+nav+offline) con import ordenado por cascada"
  - "Pseudo-elementos repartidos por capa: ::after reservado para textura del host (.noise), decoración efímera de entrada en ::before"
  - "Animación de entrada 100% CSS controlada por clase que el wiring agrega/quita — el archivo de estilos nunca conoce el JS"

requirements-completed: [NAV-01, NAV-02, NAV-03, NAV-04, NAV-05, NAV-06, NAV-07] # los 7 de la fase: NAV-01/02/05/06/07 de este plan + NAV-03/04 heredados de 02-01/02-02 (cerrados acá al pasar los 4 checks ⏭ a ✅)

# Metrics
duration: 2min
completed: 2026-12-21
---

# Phase 2 Plan 3: Slides.css Punk + Migración Shell + Checkpoint Summary

**Capa punk completa sobre el carrusel APG: glitch steps() con tachón flicker en ::BEFORE, tipografía por-slide con 3 tokens display distintos, carrusel scroll-snap con captions zine, touch-action pan-y y nav punk re-estilizado — suite en `21 ok · 0 pendientes · 0 fallas` y NAV-01..07 cerrados.**

## Performance

- **Duration:** 2 min
- **Started:** 2026-12-21T22:35:09Z
- **Completed:** 2026-12-21T22:37:07Z
- **Tasks:** 3 (2 auto + 1 checkpoint auto-aprobado)
- **Files modified:** 4 (2 creados, 2 modificados)

## Accomplishments
- `src/styles/slides.css` (nuevo, verbatim del plan): transición glitch de entrada `.30s steps(5, end)` con jitter de translateX/skew ida-vuelta + tachón rojo flicker en `::BEFORE` (la salida sigue siendo corte seco vía `hidden`); `prefers-reduced-motion` incluido; tipografía por `data-view` (vista 1=Permanent Marker, 2=Rubik Glitch, 3=Sedgwick Ave Display, 4/5 y captions=Special Elite); dots punk con activo rojo escalado por `[aria-disabled="true"]`; photo-strip con `scroll-snap-type: x mandatory` + captions zine con tape; `#view-container { touch-action: pan-y; }`
- `src/styles/shell.css`: TODAS las reglas `.view` eliminadas (grep `\.view` = 0; viven solo en slides.css), nav placeholder reemplazado por nav punk con `#view-nav > button` (fuente hand-drawn, borde rojo, rotación ±1deg, hover rojo) y `#nav-counter` en typewriter — `#welcome-gate`, `#view-container` (layout de margen 440px) y `body.player-offline::after` intactos; **est0456:fonts sigue ✅**
- `src/main.js`: `import './styles/slides.css';` agregado debajo de `import './styles/shell.css';` (cascada garantizada)
- Suite: los 4 checks ⏭ (nav04:swipe, nav05:transition, nav06:fonts-slides, nav07:photos) pasaron a ✅ — `npm run validate` → **`VALIDACIÓN: 21 ok · 0 pendientes · 0 fallas`** (exit 0, build fresco 19.63 kB)
- `02-03-UAT.md` creado: checkpoint auto-aprobado (auto mode) con la checklist manual de 11 pasos `pending-human-device-test` (cada uno con resultado esperado) + estado de la verificación automatizada
- `REQUIREMENTS.md`: NAV-01..07 marcados completos (fase 2 al 100% en requisitos)

## Task Commits

Cada task se commiteó atómicamente:

1. **Task 1: slides.css completo — glitch steps() + tipografía por-slide + scroll-snap + touch-action + import** — `53c2c67` (feat) — src/styles/slides.css + src/main.js
2. **Task 2: Migración de shell.css + nav punk re-estilizado (var(--font-gd) en botones)** — `c2ad03c` (refactor) — src/styles/shell.css
3. **Task 3: CHECKPOINT auto-aprobado (human-verify)** — sin commit de código; verificación automatizada re-corrida en verde + `02-03-UAT.md` registrado (commiteado en el commit de metadata del plan)

## Files Created/Modified
- `src/styles/slides.css` (creado) — capa punk completa: glitch/tachón/reduced-motion + tipografía por-slide + dots + scroll-snap/captions zine + touch-action (~90 líneas, 0 hex, 0 transition:all, 0 background-position)
- `src/main.js` (modificado) — 1 cambio quirúrgico: el import de slides.css después de shell.css
- `src/styles/shell.css` (modificado) — reglas .view fuera, nav punk adentro, gate/offline intactos (−14/+9 líneas netas)
- `.planning/phases/02-sliders-de-contenido-punk/02-03-UAT.md` (creado) — checklist UAT de 11 pasos pending-human-device-test

## Decisions Made
- **Tachón en ::BEFORE:** el conflicto de pseudo-elementos ya venía resuelto en el plan (`.noise::after` = textura); el CSS verbatim lo respeta y los greps lo confirman (`enter-left::before` = 2, `enter-left::after` = 0)
- **Especificidad por estructura, no por fuerza:** `#view-nav > button` excluye a los dots nietos; el import ordenado evita cualquier pelea de cascada con reglas residuales
- **Mark-complete masivo ahora:** los 7 NAV quedaron marcados al verificar la suite 21/21 — misma lógica anti-false-completion de 02-01/02-02 (se marcaban solo cuando sus checks estaban en verde)
- **Checkpoint auto-aprobado:** en auto mode el gate human-verify se aprueba solo; lo sensorial (glitch SE VE punk, swipe en gesto real, audio con navegación real, UN solo iframe) quedó documentado paso a paso en 02-03-UAT.md para el dispositivo del usuario

## Deviations from Plan

**Ninguno de código — el plan se ejecutó tal cual está escrito** (slides.css y nav punk verbatim de los bloques prescriptos). Dos notas de proceso documentadas:

### Auto-fixed Issues

**1. [Proceso - Criterio vs plan] El comentario prescrito del nav menciona ".nav-dot" que el criterio prohíbe como REGLA**
- **Found during:** Task 2 (verificación de acceptance criteria)
- **Issue:** el criterio dice shell.css "sin `.nav-dot`", PERO el bloque nav que el plan prescribe con "por EXACTAMENTE" incluye el comentario `/* Solo los botones DIRECTOS (prev/next): el selector no debe caer sobre los .nav-dot de #nav-dots */` — el plan se contradice a sí mismo (mismo patrón que 02-02 Task 1)
- **Fix:** se respetó la acción (bloque verbatim, instrucción operativa); grep final: 2 ocurrencias de "nav-dot" AMBAS en comentarios, 0 reglas `.nav-dot` (no hay duplicación real de estilos — 0 @keyframes, 0 photo-strip en shell.css)
- **Files modified:** src/styles/shell.css (tal cual el plan lo pide)
- **Verification:** `node scripts/validate.mjs` → 21 ok · 0 pendientes · 0 fallas; inspección línea 30: solo texto de comentario
- **Committed in:** c2ad03c

**2. [Proceso - Comentario] Encabezado mínimo para la regla #view-container que permanece en el shell**
- **Found during:** Task 2 (edición de shell.css)
- **Issue:** el plan elimina el comentario de sección "── Vistas placeholder ──" junto con las reglas `.view`, pero `#view-container { margin-left: 440px; }` permanece (el criterio lo exige intacto) — quedaría sin contexto
- **Fix:** comentario de una línea "── Layout de margen del shell (…las reglas de vistas viven en slides.css) ──" sobre la regla conservada — cambio SOLO de comentario, sin impacto en ningún check
- **Files modified:** src/styles/shell.css
- **Verification:** suite verde en el boundary de Task 2
- **Committed in:** c2ad03c

---

**Total deviations:** 0 de código (2 notas de proceso documentadas)
**Impact on plan:** Ninguno — suite 21/21 en verde en ambos boundaries de commit; CSS verbatim del plan.

## Issues Encountered
- Verificación manual de navegador (11 pasos del checkpoint: glitch sensorial, swipe en gesto real, guard de foco, audio con navegación real + UN solo iframe en DevTools, reveal+persistencia del player, consola limpia) queda como checklist humano pendiente en 02-03-UAT.md — patrón idéntico al UAT de Phase 1 (01-04-UAT.md); todo lo automatizable ya está en verde por los 21 checks
- `.planning/idea.md` sigue untracked (archivo del usuario, visible desde 02-01) — fuera del alcance: no se commitea ni se ignora
- Pendiente heredado: UAT manual de Phase 1 en dispositivo (01-04-UAT.md) sigue esperando prueba real; el UAT de esta fase se suma a esa cola

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- **Phase 2 CERRADA en lo automatizable:** 7/7 requisitos NAV completos, suite 21/21 en verde, builds file:// verificados — lista para `/gsd-verify-work 2` y luego `/gsd-complete-phase 2`
- **Phase 3 (Tableros — Grafiti + Notas) puede arrancar:** `isTypingTarget` ya contempla CANVAS/TEXTAREA (el guard de NAV-03 fue escrito para Phase 3 desde 02-01); slides.css establece el patrón de capa de estética por dominio que GRAF/NOTE pueden replicar
- Areglo visual punk completo disponible como referencia: glitch steps() en entrada + corte seco en salida es LA gramática de transición del sitio (reutilizable en tableros)
- Única deuda sensorial: los 11 pasos de 02-03-UAT.md (+ los de 01-04-UAT.md) requieren dispositivo con audio real — se cubren en la verificación de entrega de Phase 4

---

## Self-Check: PASSED

- ✅ `src/styles/slides.css` existe en disco; `src/main.js` con el import en línea 11 (después de shell.css línea 10)
- ✅ `.planning/phases/02-sliders-de-contenido-punk/02-03-UAT.md` existe en disco
- ✅ Commit `53c2c67` (Task 1) presente en git log
- ✅ Commit `c2ad03c` (Task 2) presente en git log
- ✅ `node scripts/validate.mjs` exit 0 → `VALIDACIÓN: 21 ok · 0 pendientes · 0 fallas`
- ✅ `npm run validate` exit 0 → build ✅ + mismo resumen (dist/index.html 19.63 kB, singlefile inlineado)
- ✅ grep slides.css: 0 hex, 0 `transition: all`, 0 `background-position`; `steps(5, end)` ×2; tachón `::before` ×2 / `::after` ×0
- ✅ grep shell.css: 0 selectores `.view`; `#view-nav > button` + `var(--font-gd)` presentes; `#welcome-gate`/`.is-leaving`/`body.player-offline::after`/margen 440px intactos
- ✅ grep src/ (check mus05 en verde): 0 innerHTML/appendChild(/removeChild(/.destroy(/import( — incluso en comentarios

---
*Phase: 02-sliders-de-contenido-punk*
*Completed: 2026-12-21*
