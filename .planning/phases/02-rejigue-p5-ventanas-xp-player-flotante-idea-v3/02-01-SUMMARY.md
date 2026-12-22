---
phase: 02-rejigue-p5-ventanas-xp-player-flotante-idea-v3
plan: 01
status: complete
started: 2026-12-22
completed: 2026-12-22
duration: ~6 min
commits: [7da18ca, a558283]
key-files:
  created: [scripts/sync-tracks.mjs, src/data/playlist-tracks.json]
  modified: [scripts/validate.mjs, package.json]
requirements: [V3-SYNC]
---

# Plan 02-01 — Wave 0: contrato Nyquist v3 + sync prebuild shuffle

## What Was Built

Wave 0 (5ª vez en el proyecto): **13 checks v3** añadidos a scripts/validate.mjs naciendo PENDING needsFiles-gated sobre archivos que los planes 02-02..02-05 CREAN (cuerpos verbatim = contrato). Los 4 checks de wiring del card gatean sobre `src/player/seekCore.js` (jamás sobre archivos existentes — corrección del checker anti suite-roja).

**Shuffle-sync operativo** (decisión del usuario): `scripts/sync-tracks.mjs` fetchea la página del embed público de la playlist ACTIVA (leída de src/config.js, jamás hardcodeada), extrae los track IDs con `spotify:track:([A-Za-z0-9]{22})`, deduplica y escribe `src/data/playlist-tracks.json` (array puro de IDs). `package.json` corre el sync como **prebuild** (antes de vite build). Fallback Pitfall 9: 0 IDs o fetch fallido → NO escribe, conserva el cache, exit 0.

## Verification

- Suite tras T1: **48 ok · 13 pendientes · 0 fallas** (suite jamás roja)
- Suite tras T2: **50 ok · 11 pendientes · 0 fallas** (sync:unit + sync:tracks en verde al primer corrida)
- `npm run build` verificado: prebuild → `[sync-tracks] 100 tracks → src/data/playlist-tracks.json` → vite build
- JSON: 100 IDs, 100 únicos, forma 22-chars ok, 0 strings prohibidos (mus05-safe)

## Self-Check: PASSED

- key-files.created existen en disk: scripts/sync-tracks.mjs ✅, src/data/playlist-tracks.json ✅
- Commits presentes: 7da18ca (wave 0), a558283 (sync prebuild) ✅

## Deviations from Plan

**[Rule 3 - Blocking] writeFileSync fallaba por directorio inexistente** — Found during: Task 2 | Issue: `src/data/` no existía y writeFileSync no crea directorios padre (ENOENT) | Fix: `mkdirSync(dirname(...), { recursive: true })` antes de escribir | Files: scripts/sync-tracks.mjs | Verification: sync real exitoso (100 IDs) + suite 50·11·0 | Commit: a558283

**Total deviations:** 1 auto-fixed (Rule 3). **Impact:** ninguno — el fix es parte del script.

## Authentication Gates

None.

## Next Phase Readiness

Plan 02-02 puede implementar xp.css/p5.css/slider.js contra los checks xp:windows, p5:style, p5:wipe (cuerpos ya fijados en validate.mjs).
