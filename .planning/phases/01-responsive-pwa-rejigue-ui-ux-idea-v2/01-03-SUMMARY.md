---
phase: 01-responsive-pwa-rejigue-ui-ux-idea-v2
plan: 03
subsystem: ui
tags: [spotify-iframe-api, oembed, player-card, css-collapse, vanilla-js, mus05]

# Dependency graph
requires:
  - phase: 01-responsive-pwa-rejigue-ui-ux-idea-v2 (01-01, 01-02)
    provides: suite Nyquist v2 (10 checks gated needsFiles), playerLayer con callback de setup + createController único, player.css con contrato de colapso .is-collapsed, slider.js con spotifyPos derivado del DOM + revealPlayer, PWA build coexistiendo con file://
provides:
  - src/player/trackMeta.js — módulo PURO oembedUrl/resolveMeta/CARATULA_PUNK (cache Map, fetch inyectable, testeado en Node)
  - src/player/playerCard.js — initPlayerCard(controller): listeners REALES playback_started/playback_update + botones togglePlay/restart + click→goToSpotify
  - slots estáticos del card en index.html (img#player-cover, span#player-track aria-live, botones #player-playpause/#player-restart)
  - player.css: layout grid compartido slot/card + reglas .embed-hidden (técnica del contrato de colapso, 0 display:none)
  - slider.js: toggle SIMÉTRICO classList.toggle('embed-hidden', !esSpotify) en show() + export goToSpotify()
  - wiring único initPlayerCard(EmbedController) en el callback de setup de playerLayer.js
  - checks trackmeta:unit, player:card, embed:css-only en ✅ (suite 46·2·0)
affects: [01-04 (responsive acomoda .player-panel/.player-card), 01-05 (uiux focus-visible sobre .player-btn), NOWP-01 (oEmbed playlist)]

# Tech tracking
tech-stack:
  added: [] # cero dependencias nuevas — oEmbed es HTTP público, el card es vanilla JS sobre slots estáticos
  patterns: [superficie real de la IFrame API (solo listeners playback_started/playback_update + togglePlay/restart), metadata vía oEmbed con fallback data-URI punk, clase ortogonal de navegación (.embed-hidden) separada de la intención persistida (.is-collapsed), swap de visibilidad compartiendo celda de grid (transform/opacity/visibility/pointer-events)]

key-files:
  created:
    - src/player/trackMeta.js
    - src/player/playerCard.js
  modified:
    - index.html
    - src/styles/player.css
    - src/views/slider.js
    - src/player/playerLayer.js
    - public/LEEME.md

key-decisions:
  - "Superficie REAL de la API: SOLO playback_started/playback_update + togglePlay/restart — cero track_changed/play_state/next/prev/setVolume en src/ (el sweep del check player:card hace count===0 sobre TODO src/)"
  - "Metadata de track NO existe en la API → playingURI → oEmbed (Pitfall 5: URI bare → URL completa) con fallback CARATULA_PUNK data-URI (patrón punkFoto de config.js)"
  - "V2-EMBED con clase ortogonal .embed-hidden (hecho de NAVEGACIÓN) independiente de .is-collapsed (intención persistida del usuario) — técnica del contrato de colapso, JAMÁS display:none (R2: el iframe vive)"
  - "Toggle SIMÉTRICO dentro de show() (entra Y sale, Pitfall 10); revealPlayer EXISTENTE intacto (no-auto, solo entrada)"
  - "Slot y card COMPARTEN celda de grid en .player-panel → el swap es transform/opacity/visibility sin cambiar el layout"
  - "Dedupe por URI en el card: playback_update dispara ~1/seg — solo refresca cover/título cuando el tema CAMBIA"
  - "LEEME documenta honestamente qué NO puede el reproductor (next/prev/volumen) — la API del embed no los expone"

patterns-established:
  - "Pattern card-punk: slots estáticos en HTML + JS que solo setea atributos/textContent (mus05-safe, patrón NAV-07)"
  - "Pattern unit-pura-con-fetch-inyectado: trackMeta.js importable en Node, fetch como parámetro (patrón slidercore:unit)"

requirements-completed: [V2-PLAYER, V2-EMBED]

# Metrics
duration: 2min
completed: 2026-12-22
---

# Phase 1 Plan 03: Reproductor compacto + embed solo en su slider Summary

**Reproductor compacto izquierdo con carátula vía oEmbed (fallback punk) y botones honestos sobre la superficie REAL de la IFrame API (playback_started/playback_update + togglePlay/restart), más el recuadro grande del embed visible EXCLUSIVAMENTE en su slider vía clase ortogonal .embed-hidden con toggle simétrico CSS-only**

## Performance

- **Duration:** 2 min
- **Started:** 2026-12-22T15:48:21Z
- **Completed:** 2026-12-22T15:51:05Z
- **Tasks:** 3
- **Files modified:** 7 (2 created + 5 modified)

## Accomplishments
- trackMeta.js PURO (unit verde al primer corrida): oembedUrl transforma URI bare → URL completa (Pitfall 5), resolveMeta con cache Map + fetch inyectable que jamás lanza, CARATULA_PUNK data-URI SVG
- playerCard.js cableado desde el callback ÚNICO de setup(): listeners REALES playback_started (playingURI) / playback_update (isPaused + playingURI), botones ▶/❚❚ (togglePlay) y ⟲ (restart), click en la card vuelve al slider de la playlist — cero métodos/eventos fantasma (sweep count===0 sobre TODO src/)
- V2-EMBED: el recuadro grande se oculta SOLO fuera de su slider con .embed-hidden (opacity/visibility/pointer-events/transform, 0 display:none) y toggle SIMÉTRICO derivado de spotifyPos; revealPlayer intacto; el iframe nunca se desmonta/reparenta

## Task Commits

Each task was committed atomically:

1. **Task 1: trackMeta.js — oEmbed puro con fetch inyectado** - `627d759` (feat)
2. **Task 2: slots estáticos + layout grid + reglas .embed-hidden + toggle simétrico** - `8a19855` (feat)
3. **Task 3: playerCard.js + wiring en playerLayer.js + LEEME de limitaciones** - `640878c` (feat)

**Plan metadata:** (see final docs commit)

_Suite jamás roja: 43·5·0 (partida) → 44·4·0 (T1) → 44·4·0 (T2) → 46·2·0 (T3, npm run validate con build fresco 54.55 kB)_

## Files Created/Modified
- `src/player/trackMeta.js` - oembedUrl + resolveMeta (cache, fetch inyectable) + CARATULA_PUNK — módulo puro testeable en Node
- `src/player/playerCard.js` - initPlayerCard(controller): UI del reproductor compacto sobre slots estáticos
- `index.html` - slots estáticos del card dentro de .player-panel (posición estructural intacta: mus05 audita main </main> aside)
- `src/styles/player.css` - grid compartido slot/card + .player-layer.embed-hidden (técnica colapso) + botones 44px (WCAG 2.5.5)
- `src/views/slider.js` - goToSpotify() exportado + toggle simétrico en show() (revealPlayer intacto)
- `src/player/playerLayer.js` - import del card + initPlayerCard(EmbedController) en el callback (createController sigue === 1)
- `public/LEEME.md` - sección append-only "Reproductor compacto (v2) — qué puede y qué no" ( needles readme:gift intactos)

## Decisions Made
- Botones verticales HONESTOS según research (decisión recomendada (c)+(a)): ▶/❚❚ = togglePlay, ⟲ = restart; SIN next ni volumen (no existen en la API — documentado en LEEME)
- Dedupe por URI en cargarMeta: playback_update llega ~1 vez/segundo; solo se refresca carátula/título cuando el tema CAMBIA (evita re-fetch y flicker)
- Track provisional: al cambiar de tema se muestra la URI mientras llega el oEmbed (feedback inmediato, luego title real)
- Modo offline (sin controller): initPlayerCard retorna temprano; body.player-offline + regla CSS ocultan el card

## Deviations from Plan

None - plan executed exactly as written. Los 3 tasks con sus verify automated en verde al primer corrida (trackmeta:unit ✅ T1; player:card + embed:css-only ✅ T3; suite con la aritmética exacta en cada frontera).

## Issues Encountered
None. Única nota operativa (no del código): los verify inline `node -e` del plan se ejecutaron vía archivos .cjs temporales porque PowerShell corrompe el escaping de comillas — los scripts corrieron VERBATIM y pasaron ("trackMeta OK", "slots + CSS + toggle OK", "player card wired + superficie real OK").

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness
- V2-PLAYER + V2-EMBED entregados y sus 3 checks en ✅; suite 46 ok · 2 pendientes · 0 fallas (resp:responsive → 01-04, uiux:polish → 01-05)
- 01-04 (responsive) tiene anchors nuevos a acomodar: .player-panel ahora es grid con card compartiendo celda (el check resp:responsive exige .player-panel en el media query móvil — ya declarado en player.css como grid, acomodar width en 01-04)
- 01-05 (uiux) debe incluir :focus-visible para .player-btn y el card (el check uiux:polish pide ≥6 grupos)
- Verificación sensorial (oEmbed real con sesión de Spotify, playingURI track-vs-playlist, click→slider, carátula al cambiar de tema) queda como pending-human-device-test para el checkpoint UAT de 01-04/01-05 (patrón del proyecto)

---
*Phase: 01-responsive-pwa-rejigue-ui-ux-idea-v2*
*Completed: 2026-12-22*

## Self-Check: PASSED

- 7/7 key-files verificados en disco (2 created + 5 modified)
- 3/3 task commits verificados en git log (627d759, 8a19855, 640878c)
- Suite en frontera final: `npm run validate` → 46 ok · 2 pendientes · 0 fallas, exit 0 (2× verificada: build fresco + node directo)
