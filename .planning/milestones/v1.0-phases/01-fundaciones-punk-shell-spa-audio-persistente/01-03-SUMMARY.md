---
phase: 01-fundaciones-punk-shell-spa-audio-persistente
plan: 03
subsystem: player-ui-shell
tags: [welcome-gate, autoplay-pendingplay, css-collapse, transform-opacity, localStorage-persist, vanilla-js, spa-views, punk-v1]

# Dependency graph
requires:
  - phase: 01-02 (módulos de música)
    provides: `requestPlay()` export de src/player/playerLayer.js (colas pendingPlay), facade src/storage.js load/save (clave 'player' → punk:v1:player libre), botón `.player-toggle` en index.html, layout base de src/styles/player.css, boot storage → player en src/main.js
provides:
  - `src/player/gate.js` — initGate: click único `{ once: true }` → requestPlay() + `.is-leaving` + remove() tras 320ms (MUS-07; el gesto desbloquea autoplay, pendingPlay cubre click-antes-de-ready)
  - `src/player/collapse.js` — initCollapse: aplica punk:v1:player persistido al boot (coerce de tipos) + toggle `.is-collapsed` con save() en cada click (MUS-06)
  - `src/views/placeholder.js` — initViews: alterna `.view` hidden + contador circular 1..4 con textContent — jamás toca .player-layer (escenario del test de humo MUS-05)
  - `src/styles/shell.css` — estilos del gate (overlay + salida compositada), vistas y nav placeholder + aviso offline
  - index.html — 4 vistas estáticas (1 visible, 2..4 hidden) + nav prev/next/contador `1/4`
  - src/main.js — boot completo de la fase en orden: storage → player → colapso (sin FOUC bajo el gate) → vistas → gate
affects: [01-04-estetica-build, phase-2-slider-nav-punk]

# Tech tracking
tech-stack:
  added: []
  patterns: [colapso SOLO-CSS del wrapper con transform/opacity/pointer-events (nodo del iframe jamás tocado), Welcome Gate con listener { once: true } + remove() del overlay (el gate no es el iframe), persistencia punk:v1:player con coerce de tipos ('true'/1 → true), vistas estáticas alternadas con hidden (cero generación de DOM, R1), orden de boot: storage → player → colapso → vistas → gate]

key-files:
  created: [src/player/gate.js, src/player/collapse.js, src/styles/shell.css, src/views/placeholder.js]
  modified: [index.html, src/main.js, src/styles/player.css]

key-decisions:
  - "Comentario de placeholder.js re-redactado sin la palabra 'innerHTML' para que el invariant mus05 (0 ocurrencias textuales en src/) se cumpla literal — sin cambio de comportamiento (misma reconciliación verbatim-vs-criterio ya vista con 'localStorage' en 01-02)"
  - "main.js reemplazado con el verbatim del plan: el boot gana initCollapse/initViews/initGate SIN tocar el orden storage → player de 01-02 (el console.log de boot de 01-02 no estaba en el verbatim y no quedó)"
  - "Estilos del gate/vistas/nav con literales de color/fuente a propósito — plan 01-04 los migra a var(--punk-*) cuando existan los tokens"

patterns-established:
  - "Colapsar/reabrir el player = alternar UNA clase en .player-layer; jamás remover/reparentar nodos (el iframe vive)"
  - "El gate aparece en CADA carga (el gesto no persiste) y su click ES el gesto de autoplay; click antes de 'ready' queda encolado en pendingPlay"
  - "Estado colapsado aplicado al boot ANTES de quitar el gate (initCollapse antes de initGate) — sin FOUC"
  - "Navegación de vistas placeholder: HTML estático + toggle hidden + textContent del contador; el JS nunca genera ni mueve DOM"

requirements-completed: [MUS-06, MUS-07]

# Metrics
duration: 2 min
completed: 2026-12-21
---

# Phase 1 Plan 03: Welcome Gate + Colapso Persistente + Vistas Placeholder Summary

