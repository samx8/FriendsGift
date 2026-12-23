# Phase 3: Layout full-screen + player chico con track real + navegacion flechas SFX + stickers sin overlap (idea v4) - Research

**Researched:** 2026-12-23
**Domain:** IFrame API real (bridge e464acc re-verificado HOY), drag.js/CSS transform, layout viewport, WebAudio SFX, suite Nyquist validate.mjs
**Confidence:** HIGH (verificado en vivo: bridge real descargado y grepeado HOY, oEmbed de track[0] fetch HOY, TODO el código src/ leído completo)

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
- **Reglas de oro INTOCABLES** (idea-v4.md Estado base): mus05 invariants intactos (1 onSpotifyIframeApiReady, 1 createController, jamás destroy/remount del iframe) · player en capa raíz NUNCA desmonta/reparenta (drag y resize SOLO transform CSS del HOST) · toBlob only · sin confirm() nativo · suite Nyquist NUNCA roja en ninguna frontera · est02:textures 0 archivos de imagen en src/ (SFX sintetizado WebAudio o data-URI, NUNCA archivos de audio).
- **Estado base v3 locked**: fase v3 completa (61 checks verdes), ventanas XP .punk-window, player flotante drag.js (punk:v1:playerPos), seek ±10s, shuffle-sync prebuild (100 IDs en src/data/playlist-tracks.json), banda sonora activa+guardadas, rejigue P5.
- **Navegación locked**: QUITAR los botones prev/next actuales; flechas punk FIJAS a los lados de la pantalla (left/right) para pasar de slider + SFX al cambiar (WebAudio o data-URI, solo TRAS el gate; reduced-motion no silencia audio pero considerar toggle); botón "continuar →" al FINAL de cada texto que avanza al siguiente slider.
- **Player locked**: más chico (compacto, ventana XP chica, tipografías y carátula escaladas down) · muestra SIEMPRE el track actual vía oEmbed del track (boot=track[0] del JSON del sync, shuffle=track conocido del loadUri; si el bridge real trajera metadata de track, usarla) · OCULTO hasta post-gate · embed grande sigue solo en banda sonora (regla .embed-hidden vigente) · drag debe funcionar en X e Y (persistencia punk:v1:playerPos se mantiene).
- **Layout/stickers locked**: sliders a full viewport (menos contenido encogido al centro), jerarquía visual mejorada · stickers a esquinas/bordes/márgenes o reducidos en vistas con texto largo — JAMÁS sobre texto legible.

### Claude's Discretion
- Distribución interna de planes/waves, nombres de módulos nuevos y checks Nyquist concretos (patrón Wave 0: contrato ANTES del artefacto, needsFiles-gated, suite jamás roja).
- Detalles visuales de flechas punk y "continuar →" (var(--punk-*), sin hex nuevos).
- Estrategia exacta del fix de drag.js tras investigar el código real (delta Y faltante vs clamp Y defectuoso) — RESUELTO HOY: ver Pitfall 1, es el clamp sobre el HOST full-height, no el delta.
- Elección del oscilador/envolvente del SFX (WebAudio) o del data-URI.

