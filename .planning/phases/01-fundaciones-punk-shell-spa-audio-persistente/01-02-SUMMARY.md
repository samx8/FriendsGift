---
phase: 01-fundaciones-punk-shell-spa-audio-persistente
plan: 02
subsystem: audio-playlists
tags: [spotify-iframe-api, createController, loadEntity, localStorage-facade, normalize-regex, vanilla-js, punk-v1]

# Dependency graph
requires:
  - phase: 01-01 (scaffold + validate)
    provides: Estructura DOM contractual R1/R2 fija (#embed-iframe fuera de #view-container), src/config.js con DEFAULT_PLAYLIST_URL, validate.mjs con los checks mus03/mus04/mus05 ya especificando los contratos exactos
provides:
  - `src/playlists/normalize.js` — normalizePlaylistId pura (URL/URI/ID → id22|null) + playlistUri(id); importable en Node (MUS-03)
  - `src/player/playerLayer.js` — initPlayerLayer/requestPlay/requestLoad/getPlayerController: createController ÚNICO con guard `iniciado`, pendingPlay/pendingLoad encolados hasta 'ready', fallback offline 8s (MUS-05)
  - `src/storage.js` — facade ÚNICA a localStorage (punk:v1:<key>), jamás lanza: corrupto → fallback, quota → false (MUS-04)
  - `src/playlists/service.js` — initPlaylistState (shape-validación + fallback + re-escritura de clave corregida), setPlaylist (normaliza→dedupe→requestLoad), resetToDefault (MUS-04)
  - `src/styles/player.css` — layout base del player (panel 380px, slot 352px, toggle) + form provisional
  - Form provisional de playlists en `.player-panel` + boot real en main.js (contrato listo para que 01-03 agregue gate/collapse/vistas AL FINAL)
affects: [01-03-gate-colapso-vistas, 01-04-estética-build, phase-2-slider-playlists]

# Tech tracking
tech-stack:
  added: []
  patterns: [createController único con guard módulo-level, cola pendingPlay/pendingLoad para gestos previos a 'ready', storage facade con prefijo versionado punk:v1:*, normalizador regex puro testeable en Node, loadEntity para cambiar playlist sin recrear iframe (R3)]

key-files:
  created: [src/playlists/normalize.js, src/player/playerLayer.js, src/storage.js, src/playlists/service.js, src/styles/player.css]
  modified: [index.html, src/main.js]

key-decisions:
  - "Captura temprana de la iFrame API como stub <script> en <head> de index.html (window.__punkIframeApi) — resuelve la race async-script vs ES-module; el conteo mus05 de onSpotifyIframeApiReady en src/ sigue dando exactamente 1"
  - "setup() recibe la URI vía variable de módulo playlistUriActual (ajuste del plan): options.uri usa el valor real sin cambiar la firma pública de initPlayerLayer"
  - "Comentario de playerLayer.js re-redactado sin la palabra 'localStorage' para que el criterio de facade única (grep SOLO en storage.js) se cumpla literal — sin cambio de comportamiento"
  - "savedOk con loop legible (simplificación permitida por el plan) en vez del one-liner con triple .find()"

patterns-established:
  - "Cambiar playlist SIEMPRE vía requestLoad(uri) → controller.loadEntity — jamás recrear el iframe (R3)"
  - "Toda entrada de playlist se normaliza ANTES de usar: guardar SOLO el id22 en storage; derivar spotify:playlist:<id> al llamar la API (Pitfall 5)"
  - "Boots que leen storage parten de initPlaylistState() (estado SIEMPRE saneado; basura → fallback + clave corregida en el mismo boot)"
  - "Módulos importados desde Node/validate.mjs: top-level 100% libre de window/document/storage (acceso solo dentro de funciones)"

requirements-completed: [MUS-03, MUS-04, MUS-05]

# Metrics
duration: 2 min
completed: 2026-12-21
---

# Phase 1 Plan 02: Módulos de Música — Normalizador + PlayerLayer + Storage/Service Summary

**MUS-03/04/05 en verde: normalizador regex puro de playlists (9 casos), playerLayer raíz con createController ÚNICO + guard + colas pendingPlay/pendingLoad + fallback offline 8s, y facade punk:v1:* con PlaylistService de fallback/dedupe/reset — garantía estructural "la música nunca se corta" por un solo call site e iframe jamás recreado.**

## Performance

- **Duration:** 2 min
- **Started:** 2026-12-21T21:14:40Z (epoch 1797869680)
- **Completed:** 2026-12-21T21:17:00Z (epoch 1797869820)
- **Tasks:** 3
- **Files modified:** 7 (5 creados + 2 modificados)

## Accomplishments

- MUS-03: `normalizePlaylistId` pura — URL con `?si=`, `/intl-es/`, `/user/`, URI `spotify:playlist:` e ID desnudo → ID canónico de 22 chars; 21-chars/vacío/null/`spotify.link` → null. Los 9 casos de `mus03:normalize` pasan sin haberse tocado (TDD: tests pre-existentes de 01-01)
- MUS-05: playerLayer raíz con EXACTAMENTE 1 `createController(` guardado por `iniciado`; el click prematuro del gate queda encolado (`pendingPlay`) y cualquier cambio de playlist antes de 'ready' (`pendingLoad`) se ejecutan en el handler de 'ready'; sin embed en 8s → `body.player-offline` sin romper el boot. Cero `.destroy(`/`import(`/`appendChild(`/`removeChild(`/`innerHTML` en src/
- MUS-04: facade única de storage (`punk:v1:<key>`, try/catch total, QuotaExceeded → false) + PlaylistService: shape-validación al boot con fallback automático a la default Y re-escritura de la clave corregida, dedupe por id en `saved[]`, `resetToDefault()` operativo; `localStorage` grepea SOLO en storage.js
- `node scripts/validate.mjs`: **7 ok · 6 pendientes · 0 fallas** (exit 0) y `npm run validate` con build singlefile de 11 módulos → dist/index.html 6.73 kB, también 0 fallas

## Task Commits

Each task was committed atomically:

1. **Task 1: Normalizador de playlists puro (MUS-03)** - `ef8839a` (feat; TDD GREEN — RED pre-existente: los 9 casos ya estaban en validate.mjs desde `43eadfd`, corridos en PENDING antes de implementar)
2. **Task 2: PlayerLayer raíz — createController ÚNICO + colas + offline 8s (MUS-05)** - `1390c61` (feat)
3. **Task 3: Storage facade punk:v1 + PlaylistService con fallback (MUS-04) + form provisional** - `0c416d7` (feat)

## Files Created/Modified

- `src/playlists/normalize.js` - normalizador puro URL/URI/ID → id22 + playlistUri (sin DOM, testeable en Node)
- `src/player/playerLayer.js` - capa raíz persistente: initPlayerLayer (guard `iniciado`, captura `__punkIframeApi`, timeout 8s), requestPlay/requestLoad con colas, getPlayerController
- `src/storage.js` - facade única a localStorage: storageAvailable/load/save/remove con prefijo `punk:v1` y try/catch en todo
- `src/playlists/service.js` - initPlaylistState/setPlaylist/resetToDefault: saneo de shape, fallback a default con re-escritura, dedupe, requestLoad
- `src/styles/player.css` - layout base del player (panel 380px, embed-slot 352px, toggle) + estilos del form provisional
- `index.html` - stub de captura temprana `window.__punkIframeApi` en `<head>` + form provisional de playlists dentro de `.player-panel`
- `src/main.js` - boot definitivo del plan: initPlaylistState → initPlayerLayer + cableado del form (preventDefault, sin alert/confirm)

## Decisions Made

- Stub de captura temprana de la API en index.html (no en src/): si el script async de Spotify termina antes que el ES module (deferred), la referencia queda en `window.__punkIframeApi`; playerLayer.js la retoma. El check mus05 sigue contando exactamente 1 definición de `onSpotifyIframeApiReady` en src/.
- `playlistUriActual` como variable de módulo seteada en initPlayerLayer (ajuste obligatorio del plan): setup() la usa en `options.uri` sin cambiar la firma pública.
- Comentario doc de playerLayer.js re-redactado ("libre de APIs del browser") para que el criterio de aceptación "grep localStorage SOLO en storage.js" se cumpla literal — la mención estaba solo en un comentario, sin acceso real.
- Bloque `savedOk` con loop explícito (simplificación explícitamente permitida por el plan) — mismo contrato, más legible que el one-liner con triple `.find()`.

## Deviations from Plan

None - plan executed exactly as written. (El reword del comentario de playerLayer.js es reconciliación de dos partes del propio plan — su código verbatim vs su criterio de aceptación de facade única — no trabajo no planificado.)

## Issues Encountered

- `estadoDefault()` en service.js queda definida pero no invocada (el fallback se construye inline, tal como especifica el código verbatim del plan): helper preservado para fidelidad al plan; sin impacto en checks.
- Verificaciones de navegador (npm run dev: UN solo iframe en DevTools; pegar URL con `?si=` cambia playlist sin cortar audio; recargar persiste en `punk:v1:playlists`) no automatizables en esta sesión — asignadas al checklist manual de la fase (01-VALIDATION.md), igual que en 01-01.
- Grep ad-hoc en PowerShell falló dos veces por parsing de paréntesis en strings — resuelto con script .ps1 temporal; no afecta al código (los checks de validate.mjs son la fuente de verdad).

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- 01-03 puede ejecutarse de inmediato: los contratos que consume ya existen (`requestPlay` para el gate, `getPlayerController`, clave `punk:v1:player` libre, `.player-toggle` en el HTML, layout base de player.css al que solo falta `.is-collapsed`). Su boot se agrega AL FINAL del main.js actual sin tocar el orden storage → player.
- Checks pendientes que 01-03 vuelve verdes: mus06:collapse, mus07:gate, views:placeholder (los de estética son de 01-04).
- Verificación manual de fase pendiente (blocker conocido): primer test con red del embed + test de humo "play → 5 cambios de vista → sigue sonando".

## Self-Check: PASSED

- 8/8 archivos verificados en disco (normalize.js, playerLayer.js, storage.js, service.js, player.css, index.html, main.js, 01-02-SUMMARY.md)
- 3/3 commits verificados en git log (ef8839a, 1390c61, 0c416d7)
- `node scripts/validate.mjs` final: exit 0 — `VALIDACIÓN: 7 ok · 6 pendientes · 0 fallas`
- `npm run validate` (vite build + checks): exit 0 — dist/index.html 6.73 kB, build:dist ✅
