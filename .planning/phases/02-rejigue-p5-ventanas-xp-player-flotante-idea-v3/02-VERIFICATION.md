---
phase: 02
phase_name: rejigue-p5-ventanas-xp-player-flotante-idea-v3
status: human_needed
verified: 2026-12-22
must_haves_total: 7
must_haves_verified: 7
gaps: none
verifier: gsd-verifier (inline)
method: goal-backward 3 niveles (existe → sustantivo → cableado) contra el codebase REAL
---

# VERIFICATION — Phase 2: Rejigue P5 + ventanas XP + player flotante (idea v3)

**Goal (ROADMAP.md):** Evolucionar el regalo punk v2 a v3: lenguaje UI/UX Persona 5, sliders como ventanas Windows XP, reproductor flotante en ventana XP ARRASTRABLE con posición persistida, mejoras del player (foco track, seek ±, shuffle vía sync en build, barra de progreso) y slider banda sonora con playlist activa + guardadas como cards clickeables — suite Nyquist jamás roja y reglas de oro intactas.

**Método:** Cada must-have verificado en 3 niveles contra el codebase (no contra los SUMMARY): (1) existe el artefacto, (2) es sustantivo (no stub), (3) está cableado. Evidencia primaria: suite Nyquist en vivo (61·0·0 ×2), sweep de reglas de oro (12 tokens = 0), dist fresco grepeado, y las corridas unitarias de edge cases.

## Must-Haves verificados (7/7 ✓)

### MH-1 — Contrato Nyquist v3 declarado ANTES de los artefactos ✓ VERIFIED
- scripts/validate.mjs contiene los 13 checks v3 (sync:unit, sync:tracks, xp:windows, p5:style, p5:wipe, drag:unit, player:drag, seek:unit, player:seek, player:shuffle, player:progress, player:track, banda:slots) — verificado por la salida real de la suite (todos aparecen OK al cierre, ningún FAIL).
- Aritmética de fronteras: 48·13·0 (T1) → 50·11·0 → 51·10·0 → 53·8·0 → 55·6·0 → 60·1·0 → 61·0·0 ×2 — jamás roja (cada corrida registrada en los SUMMARY/UAT).

### MH-2 — Shuffle-sync operativo (V3-SYNC) ✓ VERIFIED
- Existe: scripts/sync-tracks.mjs + src/data/playlist-tracks.json + package.json con "prebuild".
- Sustantivo: JSON con 100 IDs únicos de 22 chars (verificado por sync:tracks: cota ≥20, regex, dedupe) + fallback de cache en el script (assert del check).
- Cableado: `npm run build` corre prebuild ANTES de vite build — EVIDENCIA EN VIVO: `[sync-tracks] 100 tracks → src/data/playlist-tracks.json (playlist 3ireYkOVjK08uKwmUKOo8p)` durante el build.
- Wiring downstream: playerCard.js importa el JSON (player:shuffle verde: import estático + loadEntity('spotify:track:'+id) + no-op honesto + 0 destroy/createController).

### MH-3 — Ventanas XP vendorizadas y scoped (V3-XP) ✓ VERIFIED
- Existe: src/styles/xp.css con las 5 clases .punk-* y el bevel verbatim de 98.css.
- Sustantivo: 0 fuentes externas (count .woff/.ttf = 0), 0 @import, glifos data-URI — xp:windows verde.
- Cableado: import en main.js (entre stickers y responsive; uiux sigue última — build lo inlineó: dist/index.html contiene punk-title-bar ✓) + chrome estático en las 6 vistas (p5:style + views:slider 6 secciones verdes).