### Deferred Ideas (OUT OF SCOPE)
None — idea-v4.md cubre el alcance de la fase (los 8 requerimientos son todos deliverables v4).
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| V4-FULL | Sliders usan más viewport (ancho/alto), menos contenido encogido al centro | `.view { max-width: 720px }` (slides.css:9) + `#view-container { margin-left: 440px }` (shell.css:23) son los 2 anchors del encogimiento; `#view-nav` es fixed bottom-center (shell.css:26-29); responsive.css re-declara margen 440→0 en ≤768px (ya existe el patrón de override quirúrgico) |
| V4-DRAG | Player flotante se mueve en X e Y (hoy solo X) | ROOT CAUSE VERIFICADA HOY (Pitfall 1): el delta Y SÍ se calcula (drag.js:67-71); el bug es el clamp — `.player-layer` es fixed con `top:0; bottom:0` (player.css:2) → `layer.offsetHeight` = altura del viewport → `clampPos` maxY = 0 → Y siempre 0. Fix: medir la VENTANA real (.player-panel/.punk-window) para el rect |
| V4-UIUX | Otra pasada de pulido, foco en aprovechar pantalla y jerarquía | Capa de cascada existente (uiux.css ÚLTIMA) + tokens.css var(--punk-*); patrón v2: overrides quirúrgicos de anchors verificados |
| V4-SIZE | Player más chico (compacto XP, tipos y carátula down) | `.player-panel { width: 380px }` + `.player-embed-slot/#embed-iframe { 352px }` (player.css:3-5) + options `{width:'352',height:'352'}` (playerLayer.js:38, MUS-01) + `.player-cover { 96px }` + responsive.css `player-panel 380→300` en ≤768px |
| V4-TRACK | Player SIEMPRE con track actual (nombre+carátula) | VERIFICADO HOY: bridge NO trae metadata (verificación abajo) → oEmbed-predictivo OBLIGATORIO. trackMeta.resolveMeta(uri) YA acepta `spotify:track:ID` (RE_URI en trackMeta.js:5-11) y oEmbed de track VERIFICADO EN VIVO HOY: track[0]=7iXP6euYfDfeiD36vQlfnn → title "Brutal Love" + thumbnail_url 300x300. Boot: playerCard puede precargar resolveMeta('spotify:track:'+TRACKS_IDS[0]); shuffle/random ya conoce su id (playerCard.js:100-104: pickRandomTrack → loadEntity('spotify:track:'+id)) — solo falta pasar ese id al meta-loader. Playlist completa cargada por form (loadEntity de playlist URI) → playback_started SÍ dispara con playingURI del primer track (patrón probado en v2/v3) |
| V4-NAV | Flechas punk FIJAS a los lados + SFX al cambiar + "continuar →" al final de cada texto; SIN prev/next | `#nav-prev`/`#nav-next` (index.html:166,176 + slider.js:17-21,89-90 + shell.css:30-38 + responsive.css:17) son los anchors a quitar; dots/counter quedan (dots = salto directo APG probado); swipe/teclado (sliderCore nextIndex/classifySwipe/isTypingTarget) quedan intactos; SFX: WebAudio (AudioContext creado post-gate — gesto de usuario ya existe) o data-URI; trigger natural en show() |
| V4-HIDE | Player oculto hasta post-gate (ni prev/next al inicio) | El gate ES el momento: gate.js:8-12 click → requestPlay() + is-leaving; body ya recibe `player-ready` (playerLayer.js:44) — usar una clase post-gate sobre .player-layer (contrato collapse: SOLO clase CSS, jamás display:none) |
| V4-STICK | Stickers sin overlap con texto | Anchors: `st-pos-bl/br { bottom: 70px; left/right: 18px }` (stickers.css:30-31) — flotan sobre la banda del nav y pueden pisar el body del .punk-window cuando la vista está a full-width; `st-gate-l/r` ok (mueren con el gate); patrón corrección = mover posiciones a bordes que el contenido no alcanza / reducir en vistas de texto largo; stickers SIEMPRE pointer-events:none (stickers.css:16) — el problema es visual, no de interacción |
</phase_requirements>

## Summary

