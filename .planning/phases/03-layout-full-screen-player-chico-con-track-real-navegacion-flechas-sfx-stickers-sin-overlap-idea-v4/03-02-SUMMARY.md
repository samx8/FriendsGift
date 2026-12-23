---
phase: 03-layout-full-screen-player-chico-con-track-real-navegacion-flechas-sfx-stickers-sin-overlap-idea-v4
plan: 02
status: complete
started: 2026-12-23
completed: 2026-12-23
duration: ~6 min
commits: [6d1a2f7]
key-files:
  created: [src/player/playerV4.js]
  modified: [src/player/drag.js, src/player/playerCard.js, src/player/collapse.js, src/player/gate.js, src/styles/player.css, scripts/validate.mjs]
requirements: [V4-DRAG, V4-SIZE, V4-TRACK, V4-HIDE]
---

# Plan 03-02 — Player V4: drag X e Y + track SIEMPRE real + chico + post-gate

## What Was Built

**V4-DRAG (root cause corregida):** el delta Y SIEMPRE se calculó bien — el bug era el clamp: `.player-layer` es fixed `top:0;bottom:0` → `layer.offsetHeight = viewport` → `clampPos` daba `maxY=0` → Y siempre clamp a 0. Nuevo `src/player/playerV4.js` (puro): `rectVentana(layer)` mide la VENTANA real (`.player-panel`); `medidas()` en drag.js = `rectVentana(layer) || fallback host`. `coercePos/clampPos/UMBRAL_DRAG/persist punk:v1:playerPos/resize` INTACTOS (v3).

**V4-TRACK:** playerV4 también trae `trackInicialDe(ids)` + `uriDeTrack(id)` (22-chars → `spotify:track:ID`). playerCard: boot = track[0] del JSON del sync → `resolveMeta` (oEmbed verificado: "Brutal Love") sin bloquear; shuffle = `uriDeTrack(id)` → `cargarMeta` ANTES del loadEntity; playlist cargada sigue por playingURI (bridge NO trae metadata — verificado hoy). Superficie v3 conservada (playback_started/update/togglePlay/restart/goToSpotify/dedupe ultimaUri).

**V4-SIZE:** `.player-layer.embed-hidden .player-panel { transform: scale(.8) }` (transform-only, insertado ANTES del bloque MUS-06 para que is-collapsed gane la cascada) + cover 96→64px + título 14→12px + artista 11→10px + progreso 8→6px. Embed 352×352 (MUS-01) y `.player-btn` 44px (WCAG) INTACTOS.

**V4-HIDE:** `initCollapse` agrega `.is-boot-hidden` al boot (clase-only, sin storage); el click del gate lo quita DESPUÉS de `requestPlay()`. Regla CSS con opacity/visibility/pointer-events — 0 display:none (R2: el iframe vive).

## Verification

- Suite: **67 ok · 4 pendientes · 0 fallas** (v4player:unit, v4drag:rect, v4track:always, v4size:compacto, v4hide:postgate GREEN)
- Los 61 checks vigentes + mus06:collapse + embed:css-only + player:* SIGUEN OK
- 0 display:none en player.css (declaraciones; comentarios históricos que lo mencionan quedan — el check pelea comentarios antes de contar)

## Self-Check: PASSED

- key-files.created existen: src/player/playerV4.js ✅
- Commit 6d1a2f7 presente ✅

## Deviations from Plan

**[Rule 3 - Blocking] Commit atómico T1+T2+T3** — Found during: Task 1 | Issue: los checks v4track/v4size/v4hide gatean sobre `playerV4.js` (que nace en T1) pero assertan artefactos de T2/T3 → un commit de T1 solo habría dejado la suite ROJA (3 fallas) | Fix: los 3 tasks en UN commit atómico (patrón del plugin PWA en v2: "la suite jamás vio estado intermedio" — la regla de oro overridea el commit por-task) | Files: todo el plan | Verification: 67·4·0 | Commit: 6d1a2f7

**[Rule 1 - Bug] Checks contaban 'display:none' de COMENTARIOS** — Found during: Task 3 | Issue: player.css menciona "JAMÁS display:none" en comentarios desde v2 → el count daba falso positivo | Fix: los checks v4size/v4hide ahora strip-comentarios (`replace(/\/\*[\s\S]*?\*\//g,'')`) antes de contar — la prohibición es de DECLARACIONES | Files: scripts/validate.mjs | Verification: v4size/v4hide GREEN | Commit: 6d1a2f7

**[Rule 1 - Bug] Edit perdió el listener goToSpotify** — Found during: Task 2 | Issue: el reemplazo del bloque final de playerCard arrastró el bloque del click-en-card | Fix: restituido inmediatamente (superficie v3 intocable) | Verification: v4track:always incluye goToSpotify ✅ | Commit: 6d1a2f7

Los números intermedios del plan (64·7 tras T1, 65·6 tras T2) eran inalcanzables por el gating — la única frontera verde del plan es 67·4·0 (documentado arriba).

**Total deviations:** 3 auto-fixed (2×Rule 1, 1×Rule 3). **Impact:** ninguno — la suite jamás fue roja en ningún COMMIT.

## Authentication Gates

None.

## Next Phase Readiness

03-03 puede cablear la navegación; 03-04 toca player.css solo indirectamente vía v4.css (última capa).