### MH-4 — Lenguaje P5 vivo (V3-P5) ✓ VERIFIED
- Existe: src/styles/p5.css (repeating-linear-gradient 115deg, clip-path, radial-gradient, cursor: url(, prefers-reduced-motion opt-out).
- Sustantivo: ~78 spans .ch PRE-ESCRITOS en los 6 h2 (count verificado por p5:style ≥10; el JS jamás los genera — mus05 verde), #punk-wipe con 3 panes.
- Cableado: slider.js show() dispara el wipe (p5:wipe verde: punk-wipe + void + classList.add('go')) y el dist lo inlinea (punk-wipe ✓ en vivo).

### MH-5 — Player flotante arrastrable (V3-DRAG) ✓ VERIFIED
- Existe: src/player/drag.js (exporta coercePos/clampPos/initPlayerDrag).
- Sustantivo: drag:unit verde (coerce/clamp/edge cases); setPointerCapture + releasePointerCapture + pointercancel + umbral + resize re-clamp (player:drag verde).
- Cableado: main.js initPlayerDrag() tras initCollapse ✓; player.css transform del HOST con var(--punk-x/y) + touch-action count === 1 ✓; persistencia punk:v1:playerPos vía facade storage ✓; JAMÁS desmonta/reparenta/recrea (sweep 0 appendChild/removeChild/innerHTML/.destroy sobre src/ + mus05:player-static verde con createController único call site) ✓.

### MH-6 — Mejoras del player (V3-PLAYER) ✓ VERIFIED
- Existe: src/player/seekCore.js (seekSeconds/pickRandomTrack — seek:unit verde con edge cases) + card ampliada en index.html (player-back/fwd/random + .punk-progress + player-track-title/artist + ids v2 preservados).
- Sustantivo: playerCard.js con controller.seek(seekSeconds(...)) + fallback restart() honesto + TRACKS_IDS + scaleX(pct) + aria-valuenow + artista SOLO con patrón real "Artista - Tema" (player:seek/shuffle/progress/track verdes).
- Cableado: listeners sobre el controller ÚNICO (0 recreación); superficie honesta verificada: count seekBackwards/seekForward/nextTrack/previousTrack sobre src/ === 0.
- Superficie REAL re-verificada durante el research: seek(seconds) EXISTE en el bridge real e464acc (fetch hoy) — corrige la premisa v2.

### MH-7 — Banda sonora (V3-BANDA) ✓ VERIFIED
- Existe: src/playlists/banda.js + slots estáticos en index.html (banda-active + ≥8 .banda-item + banda-more).
- Sustantivo: banda:slots verde (setPlaylist + resolveMeta + recortarGuardadas + 0 DOM generado + cap BANDA_MAX=8); edge cases en vivo: 10 guardadas → 8 visibles + 2 ocultas, null/basura → sin crash.
- Cableado: initBanda(state) en el boot tras initBoards ✓; click → setPlaylist(id) → requestLoad → loadEntity (R3) ✓; mus03/mus04 intactos.

## Reglas de oro (cross-check transversal) ✓ TODAS INTACTAS

| Regla | Evidencia |
|-------|-----------|
| mus05 (0 innerHTML/appendChild/removeChild/import(/destroy en src) | sweep git grep -F 12 tokens = 0 violaciones + mus05:player-static verde |
| Player en capa raíz nunca se desmonta/reparenta | el drag es transform sobre el HOST (player.css var(--punk-x/y)); el iframe ni se entera; createController 1 call site |
| toBlob only | graf:export verde (intacto); 0 toDataURL en sweep |
| sin confirm() nativo | sweep 0 (overlay punk #clear-overlay intacto) |
| suite nunca roja en ninguna frontera | cada frontera de tarea verificada: 0 fallas en las 12 corridas registradas |

## Traceability de requirements (6/6)

| Req | Plan | Must-haves | Estado |
|-----|------|-----------|--------|
| V3-SYNC | 02-01 (+02-04 wiring) | MH-2 | ✓ Complete |
| V3-XP | 02-02 | MH-3 | ✓ Complete |
| V3-P5 | 02-02 | MH-4 | ✓ Complete |
| V3-DRAG | 02-03 | MH-5 | ✓ Complete |
| V3-PLAYER | 02-04 | MH-6 | ✓ Complete |
| V3-BANDA | 02-05 | MH-7 | ✓ Complete |

## Verificación humana requerida (pending-human-device-test)

Registrada en 02-05-UAT.md (10 pasos, patrón del proyecto). Las 3 dependientes de runtime Spotify/dispositivo:
1. **Seek en tracks con sesión real** — los docs describen seek con prosa "podcast"; el comando del bridge es genérico (confianza MEDIA-ALTA). Fallback restart() ya declarado en la UI si no aplicara.
2. **Drag auditivo** — el mecanismo (transform-only, cero DOM ops) está verificado estáticamente; el "la música nunca se corta" audible es del dispositivo.
3. **Aleatorio con playlist real del receptor** — el sync actual usa la playlist default (100 IDs reales); al cambiar DEFAULT_PLAYLIST_URL el receptor corre `npm run build` y la lista se regenera.

## Gaps

none

## Verdict

**human_needed** — 7/7 must-haves verificados ✓ · suite 61·0·0 ×2 · sweep 0 · 6/6 requirements Complete. La fase está lograda en lo automatizable; los 3 ítems de arriba requieren el dispositivo del receptor (ya instrumentados en el UAT y en el LEEME).