La fase v4 es una evolución de superficie (CSS/layout/nav) con UNA pieza de datos (track actual) y UN bug real (drag Y). Todo el terreno ya está instrumentado por v2/v3: hay facade de storage, módulos puros unit-testeables, suite Nyquist de 61 checks con patrón Wave 0 needsFiles-gated, y la superficie del bridge está re-verificada HOY byte a byte. **Primary recommendation:** fix de drag Y midiendo la ventana real del player (no el host full-height); track actual vía oEmbed-predictivo (track[0] al boot, id conocido en shuffle — el bridge NO trae metadata); layout full-screen destrabando los 2 anchors (margin-left 440px + max-width 720px); navegación reemplazando prev/next por flechas laterales fijas + SFX WebAudio post-gate + "continuar →" en cada vista; player chico por overrides de las medidas 380/352/96/112; player oculto con clase post-gate; stickers fuera del área de texto.

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| Vanilla ES modules (proyecto) | — | Toda la lógica | Patrón del proyecto: módulos puros importables desde Node (validate.mjs) + wiring DOM en módulos con init |
| Spotify IFrame API (bridge e464acc) | v1 (embed-cdn.spotifycdn.com) | Audio persistente | ÚNICO createController (mus05); superficie re-verificada HOY |
| WebAudio API (nativa) | — | SFX de navegación | 0 deps, 0 archivos de audio (regla est02), oscilador+gain+envelope; el gesto del gate ya desbloquea autoplay |
| CSS custom properties + transform | — | drag/layout/player chico | Contrato vigente: el HOST se mueve con translate3d(var(--punk-x),var(--punk-y)) |
| Vite 8 + vite-plugin-singlefile + PWA | ya instalado | build/dist | build:dist con allowlist sw.js/workbox vigente |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| oEmbed open.spotify.com | — | title + thumbnail_url del track | resolveMeta(trackMeta.js) YA soporta track URIs — verificado en vivo HOY |
| src/data/playlist-tracks.json | prebuild sync-tracks.mjs | lista de 100 track IDs | boot=track[0]; shuffle ya lo consume pickRandomTrack |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| oEmbed-predictivo del track | esperar evento con metadata | NO existe tal evento en el bridge (verificado HOY) — alternativa descartada |
| SFX data-URI WAV base64 | WebAudio oscilador | data-URI infla el singlefile ~4/3 del tamaño binario; WebAudio = bytes ~0 y envolvente punk programable. data-URI queda como fallback si el AudioContext fallara (ambos cumplen est02) |
| Flechas como pseudo-elementos | elementos <button> reales | flechas deben ser focusable/ARIA (operables por teclado/AT) → botones reales en <nav> fijo a los lados |

**Installation:** ninguna — cero deps nuevas (regla del proyecto).

## Architecture Patterns

### Recommended Project Structure
```
src/
├── views/slider.js        # flechas laterales + continuar→ + SFX trigger en show() (quitar prev/next)
├── views/navCore.js       # (nuevo, opcional) math/nombres puros de flechas si el plan lo necesita
├── player/drag.js         # FIX: rect = ventana real del player (no el host full-height)
├── player/sfx.js          # (nuevo) módulo PURO con oscilador WebAudio + guard post-gate + toggle
├── player/playerCard.js   # boot-track[0] + shuffle conoce su id → oEmbed SIEMPRE
├── player/playerLayer.js  # clase post-gate (player oculto hasta arrancar la música)
├── player/gate.js         # el click del gate = momento de revelar (post-gate)
├── styles/slides.css      # full viewport: destrabar max-width 720px
├── styles/shell.css       # destrabar margin-left 440px + re-ubicar nav inferior (sin prev/next)
├── styles/nav-arrows.css  # (nuevo, opcional) flechas punk fijas left/right — última capa de cascada
├── styles/player.css      # player chico (380/352/96/112 → compacto) + hidden post-gate
└── styles/stickers.css    # posiciones fuera del área de texto
```

### Pattern 1: Fix del drag — rect de la VENTANA, no del HOST (VERIFICADO HOY)
**What:** `medidas()` debe medir el contenido movible (`.player-panel`), no `.player-layer` (full-height fixed → maxY=0 → Y clamp a 0 SIEMPRE).
**When to use:** V4-DRAG.
**Example:**
```js
// src/player/drag.js — HOY (bug): el host es fixed top:0;bottom:0 → offsetHeight = viewport → maxY=0
const medidas = () => ({ w: layer.offsetWidth, h: layer.offsetHeight });
// FIX: la ventana XP real es el contenido movible del host
const ventana = () => layer.querySelector('.player-panel');
const medidas = () => { const w = ventana(); return { w: w ? w.offsetWidth : layer.offsetWidth, h: w ? w.offsetHeight : layer.offsetHeight }; };
```
El delta Y ya está bien (drag.js:67-71 calcula dy y clampPos recibe origen.y+dy) — SOLO el rect está mal. La pureza de clampPos/coercePos NO cambia (unit intacto); cambia el CALLER. El persist punk:v1:playerPos y el re-clamp de resize quedan.