**Welcome Gate "TOCÁ PARA ABRIR TU REGALO" con requestPlay + salida compositada (MUS-07), colapso vertical solo-CSS del player persistido en punk:v1:player con coerce de tipos (MUS-06), y 4 vistas placeholder con nav prev/next/contador que dejan armado el test de humo de MUS-05 — boot completo de la fase en el orden storage → player → colapso → vistas → gate.**

## Performance

- **Duration:** 2 min
- **Started:** 2026-12-21T21:19:16Z (epoch 1797887956)
- **Completed:** 2026-12-21T21:21:20Z (epoch 1797888080)
- **Tasks:** 3
- **Files modified:** 7 (4 creados + 3 modificados)

## Accomplishments

- MUS-07: `initGate` con listener `{ once: true }` → `requestPlay()` (play directo si ready; si no, pendingPlay ejecuta en el handler de 'ready' — edge de red lenta cubierto) + clase `.is-leaving` (opacity/transform, solo propiedades compositadas) + `gate.remove()` a los 320ms (permitido: el gate NO es el iframe). El texto "TOCÁ PARA ABRIR" del index.html quedó intacto (contrato del check mus07)
- MUS-06: `initCollapse` aplica `punk:v1:player` al boot con coerce de tipos (`esTrue`: true/'true'/1) y el toggle SOLO alterna `.is-collapsed` en `.player-layer` + `save()`. Reglas en player.css: panel con `translateX(-110%)`/`opacity: 0`/`pointer-events: none` y transición `transform .25s, opacity .25s`; toggle en `writing-mode: vertical-rl` (barra vertical ~36px transparente). Cero `display: none`, cero manipulación de nodos
- Vistas placeholder: index.html con EXACTAMENTE 4 `<section class="view">` (2..4 con `hidden`) + `#nav-prev`/`#nav-counter`/`#nav-next`; `initViews` alterna hidden y contador circular `${n}/4` con `textContent` — R1 sin innerHTML/appendChild
- Boot final en `src/main.js`: initPlaylistState → initPlayerLayer → initCollapse (persistido bajo el gate, sin FOUC) → initViews → initGate AL FINAL; el wiring del form de playlists de 01-02 quedó idéntico
- `node scripts/validate.mjs`: **10 ok · 3 pendientes · 0 fallas** (exit 0) — mus06:collapse, mus07:gate y views:placeholder pasaron a ✅; quedan ⏭ est01:tokens, est02:textures, est0456:fonts (plan 01-04). `npm run validate` (vite build + checks): exit 0, dist/index.html 10.49 kB, build:dist ✅

## Task Commits

Each task was committed atomically:

1. **Task 1: Welcome Gate — click → requestPlay + salida animada (MUS-07)** - `4f901d5` (feat)
2. **Task 2: Colapso vertical solo-CSS con persistencia punk:v1:player (MUS-06)** - `fb2ed07` (feat)
3. **Task 3: 4 vistas placeholder + nav prev/next/contador + boot final (test de humo MUS-05)** - `e9b5c76` (feat)

## Files Created/Modified

- `src/player/gate.js` - initGate: click único → requestPlay + .is-leaving + remove() tras 320ms (MUS-07)
- `src/player/collapse.js` - initCollapse: estado persistido punk:v1:player con coerce + toggle solo-clases (MUS-06)
- `src/styles/shell.css` - estilos del gate overlay + salida compositada, vistas `.view`, nav placeholder y aviso `.player-offline`
- `src/views/placeholder.js` - initViews: 4 vistas alternadas con hidden + contador circular, sin tocar .player-layer
- `src/styles/player.css` - reglas de colapso agregadas al final: `.player-layer.is-collapsed .player-panel` (translateX/opacity/pointer-events) + toggle vertical
- `index.html` - #view-container con 4 secciones estáticas (1 visible, 3 hidden) y #view-nav con prev/next/contador 1/4
- `src/main.js` - boot completo de la fase (storage → player → colapso → vistas → gate) + form de playlists intacto

## Decisions Made

