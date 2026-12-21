---
phase: 01-fundaciones-punk-shell-spa-audio-persistente
plan: 01
subsystem: infra
tags: [vite, vite-plugin-singlefile, spotify-iframe-api, nyquist-validation, vanilla-js, file-protocol, localStorage]

# Dependency graph
requires: []
provides:
  - Build de UN solo HTML (dist/index.html) abrible por doble click bajo file:// (criterio de éxito #1 del roadmap)
  - Suite de validación Nyquist `scripts/validate.mjs` — 13 checks (estáticos + unit) con skip PENDING, verde desde el primer commit
  - Estructura DOM contractual R1/R2 fija: #welcome-gate + #view-container + .player-layer HERMANA posterior (los planes 02-04 editan DENTRO de estos nodos)
  - `src/config.js` con DEFAULT_PLAYLIST_URL editable (MUS-02, comentario ⚠ PEGÁ ACÁ)
  - Stub `src/main.js` + scripts npm dev/build/validate
affects: [01-02-módulos-música, 01-03-gate-colapso-vistas, 01-04-estética-build]

# Tech tracking
tech-stack:
  added: [vite@8.4.5, vite-plugin-singlefile@2.3.4]
  patterns: [single-HTML build para file:// (base './' + viteSingleFile), validate.mjs con check(needsFiles) → skip PENDING, player como capa raíz hermana del view-container]

key-files:
  created: [package.json, package-lock.json, vite.config.js, .gitignore, scripts/validate.mjs, index.html, src/config.js, src/main.js]
  modified: []

key-decisions:
  - "Check build:dist anclado en el PREFIJO '<script type=\"module\"' — Vite 8 emite crossorigin en el script inlineado; el inlineo real lo garantiza el assert de ausencia de src=\"/src/main.js\""
  - "Script npm validate = 'vite build && node scripts/validate.mjs' — build PRIMERO para validar dist fresco; corrida rápida sin build: node scripts/validate.mjs"
  - "Directorios src/styles, src/player, src/playlists, src/views creados vacíos sin .gitkeep — git los trackea al sumar archivos en planes 02-04"

patterns-established:
  - "validate.mjs: check(name, needsFiles, fn) — PENDING si falta artefacto de un plan posterior, FAIL → exit 1; cero dependencias npm"
  - "Invariantes grepeados sobre src/**/*.js: EXACTAMENTE 1 createController(, 0 .destroy(, 0 import(, 0 appendChild(, 0 removeChild(, 0 innerHTML"
  - "Anchors grep de HTML: elementos completos ('<main id=\"view-container\"', '<aside class=\"player-layer\"'), jamás tokens sueltos"
  - "Storage con facade única y claves versionadas punk:v1:* (contrato ya grepeado por mus04)"

requirements-completed: [MUS-02]

# Metrics
duration: 5 min
completed: 2026-12-21
---

# Phase 1 Plan 01: Fundaciones — Scaffold + Validate Nyquist Summary

**Build de un solo HTML abrible por doble click (vite 8.4.5 + vite-plugin-singlefile 2.3.4) + suite validate.mjs de 13 checks Nyquist con skip PENDING, verde desde el primer commit (4 ok · 9 pendientes · 0 fallas), y MUS-02 entregado (DEFAULT_PLAYLIST_URL editable con comentario ⚠ PEGÁ ACÁ).**

## Performance

- **Duration:** 5 min
- **Started:** 2026-12-21T16:05:24Z (epoch 1797887124)
- **Completed:** 2026-12-21T16:10:48Z (epoch 1797887448)
- **Tasks:** 3
- **Files modified:** 8

## Accomplishments

- Scaffold Vite 8.4.5 + vite-plugin-singlefile 2.3.4 con versiones EXACTAS verificadas por research; `npm run validate` produce dist/index.html de UN archivo (2.79 kB) sin .js/.css sueltos
- `scripts/validate.mjs` — los 13 checks de la fase operativos en <5s con cero dependencias: exit 0, `❌` jamás aparece; lo que no existe aún sale como `⏭ PENDING` (los planes 02-04 vuelven verdes sus checks sin tocar este script)
- Esqueleto estructural R1/R2 de index.html fijado como contrato: #welcome-gate, #view-container, .player-layer HERMANA posterior con #embed-iframe y script de la iframe-api; estilos críticos inline (#0d0d0d) para primer paint sin flash blanco
- MUS-02 completo: `src/config.js` con `export const DEFAULT_PLAYLIST_URL` + comentario prominente ⚠⚠⚠ PEGÁ ACÁ

## Task Commits

Each task was committed atomically:

1. **Task 1: Scaffold Vite 8 + singlefile (package.json, vite.config.js, npm install)** - `6ea98a4` (chore)
2. **Task 2: scripts/validate.mjs — 13 checks con skip PENDING** - `43eadfd` (feat)
3. **Task 3: index.html esqueleto R1/R2 + src/config.js (MUS-02) + main.js stub** - `788fe89` (feat; incluye fix del needle build:dist, amend)

## Files Created/Modified

- `package.json` - scripts dev/build/validate + `"type": "module"` + devDeps exactos
- `package-lock.json` - lockfile de dependencias (vite + singlefile, 17 paquetes)
- `vite.config.js` - `base: './'` + `viteSingleFile()` (doble click file://)
- `.gitignore` - ignora node_modules/ y dist/
- `scripts/validate.mjs` - 13 checks Nyquist: infra, mus02-mus07, est01/est02/est0456, views, build:dist
- `index.html` - documento único R1: gate + view-container + nav + player-layer hermana (R2) + estilos críticos inline + fonts + script iframe-api
- `src/config.js` - DEFAULT_PLAYLIST_URL (MUS-02)
- `src/main.js` - stub de boot (planes 02/03 lo completan)

## Decisions Made

- Needle del check `build:dist` anclado en el prefijo `<script type="module"` en vez de la etiqueta exacta del plan: Vite 8 emite `crossorigin` en el script inlineado (ver "Deviations").
- Directorios de planes siguientes creados vacíos (sin .gitkeep) — se trackearán en git cuando los planes 02-04 sumen archivos; evita archivos placeholder que el walker de validate podría ver.
- La corrida rápida queda documentada en el propio script: `node scripts/validate.mjs` (<5s) vs `npm run validate` (build + checks, <30s).

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Needle del check build:dist demasiado estricto para el output real de Vite 8**
- **Found during:** Task 3 (`npm run validate` — primer build real)
- **Issue:** El check exigía `'<script type="module">'` literal, pero Vite 8 + singlefile emiten `<script type="module" crossorigin>` al inlinear → falso FAIL ("falta el módulo inlineado") con build correcto
- **Fix:** Anclar en el prefijo `<script type="module"` (attributes-agnostic); la garantía de inlineo REAL queda en el assert existente de ausencia de `src="/src/main.js"` (intención del plan intacta)
- **Files modified:** scripts/validate.mjs
- **Verification:** `npm run validate` → `✅ build:dist` + `VALIDACIÓN: 4 ok · 9 pendientes · 0 fallas`, exit 0
- **Committed in:** 788fe89 (amend del commit de Task 3)

---

**Total deviations:** 1 auto-fixed (1 bug). **Impact on plan:** Fix necesario para que el check refleje el output real de Vite 8; sin cambios de alcance ni de contratos.

## Issues Encountered

- `npm init -y` generó `"type": "commonjs"` y `"main": "vite.config.js"` → editado a `"type": "module"` y scripts exactos del plan (parte de la tarea, no desvío).
- El criterio de aceptación de Task 2 lista `✅ mus02:config`, pero `src/config.js` se crea en Task 3: durante la Task 2 la salida correcta es `2 ok · 11 pendientes · 0 fallas` (exit 0, sin ❌); al cerrar Task 3 queda exactamente como pide la verificación global (`4 ok · 9 pendientes · 0 fallas`). Sin cambio de código — timing del plan, no bug.
- Verificación manual de 10s (doble click en dist/index.html → fondo negro inmediato, sin flash blanco) queda asignada al checklist manual de navegador de la fase (01-VALIDATION.md) — no automatizable en esta sesión.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- 01-02 puede ejecutarse de inmediato: estructura DOM contractual fija y `validate.mjs` operativo — sus checks `mus03:normalize`, `mus04:storage-service` y `mus05:player-static` ya especifican los contratos exactos (exports, claves punk:v1:*, shapes, dedupe) que las implementaciones deben satisfacer.
- Pendiente manual (blocker conocido del proyecto): primer doble click del build CON RED para confirmar que el embed de Spotify carga bajo file:// (riesgo de entrega; plan B `npx serve dist`).
- Playlist dev placeholder: `37i9dQZF1DXcBWIGoYBM5M` ("Today's Top Hits" pública) — reemplazable por el usuario en `src/config.js` (MUS-02).

---
*Phase: 01-fundaciones-punk-shell-spa-audio-persistente*
*Completed: 2026-12-21*

## Self-Check: PASSED

- 8/8 archivos verificados en disco (package.json, package-lock.json, vite.config.js, .gitignore, scripts/validate.mjs, index.html, src/config.js, src/main.js)
- 3/3 commits verificados en git log (6ea98a4, 43eadfd, 788fe89)
- `node scripts/validate.mjs` final: exit 0 — `VALIDACIÓN: 4 ok · 9 pendientes · 0 fallas`