### Pattern 2: oEmbed-predictivo del track (boot + shuffle + carga de playlist)
**What:** el nombre+carátula SIEMPRE del track actual sin metadata del bridge:
1. **Boot:** `resolveMeta('spotify:track:' + TRACKS_IDS[0])` al inicializar la card → nombre+carátula reales ANTES del primer playback_started (hoy muestra la carátula punk fallback).
2. **Shuffle/random:** playerCard.js:100-104 ya conoce el id elegido → pasar `'spotify:track:'+id` a cargarMeta (hoy espera el playback_started).
3. **Playlist cargada por form:** playback_started sigue disparando con playingURI (probado v2/v3) — el flujo existente cubre el cambio de playlist.
**When to use:** V4-TRACK. **Example:**
```js
// oEmbed VERIFICADO EN VIVO HOY (2026-12-23):
// https://open.spotify.com/oembed?url=https://open.spotify.com/track/7iXP6euYfDfeiD36vQlfnn
// → { "title": "Brutal Love", "thumbnail_url": "https://image-cdn-ak.spotifycdn.com/image/ab67616d00001e02...", 300x300 }
resolveMeta('spotify:track:' + TRACKS_IDS[0]).then((meta) => { if (!ultimaUri) mostrar(meta, 'spotify:track:' + TRACKS_IDS[0]); });
```

### Pattern 3: SFX WebAudio post-gate (0 archivos, est02 verde)
**What:** módulo PURO+singleton: `AudioContext` creado SOLO tras el gate (el gesto ya ocurrió — autoplay respetado), oscilador + gain envelope corto (ej. square 220→110Hz, 80ms, decay exponencial). Toggle de sonido persistido en punk:v1:sfx { on: boolean } (coerce de tipos, patrón collapse.js). reduced-motion NO silencia audio (política vigente) — el toggle es el opt-out.
```js
// esqueleto (el plan concreta valores): function sfxNavegar(ctx, destino) { osc → gain(0.12→0.0001 exp, 0.09s) → destination }
```
**When to use:** V4-NAV (trigger en show() solo cuando current cambia; jamás en boot).

### Pattern 4: Player oculto post-gate (contrato collapse: SOLO clase)
**What:** `.player-layer` arranca con clase `is-boot-hidden` en el HTML estático (o la aplica initCollapse al boot); el click del gate (gate.js) la quita → la aparición es transition transform/opacity (compositada). JAMÁS display:none en el subárbol (R2: el iframe vive). El estado NO se persiste (es "cada carga", como el gate). El embed grande sigue gobernado por .embed-hidden (regla vigente, intocable).
**When to use:** V4-HIDE.

### Pattern 5: Full viewport (destrabar los 2 anchors)
**What:** `#view-container { margin-left: 440px }` (shell.css:23) y `.view { max-width: 720px }` (slides.css:9) son el encogimiento. La evolución full-screen: margin reservado al player SOLO cuando está visible+expandido (clase, no media query), .view a un ancho mucho mayor (ej. max-width none + padding lateral que respeta flechas y stickers), tipografía/escala suben con clamp(). Overrides quirúrgicos (patrón responsive.css v2: misma especificidad, cascada después).
**When to use:** V4-FULL/V4-UIUX.

