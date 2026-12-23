---
phase: 03
phase_name: layout-full-screen-player-chico-con-track-real-navegacion-flechas-sfx-stickers-sin-overlap-idea-v4
status: human_needed
verified: 2026-12-23
must_haves_total: 8
must_haves_verified: 8
gaps: none
verifier: gsd-verifier (inline)
method: goal-backward 3 niveles (existe → sustantivo → cableado) contra el codebase REAL
---

# VERIFICATION — Phase 3: Layout full-screen + player chico con track real + navegacion flechas SFX + stickers sin overlap (idea v4)

**Goal (ROADMAP.md):** Evolucionar el regalo punk v3 a v4: sliders que aprovechan el viewport completo, fix del drag del player flotante para mover en X E Y, pasada de pulido UI/UX general, player más chico (compacto estilo ventana XP), player que muestra SIEMPRE el track actual (oEmbed por track: boot=track[0], shuffle=track conocido; si el bridge trajera metadata, usarla), navegación nueva sin prev/next (flechas punk FIJAS laterales + SFX post-gate + continuar →), player OCULTO hasta post-gate y stickers reposicionados que jamás tapan texto — suite Nyquist jamás roja y reglas de oro intactas.

**Método:** Cada must-have verificado en 3 niveles contra el codebase REAL (no contra los SUMMARY): (1) existe el artefacto, (2) es sustantivo (no stub), (3) está cableado. Evidencia primaria: suite Nyquist en vivo **71·0·0 ×2** (node directo + build fresco), sweep de reglas de oro (12 tokens = 0 violaciones), dist fresco grepeado, probe QA de Zoe (14 edge cases → doblados al suite), verificación en vivo del bridge real y del oEmbed (research del día).

## Must-Haves verificados (8/8 ✓)

### MH-1 — Layout full-screen (V4-FULL) ✓ VERIFIED
- Existe: src/styles/v4.css (ÚLTIMA capa de cascada — main.js la importa después de uiux.css, assert del propio check v4full:viewport).
- Sustantivo: destraba AMBOS anchors del encogimiento (`#view-container { margin-left: 0 }` + `.view { max-width: min(1100px, 100%) }`), reserva SOLO en banda sonora (`#view-container.view-embedded` → 440px; ≤768px vuelve a 0) y jerarquía clamp().
- Cableado: slider.js togglea `view-embedded` junto a `embed-hidden` (mismo punto de verdad en show()); dist/index.html fresco contiene la v4 inlineada. slides.css/uiux.css/responsive.css SIN tocar (resp:responsive + uiux:polish verdes).

### MH-2 — Drag X e Y (V4-DRAG) ✓ VERIFIED
- Existe: src/player/playerV4.js (rectVentana/trackInicialDe/uriDeTrack — puro) + fix en drag.js medidas().
- Sustantivo: la ROOT CAUSE del bug "solo horizontal" corregida — el HOST es fixed top:0;bottom:0 → offsetHeight=viewport → maxY=0; ahora `medidas() = rectVentana(layer) || fallback`. v4player:unit + v4drag:rect verdes (la línea vieja exacta = 0 ocurrencias; clampPos/coercePos/UMBRAL_DRAG/persist/resize conservados). Zoe: probe matemático confirma `clampPos({x:100,y:200},{w:304,h:260},{w:1000,h:800}) → {x:100,y:200}` — Y>0 posible con el rect de ventana.
- Cableado: drag.js importa rectVentana de playerV4.js; persistencia punk:v1:playerPos y re-clamp de resize intactos (player:drag verde); JAMÁS desmonta/reparenta (mus05 + player:drag: 0 appendChild/removeChild/innerHTML/.destroy en src/).