- Comentario doc de placeholder.js re-redactado ("ni genera marcado por JS" en vez de mencionar innerHTML): el check mus05 cuenta `innerHTML` como texto sobre TODO src/**/*.js (comentarios incluidos) y el propio criterio de aceptación del plan pedía 0 ocurrencias en placeholder.js — el verbatim del plan se contradecía; validate.mjs (contrato intocable) manda.
- main.js reemplazado por el verbatim del plan completo: conserva el orden sagrado storage → player y agrega colapso/vistas/gate; el `console.log('⚡ punk boot')` de 01-02 no formaba parte del verbatim y no se preservó (sin contrato que lo exija).
- Estilos shell.css con literales a propósito tal como especifica el plan — la migración a var(--punk-*) es trabajo explícito de 01-04.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Comentario verbatim de placeholder.js hacía fallar mus05 (1 `innerHTML` textual)**
- **Found during:** Task 3 (verify `npm run validate`)
- **Issue:** El comentario del código verbatim del plan decía "NUNCA toca .player-layer ni usa innerHTML" — validate.mjs cuenta `innerHTML` como texto plano en todo src/**/*.js (sin distinguir comentarios), por lo que mus05:player-static daba ❌ "encontradas: 1". El propio criterio de aceptación de Task 3 exigía que placeholder.js NO contenga `innerHTML`.
- **Fix:** Comentario re-redactado a "NUNCA toca .player-layer ni genera marcado por JS" — cero cambio de comportamiento; validate.mjs NO fue modificado.
- **Files modified:** src/views/placeholder.js
- **Verification:** `npm run validate` → mus05:player-static ✅ y `VALIDACIÓN: 10 ok · 3 pendientes · 0 fallas`
- **Committed in:** e9b5c76 (commit de Task 3)

---

**Total deviations:** 1 auto-fixed (1 bug de contrato textual).
**Impact on plan:** Fix mínimo de un comentario para satisfacer el invariant del validador (patrón idéntico al reword de "localStorage" en 01-02). No hay scope creep.

## Issues Encountered

- Verificaciones de navegador no automatizables en esta sesión (requieren red + browser + audio real): gate visible en cada carga con salida ~300ms, colapsar ♪ → F5 sigue colapsado (punk:v1:player), test de humo "play → NEXT ×5 → audio intacto con UN solo iframe", DevTools→Application con `punk:v1:playlists` + `punk:v1:player`. Asignadas al checklist manual de la fase (01-VALIDATION.md), igual que en 01-01/01-02.
- Grep ad-hoc en PowerShell falló por encoding de em-dashes (`──`) en anchors — resuelto con `node -e` y regex ASCII; no afecta al código (validate.mjs es la fuente de verdad).
- El orden textual de las 5 llamadas init se verificó sobre las líneas de BOOT (las líneas import del verbatim del plan ordenan initGate antes de initCollapse; el criterio de aceptación se refiere al orden de arranque, que es exactamente storage → player → collapse → views → gate).

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- 01-04 puede ejecutarse de inmediato: quedan sus 3 checks pendientes (est01:tokens, est02:textures, est0456:fonts — shell.css ya existe y los checks de fuentes esperan tokens.css con --font-gd/--font-p5/--font-body y var(--font-gd)/var(--font-body) en shell.css). Los literales de shell.css/player.css están marcados en comentarios para la migración a var(--punk-*).
- El flujo completo boot→gate→play→navegar→colapsar está cableado; falta SOLO la verificación manual con red/audio (checklist de fase): test de humo MUS-05, persistencia del colapso tras F5 y doble click del dist.
- Tras 01-04: fase completa → `/gsd-verify-work` con el checklist manual.

## Self-Check: PASSED

- 7/7 archivos verificados en disco (gate.js, collapse.js, shell.css, placeholder.js, player.css, index.html, main.js)
- 3/3 commits verificados en git log (4f901d5, fb2ed07, e9b5c76)
- `node scripts/validate.mjs` final: exit 0 — `VALIDACIÓN: 10 ok · 3 pendientes · 0 fallas`
- `npm run validate` (vite build + checks): exit 0 — dist/index.html 10.49 kB, build:dist ✅