### Anti-Patterns to Avoid
- **Medir el HOST para clamp del drag:** es la causa raíz del bug v4 — medir siempre la ventana (.player-panel).
- **Recrear/reparentar el iframe para "resetear" posición o tamaño:** PROHIBIDO (R2/R3/mus05) — solo transform y clases.
- **display:none sobre .player-layer / embed-slot / card:** prohibido (contrato collapse) — solo opacity/visibility/pointer-events/transform.
- **AudioContext al boot:** autoplay bloqueado sin gesto — crear/activar SOLO post-gate.
- **Archivos de audio/imagen en src/:** prohibido (est02) — WebAudio o data-URI.
- **confirm()/alert() nativos:** prohibido (overlay punk ya existe como patrón).
- **Generar DOM desde JS para flechas/continuar:** mus05 exige HTML estático + JS solo setea atributos/clases/textContent.
- **Await del oEmbed en el camino crítico del boot:** resolveMeta es async con fallback punk — nunca bloquear initCollapse/initGate.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Metadata de track | scraper propio de la página del track | oEmbed oficial (resolveMeta YA lo soporta) | CORS *, sin auth, verificado HOY |
| lista de tracks | scraping del embed en runtime | playlist-tracks.json (prebuild sync-tracks.mjs) | el prebuild ya existe y el check sync:tracks lo audita |
| clamp/coerce de posición | nueva lógica | clampPos/coercePos de drag.js (unit vigente) | testeado; solo cambia el rect del caller |
| SFX | cargar mp3 externo | WebAudio nativo | est02 + autoplay + peso del singlefile |
| persistencia de prefs | localStorage directo | facade storage.js (load/save con namespaced+coerce) | contrato mus04 |
| navegación índices | nueva math | nextIndex (sliderCore) | unit vigente, circular 1..total |

**Key insight:** casi todo v4 es re-posicionar/redimensionar lo existente sobre contratos ya testeados; las piezas NUEVAS son: sfx.js (puro), el rect del drag en el caller, el boot-track en playerCard, y el HTML/CSS de flechas+continuar.

## Common Pitfalls

### Pitfall 1: Clamp del drag sobre el HOST full-height (ROOT CAUSE del bug v4 — verificada HOY)
**What goes wrong:** `.player-layer` es `position:fixed; left:0; top:0; bottom:0` (player.css:2) → `layer.offsetHeight` ≈ innerHeight → `clampPos` calcula `maxY = viewport.h - rect.h = 0` → la Y se clamp a 0 SIEMPRE, aunque pointermove calcule dy correctamente.
**Why it happens:** el host es un CONTENEDOR full-height (flex, align-items:flex-start) — no la ventana visible.
**How to avoid:** `medidas()` mide `.player-panel` (la ventana XP real). Los unit de clampPos NO cambian (la función ya es correcta); el caller deja de pasar el rect del host.
**Warning signs:** el player se mueve horizontal pero no vertical desde el día 1 — exactamente el reporte del usuario.

### Pitfall 2: Evento de metadata que no existe
**What goes wrong:** asumir que playback_started/playback_update traen título/carátula.
**Why it happens:** la UI de otros embeds sí muestra metadata (vive DENTRO del iframe, no en el bridge).
**How to avoid:** verificado HOY contra el bridge real (256985 bytes, hash SIN cambiar desde el research v3): whitelist `ready|playback_started|playback_update|error` (+ `uiaction/*` internos); payload de playback = {playingURI, isPaused, isBuffering, position, duration} — 0 título/arte. trackName/album/artist del source son SOLO del parser de URIs `spotify:local:` (no playback). Usar oEmbed-predictivo (Pattern 2).
**Warning signs:** quedarse esperando un evento que nunca llega → card con nombre de playlist o URI cruda para siempre.

### Pitfall 3: AudioContext bloqueado por autoplay
**What goes wrong:** crear el AudioContext antes del gate → estado "suspended" para siempre en algunos browsers.
**How to avoid:** crear/resumir el contexto SOLO en el click post-gate (primer trigger de SFX ya es post-gate); try/catch → silencio elegante, jamás excepción en el camino de navegación.