### MH-3 — Pulido UI/UX (V4-UIUX) ✓ VERIFIED
- Existe: v4.css con clamp() de jerarquía (h2 hasta 2.6rem, párrafos 1.1rem/1.7, window-body con breathing).
- Sustantivo: v4full:viewport exige clamp( ✓; uiux.css/responsive.css intactos (checks verdes) — el pulido NO rompe focos/hovers/touch targets vigentes (.player-btn 44px conservado, WCAG 2.5.5).
- Cableado: aplica a las 6 vistas vía cascada (dist fresco lo inlinea). La valoración estética final es del usuario (pending-human-device-test).

### MH-4 — Player chico (V4-SIZE) ✓ VERIFIED
- Existe: player.css compacto — `.player-layer.embed-hidden .player-panel { transform: scale(.8) }` (transform-only, ANTES del bloque MUS-06 → is-collapsed sigue ganando), cover 64px (era 96), título 12px, artista 10px, progreso 6px.
- Sustantivo: v4size:compacto verde + embed 352×352 INTACTO en playerLayer.js (MUS-01 — el embed grande solo en banda sonora, regla .embed-hidden vigente) + targets 44px.
- Cableado: escala en el estado card (embed-hidden), sin display:none (0 declaraciones — check pelea comentarios), el iframe vive (R2).

### MH-5 — Track SIEMPRE real (V4-TRACK) ✓ VERIFIED
- Existe: playerV4.js (trackInicialDe/uriDeTrack) + playerCard boot-track.
- Sustantivo: v4track:always verde — boot = track[0] del JSON del sync → resolveMeta; shuffle = uriDeTrack(id) ANTES del loadEntity; playlist cargada sigue por playingURI (bridge real). VERIFICADO EN VIVO HOY: (a) bridge e464acc re-descargado (256985 bytes, hash sin cambiar): eventos ready|playback_started|playback_update|error, 0 metadata de track, 0 track_changed — el approach oEmbed-predictivo es el único posible; (b) oEmbed del track[0] 7iXP6euYfDfeiD36vQlfnn → title "Brutal Love" + thumbnail_url 300×300 (HTTP 200, fetch real).
- Cableado: playerCard importa playerV4 (uriDeTrack ×2: boot + shuffle); dedupe por URI conserva el flujo v3; fallback CARATULA_PUNK honesto si la red falla. El sonido/carátula reales requieren sesión → pending-human-device-test.

### MH-6 — Navegación nueva (V4-NAV) ✓ VERIFIED
- Existe: index.html SIN nav-prev/nav-next (0 ocurrencias — requisito literal) CON #nav-arrows (◀/▶ fijos left/right), continuar → ×5 (vistas 1..5; TABLEROS sin botón fake) y #nav-sfx (toggle).
- Sustantivo: src/player/sfx.js — WebAudio LAZY (0 `new AudioContext(`, `new AC()` dentro del disparo — Pitfall autoplay), resume si suspended, blip doble punk (sfxCore notasSfx/gananciaEn), toggle punk:v1:sfx con coerce, try/catch doble (jamás rompe la navegación), 0 archivos de audio (est02).
- Cableado: slider.js — guard re-escrito sin los nodos viejos (Pitfall 4 evitado), flechas + continuar cableados, `dispararSfx(dir)` UN punto de disparo en show() solo cuando el slide CAMBIA (flechas/continuar/dots/teclado/swipe lo reciben todos; boot show(1) no suena). sliderCore.js byte-a-byte intacto (unit verde). Contrato evolucionado honestamente: views:slider ahora exige nav-arrows + 0 prev/next (patrón swap v3).

### MH-7 — Player oculto post-gate (V4-HIDE) ✓ VERIFIED
- Existe: clase `.is-boot-hidden` (collapse.js la AGREGA al boot; gate.js la QUITA después de requestPlay — orden asertado por v4hide:postgate).
- Sustantivo: regla CSS opacity 0 + visibility hidden + pointer-events none (0 display:none — R2), transición compositada; estado NO persistido (es "cada carga", como el gate).
- Cableado: main.js boot → initCollapse (oculta) → gate click (reveala + requestPlay). El embed grande sigue gobernado por .embed-hidden (regla v2 vigente, embed:css-only verde).

### MH-8 — Stickers sin overlap (V4-STICK) ✓ VERIFIED
- Existe: v4.css — `.st-pos-bl/.st-pos-br` → bottom:8px (borde inferior; #view-nav es centrado y las esquinas quedan afuera del área del texto) + familia reducida (13px/10px, ≤480px: 6px/11px).
- Sustantivo: 0 reglas sobre #board-canvas (guard TABLEROS intacto — graf:canvas verde), 0 z-index, 0 touch-action (check pelea comentarios), pointer-events:none de la base intacto.
- Cableado: v4.css es la última capa → gana sobre stickers.css sin tocarla (est03:stickers verde). La valoración visual final es del usuario (pending-human-device-test).

## Requirement IDs (8/8 SATISFIED — cross-check ROADMAP ↔ plans ↔ code)

| Req | Plan(es) | Evidencia automatizada | Status |
|-----|----------|------------------------|--------|
| V4-FULL | 03-04 (contrato 03-01) | v4full:viewport ✓ + dist fresco | ✓ SATISFIED |
| V4-DRAG | 03-02 | v4drag:rect + v4player:unit + drag:unit + player:drag ✓ | ✓ SATISFIED (sensory → human) |
| V4-UIUX | 03-04 | v4full:viewport (clamp) + uiux:polish ✓ | ✓ SATISFIED (sensory → human) |
| V4-SIZE | 03-02 | v4size:compacto + MUS-01 352 intacto ✓ | ✓ SATISFIED (sensory → human) |
| V4-TRACK | 03-02 | v4track:always + v4player:unit + oEmbed verificado en vivo ✓ | ✓ SATISFIED (sesión real → human) |
| V4-NAV | 03-03 | v4nav:arrows + v4sfx:wire + v4sfx:unit + views:slider evolucionado ✓ | ✓ SATISFIED (audio → human) |
| V4-HIDE | 03-02 | v4hide:postgate ✓ | ✓ SATISFIED (visual → human) |
| V4-STICK | 03-04 | v4stick:margins + est03:stickers ✓ | ✓ SATISFIED (visual → human) |

Sin requirements huérfanos (REQUIREMENTS.md no existe en el proyecto — la trazabilidad vive en ROADMAP: los 8 IDs aparecen en los planes y ninguno quedó sin plan).

## Reglas de oro (cross-check transversal) ✓ TODAS INTACTAS

| Regla | Evidencia |
|-------|-----------|
| mus05 invariants | 1 definición onSpotifyIframeApiReady + 1 call site createController (playerLayer.js:49) + 0 destroy + mus05:player-static ✓ |
| Player capa raíz NUNCA desmonta/reparenta | 0 appendChild/removeChild/innerHTML en src/; drag y escala SOLO transform/clases; 0 display:none declaraciones en player.css |
| toBlob only | 0 drawImage en TODO src/ (guard v1 vigente) |
| Sin confirm() nativo | 0 ocurrencias confirm(/alert(/prompt( en src/ e index.html |
| Suite NUNCA roja | Fronteras REALES con commits: 62·9·0 (03-01) → 67·4·0 (03-02) → 69·2·0 (03-03) → 71·0·0 (03-04) → 71·0·0 ×2 (03-05) — 0 fallas en CADA commit; los planes 02/03/04 se cerraron con commits atómicos porque el gating sobre archivos creados dentro del mismo plan hacía rojo cualquier commit intermedio (documentado en los SUMMARY) |
| est02:textures | walk src/ = 0 archivos imagen/audio; SFX WebAudio; texturas/carátula fallback data-URI |

## QA adicional (Zoe) ✓ VOBO

- Probe adversarial: 14 edge cases sobre los módulos puros nuevos (no-finite en gananciaEn, case-sensitive en notasSfx, sparse arrays/arrary-likes/no-strings en trackInicialDe/uriDeTrack, clampPos con rect de ventana) — 14/14 tras corregir UNA expectativa del propio probe (contrato: no-finite → nivel inicial); los casos de valor quedaron DOBLADOS en v4sfx:unit/v4player:unit (suite 71·0·0 se mantiene).
- Security (Mia): VOBO SECURITY ✓ — 0 CRITICAL/HIGH; 4 moderate pre-existentes en devDeps (no viajan al dist); 0 deps nuevas en la fase.

## Human Verification Required (pending-human-device-test)

Automatizado completo; quedan sensoriales (13 pasos en 03-05-UAT.md):
1. Drag del player en X e Y con iframe vivo + persistencia visual (gesto real)
2. Boot "Brutal Love" + carátula real con sesión/playback de Spotify
3. SFX audible post-gate + toggle "sfx"
4. Player compacto + oculto pre-gate (visual)
5. Full-screen y stickers sin overlap (valoración visual del usuario)

## Veredicto

**GOAL ALCANZADO EN LO AUTOMATIZABLE** — 8/8 must-haves verificados (3 niveles), 8/8 requisitos con evidencia, suite 71·0·0 ×2, reglas de oro intactas, sweep 0 violaciones, dist fresco correcto. Sensorial → dispositivo del receptor (pending-human-device-test, patrón del proyecto).
