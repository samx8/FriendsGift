---
phase: 02-rejigue-p5-ventanas-xp-player-flotante-idea-v3
plan: 04
status: complete
started: 2026-12-22
completed: 2026-12-22
duration: ~6 min
commits: [0102d0c]
key-files:
  created: [src/player/seekCore.js]
  modified: [src/player/playerCard.js, index.html, src/styles/player.css]
requirements: [V3-PLAYER]
---

# Plan 02-04 — Mejoras del player (tarea atómica)

## What Was Built

**V3-PLAYER** en UN commit atómico (patrón PWA v2: la suite jamás vio estado intermedio — salto 55·6·0 → 60·1·0):

- `src/player/seekCore.js` (módulo puro): `seekSeconds({positionMs, durationMs, delta})` clampada a [0, duración] y `pickRandomTrack(ids, rand)` con rand inyectable y null honesto.
- **Foco en la canción actual**: card XP con título prominente (oEmbed) + artista SOLO si el título parsea "Artista - Tema" (sin datos inventados) + carátula. El slot viejo #player-track queda oculto (compat con player:card).
- **Seek ±10s**: `controller.seek(seekSeconds(...))` — método VERIFICADO en el bridge real (`this.seek = (timestampInSeconds) => …`). Atrasar desde <500ms → `controller.restart()` (fallback honesto). Tracking de position/duration desde playback_update.
- **Aleatorio**: `controller.loadEntity('spotify:track:' + pickRandomTrack(TRACKS_IDS))` sobre el JSON del sync (plan 02-01). Lista vacía → botón aria-disabled + no-op honesto. Método del controller ÚNICO — jamás recrea el embed.
- **Barra de progreso real**: `.punk-progress` role=progressbar, fill `scaleX(pct)` (transform-only) + aria-valuenow desde playback_update.

## Verification

- Suite: **60 ok · 1 pendiente · 0 fallas** (seek:unit + player:seek + player:shuffle + player:progress + player:track verdes SIMULTÁNEOS en el commit atómico)
- `npm run validate` (build fresco): **60 ok · 1 pendiente · 0 fallas**
- Superficie honesta: count de seekBackwards/seekForward/nextTrack/previousTrack sobre src/ === 0; mus05 sin violaciones (el import estático del JSON no matchea 'import('; usa `with { type: 'json' }` — requerido por Node 22)

## Self-Check: PASSED

- key-files.created existe: src/player/seekCore.js ✅
- Commit 0102d0c ✅

## Deviations from Plan

**[Rule 3 - Blocking] Node 22 exige import attribute para JSON** — Found during: Task 1 (atómica) | Issue: mus04 importa service→playerLayer→playerCard→JSON y Node lanza "needs an import attribute of type: json" | Fix: `with { type: 'json' }` en el import estático | Files: playerCard.js | Verification: mus04 + todo el suite verde | Commit: 0102d0c

**[Rule 1 - Bug] Tokens prohibidos en COMENTARIOS** — Found during: Task 1 | Issue: los comentarios citaban literalmente los métodos inexistentes (seekBackwards…/createController) y el sweep del contrato los cuenta sobre todo el archivo | Fix: comentarios reescritos sin los tokens | Files: playerCard.js, seekCore.js | Verification: player:seek + player:shuffle verdes | Commit: 0102d0c

**Total deviations:** 2 auto-fixed (R3 + R1). **Impact:** ninguno — la superficie implementada es exactamente la del plan.

## Authentication Gates

None.

## Next Phase Readiness

Plan 02-05 cierra la fase: banda sonora (slots estáticos) + verificación doble + sweep + checkpoint UAT.