### Pitfall 4: Quitar prev/next rompe suite/AT si se hace a medias
**What goes wrong:** borrar los botones del HTML pero dejar referencias en slider.js (prevBtn/nextBtn null-check ya existe: `if (!prevBtn || !nextBtn) return` abortaría TODO el init del slider).
**How to avoid:** tarea ATÓMICA: HTML (quitar botones, agregar flechas laterales + continuar) + slider.js wiring + shell.css/nav CSS en el MISMO commit; los guards de slider.js se re-escriben para los NUEVOS nodos.
**Warning signs:** initSlider con return temprano → dots muertos, fotos sin poblar.

### Pitfall 5: El nav fijo inferior y el swipe
**What goes wrong:** flechas laterales fijas que interceptan el swipe del carrusel (pointerdown en un button → guard de slider.js:111 `closest('button, a, input, textarea, select, canvas')` ya lo evita DENTRO de #view-container, pero las flechas estarán FUERA del container).
**How to avoid:** flechas FUERA de #view-container (hermanas, como .player-layer) → el swipe del container ni las ve; pointer-events solo en los botones.
**Warning signs:** swipe que "arranca" un click de flecha o scroll raro.

### Pitfall 6: Stickers sobre texto a full-width
**What goes wrong:** con la vista a full viewport, el body del .punk-window se ensancha y alcanza las esquinas donde hoy viven st-pos-bl/br (bottom:70px, left/right:18px) → overlap nuevo.
**How to avoid:** reposicionar stickers a márgenes que el contenido NO alcanza (fuera del ancho útil del texto: ej. nivel del título, o esquinas superiores) y/o reducir tamaño en vistas con texto largo; NUNCA sobre .punk-window-body. El guard de TABLEROS (solo esquina superior, canvas intocable) queda.
**Warning signs:** sticker pisando la primera/última línea de un párrafo.

### Pitfall 7: Player chico vs touch targets (WCAG 2.5.5)
**What goes wrong:** escalar todo el player down deja botones <44px.
**How to avoid:** mantener min-height/min-width 44px en .player-btn (responsive.css:18 lo hace en ≤768px; hacerlo global al compactar) — el tamaño chico va por tipografías/caráñula/chrome, no por targets.
**Warning signs:** botones de 30px en desktop.

### Pitfall 8: Suite jamás roja
**What goes wrong:** quitar #nav-prev sin actualizar checks que lo cuentan; checks player:card/embed:css-only/mus05 barrerían strings si el refactor los toca.
**How to avoid:** patrón Wave 0 del proyecto: los checks NUEVOS nacen PENDING needsFiles-gated ANTES del artefacto; los checks VIGENTOS que cuentan elementos (aria:carousel, nav02:dots, reveal:spotify-view, player:*, est02, mus05, drag:unit, sync:*) deben pasar EN CADA frontera — leer validate.mjs antes de tocar cada archivo.
**Warning signs:** aritmética de suite con fallas>0 en cualquier commit.

## Code Examples

### Superficie REAL del bridge (re-verificada HOY 2026-12-23 — hash SIN cambiar: e464acc495fccc01143e.js, 256985 bytes)
```text
// enum IframeAPIEvent: READY='ready', PLAYBACK_STARTED='playback_started', PLAYBACK_UPDATE='playback_update', ERROR='error', ENTER/EXIT_FULLSCREEN='uiaction/*'
// onPlaybackStarted/onPlaybackUpdate SOLO re-emiten el playbackState (payload del iframe)
// payload (probado en producción v2/v3): { playingURI, isPaused, isBuffering, position, duration } — SIN título/carátula
// 0 ocurrencias: track_changed · trackName/album/artist SOLO en el parser spotify:local: (URI factories, no playback)
// métodos existentes: play/pause/resume/togglePlay/restart/seek(s)/loadEntity(uri)/loadUri(uri)/currentUri/addListener
```

### oEmbed de track VERIFICADO EN VIVO HOY
```text
GET https://open.spotify.com/oembed?url=https://open.spotify.com/track/7iXP6euYfDfeiD36vQlfnn
→ 200 { "title": "Brutal Love", "thumbnail_url": "https://image-cdn-ak.spotifycdn.com/image/ab67616d00001e02c74c3e486e2abe5fd55a8676", thumbnail_width: 300, thumbnail_height: 300, provider_name: "Spotify", type: "rich" }
```
resolveMeta('spotify:track:7iXP6euYfDfeiD36vQlfnn') YA produce exactamente esa URL (RE_URI + transformación anti-Pitfall-5 de trackMeta.js).

### SFX WebAudio (esqueleto — el plan concreta notas/envolvente)
```js
// src/player/sfx.js — módulo puro + init wiring. 0 archivos (est02). Autoplay: contexto SOLO post-gate.
export function esSfxOn(prefs) { ... }                    // coerce tipo collapse.js
export function crearSfx(AudioCtxCtor, destino) { ... }   // ctx lazy + oscilador square + gain exp decay ~90ms
export function dispararSfx(sfx, tipo) { ... }            // 'next' | 'prev' — try/catch → silencio
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Card con carátula punk hasta el primer playback_started | oEmbed-predictivo del track[0] al boot | Hoy (verificación) | V4-TRACK boot cubierto |
| prev/next en nav inferior | flechas punk laterales fijas + continuar→ + SFX | v4 | V4-NAV |
| Player 380px + embed 352px | player compacto (medidas down, targets ≥44px) | v4 | V4-SIZE |
| Vista max-width 720px + margen 440px | full viewport con reservas por clase | v4 | V4-FULL |

**Deprecated/outdated:**
- `#nav-prev`/`#nav-next`: se QUITAN (requisito literal). El wiring slider.js de esos ids también.
- Premisa "playback_started trae SOLO {playingURI}": sigue cierta para campos de track; playback_update añade isPaused/position/duration (ya usados desde v3).

## Open Questions

1. **¿El payload real de playback_update en runtime incluye algo más?**
   - What we know: el bridge re-emite el payload sin tocarlo; en producción (v3) se consumen playingURI/isPaused/position/duration.
   - What's unclear: si hubiera campos extra, no cambian el plan (oEmbed sigue cubriendo nombre+carátula).
   - Recommendation: UAT pending-human-device-test (patrón del proyecto); el código debe ser defensivo con `typeof d.x === 'number'`.

2. **¿SFX con WebAudio suena igual en el dispositivo del receptor?**
   - What we know: WebAudio es universal (todos los browsers objetivo); el AudioContext post-gate es el patrón recomendado.
   - Recommendation: UAT sensorial (paso pending-human-device-test); el toggle de sonido da opt-out si molesta.

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Suite Nyquist propia (scripts/validate.mjs, node puro, 1077 líneas) + unit de módulos puros in-process |
| Config file | none — el runner ES scripts/validate.mjs (package.json: `npm run validate` = vite build && node scripts/validate.mjs; rápido: `node scripts/validate.mjs`) |
| Quick run command | `node scripts/validate.mjs` |
| Full suite command | `npm run validate` (build fresco + suite; DOBLE corrida en fronteras de fase) |

### Phase Requirements → Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| V4-FULL | .view sin max-width 720 encogido; margen 440 destrabado por clase; flechas no colisionan | estático (grep/CSS) + unit si hay math | `node scripts/validate.mjs` → checks v4-full:* | ❌ Wave 0 |
| V4-DRAG | drag X e Y: medidas() usa .player-panel; clampPos/coercePos intactos | unit (drag:unit extendido: rect ventana) + estático | `node scripts/validate.mjs` → drag:unit + player:drag | ✅ (extender) |
| V4-UIUX | pulido transversal sin romper capas | estático | checks uiux/full existentes + nuevos | ❌ Wave 0 |
| V4-SIZE | player compacto: medidas down, targets ≥44px, iframe nunca recreado | estático (player.css medidas + 0 recreación) | checks v4-size:* | ❌ Wave 0 |
| V4-TRACK | boot=track[0], shuffle=id conocido, SIEMPRE track actual | unit (núcleo puro: track inicial/elegido → uri) + estático (playerCard llama resolveMeta) | checks v4-track:* + trackmeta:unit vigente | ❌ Wave 0 |
| V4-NAV | 0 prev/next; flechas laterales fijas; continuar→ por vista; SFX post-gate + toggle | estático (0 ids viejos, nuevos ids presentes, sfx.js puro sin window top-level) + unit sfxCore | checks v4-nav:* | ❌ Wave 0 |
| V4-HIDE | .player-layer hidden pre-gate; visible post-gate; sin display:none | estático (clase + transition compositada) | checks v4-hide:* | ❌ Wave 0 |
| V4-STICK | stickers fuera del área de texto | estático (posiciones nuevas, canvas intocable) | checks v4-stick:* | ❌ Wave 0 |
| Reglas de oro | mus05 · transform-only · toBlob · sin confirm() · est02 · suite verde | estático (sweep vigente + git grep) | `node scripts/validate.mjs` completo ×2 | ✅ vigente |

### Sampling Rate
- **Per task commit:** `node scripts/validate.mjs`
- **Per wave merge:** `npm run validate` (build fresco)
- **Phase gate:** DOBLE corrida (node directo + build fresco) 0 fallas ×2 antes de verifier, patrón del proyecto

### Wave 0 Gaps
- [ ] Checks Nyquist v4 (V4-FULL/DRAG/UIUX/SIZE/TRACK/NAV/HIDE/STICK) nacen PENDING needsFiles-gated en 03-01-PLAN.md (patrón v2/v3)
- [ ] `src/player/sfxCore.js` (puro: envolvente/notas/toggle coerce) + su unit — Wave 0 o plan de SFX
- [ ] Extensión de drag:unit con el contrato "rect = .player-panel" (la función clampPos ya testeada no cambia)

*(Los units vigentes —slidercore/trackmeta/seek/sync/drag/boardscore/mus03— ya cubren la math existente; no hay framework que instalar.)*

## Sources

### Primary (HIGH confidence)
- **Bridge REAL IFrame API** — https://embed-cdn.spotifycdn.com/_next/static/iframe_api.e464acc495fccc01143e.js descargado HOY (256985 bytes, hash idéntico al research v3 del 22-12): enum de eventos, re-emit de payloads, 0 track metadata, 0 track_changed. Verificación de campo a campo en Common Pitfalls 2.
- **oEmbed de track** — GET vivo HOY: track[0] 7iXP6euYfDfeiD36vQlfnn → title "Brutal Love" + thumbnail_url (300×300). CORS/sin auth ya probado en producción v2.
- **Código src/ LEÍDO COMPLETO HOY:** drag.js, playerCard.js, trackMeta.js, playerLayer.js, gate.js, collapse.js, seekCore.js, slider.js, sliderCore.js, main.js, index.html, player.css, xp.css, shell.css, slides.css, stickers.css (+grep responsive.css, validate.mjs ids).
- Loader oficial https://open.spotify.com/embed/iframe-api/v1 (fetch HOY: confirma el scriptUrl del bridge).

### Secondary (MEDIUM confidence)
- Payload exacto de playback_update (isPaused/isBuffering) — probado en producción v2/v3, pero los literales viven en el iframe interno, no en el bridge (no re-descargable aquí).

### Tertiary (LOW confidence)
- Ninguna pendiente de bloqueo.

## Metadata

**Confidence breakdown:**
- Superficie bridge + oEmbed: HIGH — doble fuente primaria HOY (bridge grepeado + oEmbed vivo)
- Root cause del drag: HIGH — línea exacta identificada (player.css:2 + drag.js:42) y reproducible en la aritmética de clampPos
- Pitfalls UI/UX: HIGH — cada anchor citado con archivo:línea leído hoy
- Suite: HIGH — 61 ids extraídos del runner real

**Research date:** 2026-12-23
**Valid until:** 2027-01-22 (30 días — superficie de API estable; re-verificar el bridge si la fase se retoma tarde)
