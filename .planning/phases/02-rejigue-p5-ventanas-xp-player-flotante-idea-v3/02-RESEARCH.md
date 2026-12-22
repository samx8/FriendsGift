# Phase 2: Rejigue P5 + ventanas XP + player flotante (idea v3) - Research

**Researched:** 2026-12-22
**Domain:** UI/UX Persona 5 + ventanas Windows XP (XP.css/98.css) + drag persistente del player + IFrame API (seek/shuffle) + slider banda sonora
**Confidence:** HIGH (verificado en vivo contra fuentes reales: docs oficiales Spotify fetch hoy, código fuente REAL del bridge `iframe_api.e464acc495fccc01143e.js` descargado y grepeado, npm registry, y las 2 referencias locales leídas completas)

<user_constraints>
## User Constraints (from .planning/idea-v3.md — fuente de requisitos de la fase, sin CONTEXT.md)

### Requerimientos del usuario (5, verbatim de idea-v3.md)
1. **INSPIRACION P5**: inspirarse en la UI/UX del repo p5-portfolio para el look general (llevar el lenguaje P5 más lejos — diagonales, estrellas, cortes agresivos, texto jagged, cursors).
2. **VENTANAS XP PARA LOS SLIDERS**: cada slider (o su contenido) presentado como ventana de Windows XP (title bar, botones, borde 3D, look retro) — ver calzonie/98.css/XP.css como referencia de estilo.
3. **PLAYER FLOTANTE EN VENTANA XP**: el reproductor personalizado debe vivir en una de estas ventanas XP y ser ARRASTRABLE por toda la pantalla (drag con pointer events; guardar posición en localStorage).
4. **PLAYER - MEJORAS**: (a) enfocarse solo en la canción actual (track prominente: nombre, artista, carátula); (b) botones adelantar/atrasar (seek ±) — verificar contra la fuente real si existe seek()/seekBackwards/seekForward; si no hay seek nativo, documentar honestamente; (c) botón aleatorio (shuffle) — la API no expone shuffle ni lista de tracks; verificar alternativas reales (no existen OAuth-free) o proponer alternativa honesta.
5. **SLIDER BANDA SONORA**: debajo del embed, mostrar la playlist activa (nombre + carátula via oEmbed) Y las playlists GUARDADAS (punk:v1:playlists saved[]) como items clickeables. CONSTRAINT: listado track-por-track NO es posible sin Web API+OAuth — el "listado" realista es: playlist activa + guardadas como cards/botones.

### Reglas de oro INTOCABLES (estado base v2, verbatim)
- mus05: 0 innerHTML/appendChild/removeChild/import(/destroy en src/ — el JS SOLO setea atributos/textContent sobre slots estáticos del index.html
- player en capa raíz que NUNCA se desmonta ni reparenta (el drag mueve el HOST con transform CSS y persiste {x,y} en localStorage, jamás recrea el embed)
- toBlob only (canvas export), sin confirm() nativo (overlay punk #clear-overlay es el patrón)
- Suite Nyquist JAMÁS roja en ninguna frontera de tarea (nuevos checks nacen PENDING needsFiles-gated en Wave 0, patrón del proyecto)
- XP.css/98.css como dependencia: evaluar integración (CSS importado/scoped para no colisionar con tokens punk — posiblemente solo sus clases .window/.title-bar dentro del player y sliders)

### Estado base (fase v2 completa, 48 checks verdes)
- Suite 48·0·0; cascada CSS: tokens → textures → player → shell → slides → boards → stickers → responsive → uiux (última) → swRegister.js
- Player: `.player-layer` hermana de `#view-container` (R2), `createController` único call site (playerLayer.js), colapso = clase `.is-collapsed` (collapse.js), embed oculto en otras vistas = clase ortogonal `.embed-hidden` (slider.js show())
- Persistencia: facade única src/storage.js (`punk:v1:<key>`, try/catch, fallback); patrón coerce de tipos (collapse.js esTrue)
- trackMeta.js: oEmbed con cache por URI + fallback CARATULA_PUNK data-URI (patrón reutilizable para carátulas de playlists)
- Patrón de slots dinámicos sin DOM generado: 8 `.note-card` `<li>` estáticos hidden en index.html (boards.js solo setea contenido) — PRECEDENTE exacto para las playlists guardadas
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| V3-P5 | Inspiración UI/UX P5: diagonales, estrellas, cortes agresivos, texto jagged, cursors | Patrones extraídos del CSS fuente de p5-portfolio (sección Architecture Patterns, Pattern 6) |
| V3-XP | Sliders como ventanas Windows XP (title bar, botones, borde 3D) | Anatomía .window extraída de 98.css fuente + XP.css 0.2.6 verificado en npm; pitfall de fuentes externas documentado |
| V3-DRAG | Player flotante en ventana XP ARRASTRABLE con posición persistida | Pointer Events + setPointerCapture + transform en HOST; patrón storage facade + coerce; cero reparenting |
| V3-PLAYER | Track actual prominente + seek ± + shuffle + barra de progreso real | seek(seconds) VERIFICADO en bridge real; seekBackwards/seekForward NO existen; playback_update expone position/duration (docs+bridge) → barra de progreso factible |
| V3-SYNC | Shuffle vía sync en build: script Node prebuild que fetcha la página de embed pública de la playlist ACTIVA y extrae track IDs a JSON estático; botón shuffle → loadUri('spotify:track:'+id) | VERIFICADO EN VIVO 2026-12-22: embed público de 3ireYkOVjK08uKwmUKOo8p expone 100 IDs únicos con regex spotify:track:([A-Za-z0-9]{22}) (HTTP 200, fetch real) |
| V3-BANDA | Playlist activa + guardadas como cards clickeables bajo el embed | oEmbed via trackMeta existente; slots estáticos (patrón note-card); setPlaylist(id) existente |
</phase_requirements>

## Summary

Fase de evolution puramente frontend sobre base v2 estable. Tres pilares técnicos verificados HOY contra fuentes reales (no contra memoria de entrenamiento): (1) la IFrame API de Spotify **SÍ tiene `seek(seconds)`** — hallazgo que CORRIGE la premisa del research v2 (que no la había verificado) y del comentario vigente en playerCard.js; `seekBackwards`/`seekForward` NO existen en ninguna fuente. (2) XP.css es real (0.2.6 en npm) pero **referencia archivos de fuente externos** (ms_sans_serif.woff, PerfectDOSVGA437Win.woff2) que romperían la entrega singlefile/file:// del regalo — la integración honesta es un subset vendorizado/scoped escrito a mano con los valores extraídos de 98.css/XP.css, sin nueva dependencia ni assets externos. (3) El drag del player es factible sin tocar ninguna regla de oro: pointer events sobre el HOST `.player-layer` con `transform: translate`, posición persistida via la facade storage existente.

**Primary recommendation:** Wave 0 declara el contrato Nyquist v3 (checks PENDING needsFiles-gated) ANTES de escribir artefactos (patrón del proyecto, 5ª vez). Implementación en 5 planes: Wave 0 contrato + sync prebuild (shuffle-sync con cache), ventanas XP scoped + capa P5 CSS-first (HTML estático en index.html), drag del player (módulo nuevo drag.js, patrón collapse.js), mejoras del player (seek ± + shuffle loadEntity + foco track + barra de progreso), banda sonora (slots estáticos) + verificación doble.

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| (sin dependencias nuevas) | — | Todo lo de la fase se logra con platform APIs | El proyecto ya rechazó deps innecesarias (iconos PWA generados por script zero-dep); XP window chrome es ~120 líneas de CSS puro |
| Pointer Events | platform | Drag unificado mouse/touch del player | Ya usado en swipe (NAV-04) y canvas (GRAF); unifican mouse/touch/lápiz con pressure gratis |
| CSS transform | platform | Drag (translate) + estética P5 (skew/rotate/clip-path) | Compositado por GPU; regla del proyecto: animar SOLO transform/opacity |
| Spotify IFrame API (ya integrada) | bridge e464acc (fetch 2026-12-22) | seek + playback_update + loadEntity | Único call site de createController preservado (mus05/R3) |
| 98.css / XP.css como REFERENCIA de valores (no como paquete) | 98.css 0.1.21 / xp.css 0.2.6 (npm view verificado) | Valores exactos del chrome de ventana (bevels, gradientes, glifos) | Se vendoriza el subset como src/styles/xp.css con fuente del proyecto — ver Pitfall 1 |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| oEmbed Spotify (endpoint público) | — | Nombre + carátula de playlists (activa y guardadas) | Módulo trackMeta.js ya lo implementa para tracks; extender/cachear para URIs de playlist |
| scripts/sync-tracks.mjs (propio, prebuild) | — | Sync de track IDs de la playlist activa a src/data/playlist-tracks.json | Decisión del usuario: shuffle real de tracks sin OAuth; verificado en vivo (100 IDs, HTTP 200) |
| npm xp.css | 0.2.6 | SOLO lectura de valores de estilo durante esta fase | NO instalar: sus @font-face apuntan a archivos .woff externos (Pitfall 1) |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Subset vendorizado de ventanas XP (RECOMENDADO) | `npm install xp.css` + import | xp.css 0.2.6 trae fuentes externas (rompe singlefile/file:// y dispara churn en el allowlist de build:dist); sus reglas globales (body Arial 12px, scrollbar 16px, h1 5rem) colisionan con la cascada punk — habría que combatir especificidad en TODA la app |
| window XP via npm 98.css | igual que arriba | mismos problemas + estética 98 gris en vez de XP azul (idea-v3 pide XP) |
| cursor:none + <img> tracking (p5-portfolio) | cursor CSS con data-URI SVG | El tracking JS por frame es repintado + mousemove handlers en todo el sitio; CSS `cursor: url(data:...)` es nativo, cero JS, mus05-safe |
| Efecto ransom con spans .ch generados por JS | spans .ch PRE-ESCRITOS en el HTML estático | mus05 prohíbe generar DOM en src; escribir los spans en index.html (estático) es legal y da el mismo efecto visual |
| Shuffle de tracks (no-factible) | Aleatorio de playlists guardadas (loadEntity random) | Sin lista de tracks ni OAuth no hay shuffle de temas; el random de playlists usa SOLO datos locales reales (saved[]) |

**Installation:**
```bash
# NINGUNA. Zero nuevas dependencias (decisión de diseño: ver Pitfall 1).
# Las versiones de referencia verificadas para documentación:
#   npm view xp.css version  → 0.2.6
#   npm view 98.css version  → 0.1.21
```

## Architecture Patterns

### Recommended Project Structure
```
src/
├── styles/
│   ├── xp.css          # NUEVO: chrome ventana XP vendorizado (.punk-window/.punk-title-bar/...) — scoped, sin fuentes externas
│   └── p5.css          # NUEVO: capa P5 (diagonales, estrellas, cortes, jagged, cursors data-URI) — antes de uiux.css
├── player/
│   ├── drag.js         # NUEVO: drag del player (patrón collapse.js: top-level puro, importable desde Node)
│   ├── playerCard.js   # MODIFICA: seek ±/aleatorio/foco track (slots estáticos)
│   └── trackMeta.js    # MODIFICA (o sin tocar): cache de oEmbed para URIs de playlist
├── playlists/
│   └── service.js      # YA TIENE: saved[] con {id, addedAt} — solo leer + setPlaylist(id)
└── views/
    └── slider.js       # SIN CAMBIOS estructurales: las ventanas XP son HTML estático dentro de cada .view
index.html              # MODIFICA: chrome XP estático en las 6 views + slots nuevos del card + spans .ch pre-escritos
scripts/validate.mjs    # Wave 0: checks v3 nuevos nacen PENDING needsFiles-gated
```

### Pattern 1: Drag del player sin tocar ninguna regla de oro (VERIFIED contra código fuente propio)
**What:** El HOST `.player-layer` (capa raíz persistente, hermana de #view-container) se mueve con `transform: translate3d(x, y, 0)`. El iframe NUNCA se toca: ni reparent, ni recreate, ni destroy. La posición persiste en `punk:v1:playerPos` = `{ x: number, y: number }`.
**When to use:** Requerimiento V3-DRAG. El handle de drag es el title-bar de la ventana XP del player (o una franja superior dedicada).
**Why HOST y no el panel:** `.player-layer` ya concentra las clases de estado (`.is-collapsed`, `.embed-hidden`) aplicadas desde FUERA (slider.js show()); añadir la posición como estilo inline del HOST mantiene un único punto de movimiento y las transiciones CSS de collapse siguen funcionando (translate se compone: usar custom properties `--punk-x/--punk-y` en el transform si el CSS base ya translatea).
**Example:**
```js
// src/player/drag.js — patrón collapse.js: sin window/document en top-level
import { load, save } from '../storage.js';
const KEY = 'playerPos'; // → punk:v1:playerPos = { x, y }

// Pitfall 16: coerce + clamp — no confiar en lo que sale del storage
export function coercePos(v, max) {
  const x = Number(v && v.x), y = Number(v && v.y);
  const fx = Number.isFinite(x) ? x : 0, fy = Number.isFinite(y) ? y : 0;
  return { x: Math.min(Math.max(fx, 0), max.x), y: Math.min(Math.max(fy, 0), max.y) };
}
// drag loop (initPlayerDrag, llamado desde main.js DESPUÉS de initCollapse):
//   handle.addEventListener('pointerdown', ...) → setPointerCapture(e.pointerId)
//   pointermove → dx = e.clientX - startX → layer.style.setProperty('--punk-x', px)
//   pointerup → save(KEY, coercePos(...)) + releasePointerCapture
//   pointercancel → abortar sin guardar
//   resize → re-clamp (la ventana pudo encoger)
```
```css
/* player.css (o xp.css): el transform vive en UNA declaración compuesta */
.player-layer { transform: translate3d(var(--punk-x, 0px), var(--punk-y, 0px), 0); }
/* El drag handle: touch-action:none SOLO en el handle (el canvas del tablero queda intocable) */
.player-drag-handle { touch-action: none; user-select: none; cursor: grab; }
```
**Anti-reglas:** JAMÁS `position` dinámica (left/top animables = layout thrash), JAMÁS mover el nodo en el DOM, JAMÁS display:none (colapso ya resuelto con clases).

### Pattern 2: Ventana XP vendorizada y scoped (VERIFIED contra 98.css fuente)
**What:** Chrome de ventana XP como clases propias prefijadas (`.punk-window`…) con los valores EXACTOS extraídos de las fuentes, para no colisionar con los tokens punk ni con el resto de la cascada.
**When to use:** V3-XP (sliders) y V3-DRAG (la ventana del player).
**Example (valores tomados de .planning/references/calzonie/98.css, verbatim):**
```css
/* bevel 3D del .window de 98.css */
.punk-window { background: silver; padding: 3px;
  box-shadow: inset -1px -1px #0a0a0a, inset 1px 1px #dfdfdf, inset -2px -2px grey, inset 2px 2px #fff; }
/* title bar (98: navy→#1084d0; variante XP.css: gradiente azul luna — decidir en plan) */
.punk-title-bar { display: flex; align-items: center; justify-content: space-between;
  padding: 3px 2px 3px 3px; background: linear-gradient(90deg, #0855dd, #3f8cf3); }
.punk-title-bar-text { color: #fff; font-weight: 700; letter-spacing: 0; }
/* botones de control: min 14x16px con glifos data-URI SVG (patrón 98.css: Minimize/Maximize/Close) */
```
```html
<!-- index.html (ESTÁTICO — mus05-safe: el JS jamás genera este chrome) -->
<div class="punk-window">
  <div class="punk-title-bar">
    <span class="punk-title-bar-text">SIDE A — CÓMO EMPEZÓ</span>
    <span class="punk-title-bar-controls" aria-hidden="true">…</span>
  </div>
  <div class="punk-window-body"><!-- contenido existente del .view --></div>
</div>
```
**Anatomía verificada (98.css fuente):** `.window` (silver + 4 inset shadows + padding 3px) > `.title-bar` (flex space-between, gradiente, padding 3px 2px 3px 3px; `.inactive` gris) > `.title-bar-text` (blanco, bold) + `.title-bar-controls` (botones con data-URI SVG) ; `.window-body` (margin 8px). XP.css añade variantes luna (azul) y fuentes pixeladas externas (rechazadas).

### Pattern 3: Seek honesto con la superficie REAL de la IFrame API (VERIFIED hoy contra el bridge)
**What:** Superficie verificada del EmbedController (fuente: bridge real `iframe_api.e464acc495fccc01143e.js` descargado de embed-cdn.spotifycdn.com hoy + docs oficiales fetch hoy):
- **EXISTEN**: `play()`, `pause()`, `resume()`, `togglePlay()`, `restart()` (= playFromStart), **`seek(timestampInSeconds)`** — en el bridge: `this.seek = (timestampInSeconds) => { this.sendMessageToEmbed({ command: IframeCommands.SEEK /* "seek" */ }); }` — `loadEntity(uri, preferVideo, startAt)`, `loadUri(uri, ...)`, `destroy()` (PROHIBIDO por reglas de oro), `addListener/removeListener/on/off/once`, `currentUri()`.
- **NO EXISTEN** (0 ocurrencias en el bridge completo de 256985 bytes): `seekBackwards`, `seekForward`, `next`, `previous`, `nextTrack`, `previousTrack`, `setVolume`, `shuffle`, evento `track_changed`, y CUALQUIER acceso a la lista de tracks de la playlist.
- Eventos (whitelist cerrada del bridge, confirmada): `ready`, `playback_started` ({playingURI}), `playback_update` ({playingURI, isPaused, isBuffering, duration, position} — position/duration en MILISEGUNDOS), `error`.
**When to use:** V3-PLAYER (b): botones atrasar/adelantar = `controller.seek(clamp(posMs/1000 ± delta, 0, durMs/1000))` con posMs/durMs del último `playback_update`. El delta es discreción del plan (10s es el estándar de la industria).
**Ejemplo de math (testear en unit Node, patrón slidercore:unit):**
```js
// seekDelta({ positionMs, durationMs, deltaSec, min: 0 }) → segundos clampados
export function seekSeconds({ positionMs, durationMs, delta }) {
  const pos = Number.isFinite(positionMs) ? positionMs / 1000 : 0;
  const dur = Number.isFinite(durationMs) ? durationMs / 1000 : Infinity;
  return Math.min(Math.max(pos + delta, 0), Math.max(dur, 0));
}
```
**Honestidad UI:** si `seek` fallara silenciosamente en algún contexto (los docs oficiales describen seek con la palabra "podcast episode"; el comando del bridge es genérico — confianza MEDIA-ALTA de que funciona igual en tracks de música, validar en UAT), el botón atrasar cae a `restart()` como fallback DECLARADO en la UI (title/aria-label honestos). Nada de fingir comportamiento.

### Pattern 4: Shuffle vía sync en build (DECISIÓN DEL USUARIO 2026-12-22 — verificada en vivo)
**What:** El botón aleatorio (shuffle) se implementa como **sync automático en build**: un script Node en `scripts/` (ej. `scripts/sync-tracks.mjs`) corre como `prebuild` (npm run build lo invoca ANTES de vite build), hace fetch de la página del embed público de la playlist ACTIVA definida en config.js (`https://open.spotify.com/embed/playlist/{id}`), extrae los track IDs con la regex `spotify:track:([A-Za-z0-9]{22})`, deduplica, y escribe un JSON estático (`src/data/playlist-tracks.json`) que se bundea con el sitio. El botón shuffle del player llama `loadUri('spotify:track:' + randomId)` sobre la lista.
**Verificación en vivo (2026-12-22):** fetch real de `https://open.spotify.com/embed/playlist/3ireYkOVjK08uKwmUKOo8p` → HTTP 200, **100 IDs únicos** extraídos con la regex exacta. Los IDs son metadatos públicos del embed — sin OAuth, sin DRM (no se baja audio, solo IDs).
**Fallback:** si el fetch falla al construir (offline/rate limit/cambio de la página), usar el JSON PREVIO (cache del último sync exitoso — el script solo sobrescribe cuando obtuvo ≥1 ID válido).
**Semántica honesta de loadUri(track):** cargar un track REEMPLAZA el contexto playlist del embed por un track único — la playlist no "sigue" después (sin lista de reproducción en el contexto). UI honesta: label "aleatorio" y comportamiento documentado; opcional (discreción del planner): re-shuffle automático al terminar el track detectado via playback_update (isPaused=true con position≈duration tras haber sido el track shuffled) — mantener simple, jamás recrear el embed (requestLoad/loadUri existente, cero destroy).
**Cuando el JSON está vacío (playlist no embebible o primer build offline):** botón shuffle deshabilitado con title/aria honesto (sin fingir) + el aleatorio de playlists guardadas (datos locales saved[]) queda como COMPORTAMIENTO SECUNDARIO aceptable si el planner lo considera; lo primario es el shuffle de tracks.
**Constraint mus05:** el script vive en `scripts/` (mus05 grepea SOLO src/) y el JSON generado en `src/data/` es SOLO un array de IDs de 22 chars — sin strings prohibidos (innerHTML/appendChild/removeChild/import(/destroy) por construcción.
**Ejemplo (helpers testeables en unit Node — patrón slidercore:unit):**
```js
// scripts/sync-tracks.mjs — helpers puras exportadas para unit (o módulo aparte src/data/syncCore.js si el planner prefiere unit sin correr el fetch)
export function extraerTrackIds(html, regex = /spotify:track:([A-Za-z0-9]{22})/g) {
  return [...new Set([...html.matchAll(regex)].map((m) => m[1]))];
}
// botón shuffle en playerCard.js:
//   const ids = TRACKS_IDS; // import estático del JSON (Vite lo bundea)
//   if (!ids.length) return; // sin lista → no-op honesto (UI lo refleja)
//   controller.loadUri('spotify:track:' + ids[Math.floor(Math.random() * ids.length)]);
```
```json
// src/data/playlist-tracks.json — generado por prebuild (solo IDs, commit del último sync exitoso como cache)
["00LCKnFhJVn9r802vhRUBA", "00puTyrdNUrp5qf56syGqh", "…"]
```
**Nota loadUri vs loadEntity:** loadUri(uri) acepta SOLO URIs y es legacy en docs, pero es el método que el propio proyecto ya usa vía setPlaylist→requestLoad→loadEntity… OJO: el flujo actual usa **loadEntity**. Para tracks, `loadEntity('spotify:track:ID')` es igualmente válido (acepta URI o URL) — usar loadEntity por consistencia con el call site existente (loadUri queda como alternativa documentada). Decisión final en plan; AMBOS están en la superficie verificada del bridge.

### Pattern 5: Banda sonora con slots estáticos (precedente note-card, mus05-safe)
**What:** Debajo del embed en la vista 5: (1) card de la playlist ACTIVA (nombre + carátula via oEmbed — reutilizar `resolveMeta` de trackMeta.js que ya normaliza URI→URL y tiene fallback CARATULA_PUNK); (2) las playlists GUARDADAS como cards/botones clickeables que llaman `setPlaylist(id)` (ya existe en service.js con dedupe + requestLoad). Los items son SLOTS ESTÁTICOS pre-escritos en index.html (mismo patrón que los 8 `.note-card` hidden): el JS solo togglea hidden y setea textContent/src/aria.
**Cap honesto:** N slots fijos (sugerido 8, igual que note-list) — si saved[] excede, mostrar los primeros N + contador "+X más" en un slot de texto. Documentado en UI.
**oEmbed de playlists:** trackMeta ya lo resuelve para tracks; para URIs de playlist el endpoint oEmbed público devuelve title + thumbnail_url en la práctica (confianza MEDIA, se usa con fallback CARATULA_PUNK existente — degradación elegante garantizada).

### Pattern 6: Lenguaje P5 extraído del CSS fuente (p5-portfolio/style.css leído completo)
**What:** Vocabulario visual verificado en el código fuente de la referencia:
- **Diagonales**: fondo de franjas `repeating-linear-gradient(115deg, …)` con drift animado (background-position — OJO: en nuestro proyecto la regla es animar solo transform/opacity → el drift se hace moviendo un pseudo-elemento oversize con transform, o se queda ESTÁTICO), halftone `radial-gradient(circle, …)` tileado.
- **Cortes agresivos**: `#slash` = `clip-path: polygon(…)` full-screen con `transition: clip-path .8s` entre estados; cards con esquinas rasgadas `clip-path: polygon(0 6%, 3% 0, 100% 0, 100% 88%, 97% 100%, 0 100%)`; thumbs con corte diagonal `linear-gradient(115deg, transparent 78%, var(--red) 78.5%)`.
- **Texto jagged/ransom**: spans por-letra `.ch` (PRE-ESCRITOS en HTML estático — mus05) con variantes `.box` (negro sobre blanco), `.boxw`, `.red`; animación `jitter` por-letra con delays `nth-child(odd)/3n` (transform-only, compatible con reduced-motion opt-out).
- **Hard shadows punk**: `box-shadow: 6px 6px 0 rgba(0,0,0,.3)` / `11px 11px 0` (offset duro, sin blur) — ya es parte del ADN del proyecto (stickers).
- **Focus P5**: `outline: 3px dashed var(--white); outline-offset: 4px` — CASI idéntico al focus punk existente de uiux.css (merge, no duplicar: uiux.css es la ÚLTIMA capa).
- **Transición wipe**: 3 panes fixed (`translateX(-130%) skewX(-20deg)` → cruzan → `translateX(130%)`) con delays escalonados + flash blanco — transform/opacity puros, compatible con las reglas del proyecto. Trigger: el `show()` del slider ya tiene el punto exacto para dispararla (clase sobre body o sobre un overlay estático en index.html).
- **Cursors**: p5 usa PNG custom + cursor:none + tracking JS → RECHAZADO (mus05/performance). Alternativa: `cursor: url("data:image/svg+xml,…") 4 2, auto` en CSS puro sobre elementos interactivos.
- **Menú agresivo**: items con `::before` negro skewX(-16deg) que crece en hover/selección + `translateX(14px)` del item + cursor-mark pulsante — aplicable a los dots/botones de navegación existentes.

### Anti-Patterns to Avoid
- **Instalar xp.css/98.css como dependencia:** sus reglas globales (body font Arial 12px, scrollbars 16px, h1 5rem, `-webkit-font-smoothing:none` en un montón de selectores) pisarían la cascada punk; y las fuentes externas rompen singlefile/file:// (Pitfall 1). Vendorizar subset scoped.
- **Generar el chrome de ventana o spans .ch desde JS:** mus05 = 0 innerHTML/appendChild/removeChild/import(. Todo el markup nuevo es HTML estático en index.html.
- **Mover el iframe o su padre en el DOM durante el drag:** reparentar un iframe lo RECARGA (Pitfall 1 clásico del proyecto) — el audio moriría. Solo transform sobre el HOST.
- **Animar left/top/width/background del player o de las ventanas:** regla del proyecto (solo transform/opacity) + Pitfall 11 de performance.
- **Fingir shuffle de tracks o listado track-por-track:** la API no lo da (verificado). UI honesta: aleatorio de playlists guardadas; cards de playlists (no de tracks).
- **Robar gestos táctiles:** `touch-action: none` SOLO en el handle de drag del player (jamás en contenedores de views: el canvas del tablero es el único touch-action none existente y queda intocable).
- **persistir posición sin clamp:** una posición guardada fuera del viewport (resize, otro dispositivo) deja al player inalcanzable → clamp al boot + en cada drag + en resize.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Bevels 3D XP y glifos de title-bar | Re-inventar el sistema de inset shadows | Valores verbatim extraídos de 98.css/XP.css (ya en este research) | Decadas de refinamiento; los data-URI SVG de Minimize/Maximize/Close ya existen en la referencia |
| Coerce/clamp de storage | Parser ad-hoc por call site | Facade storage.js + patrón esTrue/coercePos de collapse.js | Única puerta de localStorage es regla del proyecto |
| Metadata de playlists | Nuevo fetcher | trackMeta.resolveMeta (cache por URI + fallback) | Ya probado en v2 con dedupe y fallback punk |
| Estado de playlists guardadas | Nuevo storage key | punk:v1:playlists saved[] existente | setPlaylist ya mantiene saved[] con dedupe + addedAt |
| Random | RNG custom exótico | Math.random con helper testeado randomPick() | Un regalo no necesita crypto-random; lo testeable es la selección/clamp |
| Suite de verificación | Nuevo test runner | scripts/validate.mjs check(name, needsFiles, fn) | 48 checks verdes corriendo; nuevos checks siguen el contrato |

**Key insight:** el 90% de esta fase es CSS + HTML estático + 2 módulos JS chicos (drag.js y wiring del card). Toda la complejidad REAL está en no violar las reglas de oro: por eso Wave 0 primero, verificación en cada frontera.

## Common Pitfalls

### Pitfall 1: XP.css trae fuentes externas — rompe singlefile/file:// y el allowlist de build:dist
**What goes wrong:** `npm install xp.css` + import → Vite emite `ms_sans_serif.woff(.2)`, `ms_sans_serif_bold.woff(.2)` y `PerfectDOSVGA437Win.woff(.2)` como assets separados (ni data-URI: los url() de las FUENTES son archivos, verificado en dist/XP.css hoy; los data-URI son solo los SVG de íconos). El build deja de ser un único index.html; bajo file:// las fuentes no cargan o quedan rutas rotas; build:dist exige allowlist nuevo.
**Why it happens:** xp.css empaqueta las fuentes pixeladas como archivos aparte en dist/.
**How to avoid:** NO instalar xp.css. Vendorizar el subset de clases con los valores extraídos (Pattern 2) usando la fuente del proyecto (tokens punk) o stack system (Tahoma, "Pixelated MS Sans Serif", Arial como en 98.css sin archivos).
**Warning signs:** assets .woff en dist/, warning de Vite sobre archivos no inlineados, allowlist creciendo.

### Pitfall 2: Drag que pelea con el click (y con el collapse toggle)
**What goes wrong:** Un drag-handle que cubre los botones del player rompe play/pause; o el click simple en el title-bar dispara drag fantasma.
**How to avoid:** Handle DEDICADO (title-bar de la ventana XP del player, sin controles interactivos dentro); umbral de arrastre (si |dx|+|dy| < ~4px al soltar → fue click, no drag); los botones reales quedan en el window-body.
**Warning signs:** primer click tras cargar el player "tira" del player un pixel.

### Pitfall 3: Pointer capture y gestures del navegador
**What goes wrong:** Sin `setPointerCapture`, el drag se corta cuando el puntero sale del handle (típico en drag rápido); touch puede scrollear la página a la vez.
**How to avoid:** `handle.setPointerCapture(e.pointerId)` en pointerdown + release en pointerup/cancel; `touch-action: none` SOLO en el handle; pointercancel aborta sin guardar.
**Warning signs:** drag "se pega" o se corta al mover rápido fuera del panel.

### Pitfall 4: Posición persistida fuera del viewport
**What goes wrong:** Guardar {x,y} sin clamp → en resize/orientación/otra pantalla el player queda fuera (inalcanzable, encima no se ve).
**How to avoid:** clamp SIEMPRE: `x ∈ [0, innerWidth - rect.width]`, `y ∈ [0, innerHeight - rect.height]`; aplicar en boot (antes de quitar el gate, patrón initCollapse sin FOUC), en pointerup y en `resize`.
**Warning signs:** player medio fuera de pantalla tras girar el teléfono.

### Pitfall 5: Ventanas XP que rompen la animación de glitch de las views (NAV-05)
**What goes wrong:** Las .view ya animan enter-left/enter-right con transform; meter el chrome XP con sus propias transforms/box-shadows puede duplicar triggers o pisar la animación (clase zombi — el proyecto ya vivió el Pitfall 3 de reflow).
**How to avoid:** El chrome XP es contenido estático DENTRO del .view (sin transform propio en estado base); la animación de entrada sigue siendo de la .view; `void v.offsetWidth` sigue reiniciando. Verificar suite nav05:transition tras el cambio (suite jamás roja).
**Warning signs:** glitch no reinicia al navegar rápido; suite nav en rojo.

### Pitfall 6: seek() puede no aplicar a tracks (confianza MEDIA-ALTA, validar en UAT)
**What goes wrong:** Los docs oficiales describen seek con "podcast episode" en la prosa; el comando del bridge es genérico y la comunidad lo usa con música, pero es la ÚNICA pieza no 100% verificable sin runtime con sesión real.
**How to avoid:** Implementar con math clampada testeada en unit; title/aria honestos; fallback declarado (atrasar→restart); paso de UAT específico (con la playlist real del receptor) para confirmar que seek mueve el cursor en tracks.
**Warning signs:** botones no hacen nada visible en el dispositivo.

### Pitfall 7: oEmbed de playlists no garantizado por docs
**What goes wrong:** El endpoint oEmbed público está pensado para tracks/episodios/artistas; para playlists funciona en la práctica (v2 lo confirmó para tracks; playlists devuelven title/thumbnail en pruebas de ecosistema) pero sin garantía documental.
**How to avoid:** Usar resolveMeta con fallback CARATULA_PUNK (degradación elegante); mostrar nombre con fallback al ID.
**Warning signs:** card con carátula punk default = fallback funcionando, no bug.

### Pitfall 8: Wipe/jitter sin opt-out de reduced-motion
**What goes wrong:** La estética P5 es agresiva; sin `@media (prefers-reduced-motion: reduce)` el receptor con motion reducido sufre (Pitfall 19 del research v1, pendiente desde v1).
**How to avoid:** Opt-out en la MISMA capa CSS nueva (p5.css/xp.css): animaciones decorativas (jitter, wipe, drift) off bajo reduced-motion; transiciones funcionales (collapse/embed) ya existentes no se tocan.
**Warning signs:** grep reduce en la nueva capa = 0.

### Pitfall 9: La página de embed puede cambiar de estructura — el sync debe degradar, no romper el build
**What goes wrong:** Spotify cambia el HTML del embed (no hay contrato documental de esa página) → la regex encuentra 0 IDs → el script sobrescribe el JSON con [] → shuffle muerto para siempre (y nadie se enteró).
**How to avoid:** El script solo SOBRESCRIBE el JSON si extrajo ≥1 ID válido; con 0 IDs: conservar el cache previo, avisar por consola, y salir con exit 0 (el build continúa). El check de suite ancla una COTA (ej. ≥20 IDs en el JSON commiteado para la playlist default) para que un sync mudo no pase desapercibido.
**Warning signs:** JSON vacío o IDs < cota tras un build.

### Pitfall 10: El JSON generado no debe ensuciar el sweep mus05
**What goes wrong:** El sweep mus05 grepea TODO src/ por strings prohibidos (innerHTML/appendChild/removeChild/import(/destroy). Un JSON de IDs no contiene ninguno POR CONSTRUCCIÓN (solo strings de 22 chars alfanuméricos) — pero cualquier comentario o metadata extra en el JSON podría introducirlos por accidente.
**How to avoid:** El JSON es EXACTAMENTE `["id22", …]` — sin comentarios ni claves extra. El script vive en scripts/ (fuera del sweep). Verificar que el conteo mus05 sigue 0 tras el primer sync.
**Warning signs:** mus05 sweep FAIL tras agregar src/data/.

### Pitfall 11: shuffle con loadUri/loadEntity de track cambia el contexto de reproducción
**What goes wrong:** El embed pasa de "playlist en curso" a "track único": al terminar NO avanza a otro tema (no hay cola en ese contexto) y el embed grande muestra el track individual. Si el usuario espera "sigue en aleatorio", la expectativa no se cumple.
**How to avoid:** UI honesta: botón "aleatorio" con title/aria claro; documentar el comportamiento en LEEME/checkpoint; discreción del planner: re-shuffle automático al terminar via playback_update (isPaused=true con position≈duration sobre el track shuffled) — factible y barato, pero decidir explícitamente y mantenerlo simple (jamás recrear embed).
**Warning signs:** UAT "shuffle → el tema termina → se pausa" percibido como bug.

## Code Examples

Verified patterns from official sources:

### Seek con clamp (fuente: docs oficiales fetch 2026-12-22 + bridge e464acc)
```js
// playback_update: e.data = { playingURI, isPaused, isBuffering, duration /* ms */, position /* ms */ }
let ultimo = { positionMs: 0, durationMs: Infinity };
controller.addListener('playback_update', (e) => {
  const d = (e && e.data) || {};
  if (typeof d.position === 'number') ultimo.positionMs = d.position;
  if (typeof d.duration === 'number') ultimo.durationMs = d.duration;
});
// botón +10s: controller.seek(seekSeconds({ ...ultimo, delta: 10 }))
// botón -10s: controller.seek(seekSeconds({ ...ultimo, delta: -10 }))
```

### Barra de progreso real (VERIFIED: playback_update trae position/duration en ms)
```html
<!-- slot estático en la ventana XP del player (mus05-safe: JS solo setea style.transform) -->
<div class="punk-progress" role="progressbar" aria-label="Progreso del tema" aria-valuemin="0">
  <div class="punk-progress-fill"></div>
</div>
```
```js
// en playback_update (~1 Hz): actualizar fill + aria SIN tocar el iframe
const pct = ultimo.durationMs > 0 ? Math.min(ultimo.positionMs / ultimo.durationMs, 1) : 0;
fill.style.transform = `scaleX(${pct})`; // transform-only (regla del proyecto)
bar.setAttribute('aria-valuemax', 100);
bar.setAttribute('aria-valuenow', Math.round(pct * 100));
// CSS: .punk-progress-fill { transform-origin: 0 50%; transform: scaleX(0); }
```

### Prebuild sync (npm scripts — decisión del usuario)
```json
// package.json: "prebuild": "node scripts/sync-tracks.mjs" (npm corre prebuild ANTES de build)
// el script: fetch embed → regex → dedupe → write src/data/playlist-tracks.json (solo si ≥1 ID)
//   fetch falla → NO escribir basura: conservar el JSON previo (cache) y salir 0 (el build sigue)
```

### Ventana XP estática del player (composición de Patterns 1+2)
```html
<!-- CAPA RAÍZ PERSISTENTE (intocable su estructura de árbol) -->
<aside class="player-layer punk-window">
  <div class="punk-title-bar player-drag-handle">
    <span class="punk-title-bar-text">♪ LA BANDA SONORA</span>
  </div>
  <div class="punk-window-body player-panel">
    <!-- embed-slot + player-card existentes SIN CAMBIOS de árbol -->
  </div>
  <button class="player-toggle" aria-label="Abrir/cerrar música">♪</button>
</aside>
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Research v2 asumía "no seek en IFrame API" | `seek(seconds)` documentado oficialmente + presente en bridge | Cambio detectado hoy (fetch docs + bridge) | V3-PLAYER(b) es factible nativamente; comentar/corregir la superficie documentada en playerCard.js |
| loadUri(uri) legacy | loadEntity(uriOrUrl, preferVideo, startAt) | docs actuales | startAt permite cargar con offset (no lo necesita la fase, pero existe) |
| 98.css (Win98 gris) | xp.css 0.2.6 (luna azul) | — | idea-v3 pide XP; subset vendorizado con gradiente azul |

**Deprecated/outdated:**
- Comentario en playerCard.js ("métodos: togglePlay()/restart()") — queda desactualizado con seek: actualizar el comentario de superficie real (documentación viva del archivo).
- `loadUri` legacy: NO usarlo para nuevas integraciones (ya se usa loadEntity via requestLoad — correcto).

## Open Questions

1. **¿seek() mueve el cursor en TRACKS de música (no podcasts)?**
   - What we know: docs describen "podcast episode" en prosa; comando genérico en bridge; comunidad lo reporta funcionando.
   - What's unclear: comportamiento exacto con sesión free (previews 30s) y con la playlist real.
   - Recommendation: implementar + UAT paso específico; fallback restart declarado.
2. **¿Gradiente exacto del title bar XP?**
   - What we know: 98.css usa `linear-gradient(90deg, navy, #1084d0)` (Win98); XP.css luna usa azul (verificado que es gradiente, valores finales en su dist).
   - Recommendation: plan decide entre Win98 navy (valores en mano) o azul XP luna (~#245edb→#3f8cf3 familiar); es decisión estética, no técnica.
3. **¿SFX de la referencia (select.mp3)?**
   - What we know: p5-portfolio tiene sfx; idea-v3 menciona sfx en el lenguaje P5; el proyecto tiene gate de gesto (autoplay policy).
   - Recommendation: opcional/discretion — si se hace, asset pequeño en public/ disparado SOLO tras el gesto del gate, opt-out reduced-motion no aplica (audio, no motion). Mantener fuera del camino crítico.
4. **¿Re-shuffle automático al terminar el track shuffled?**
   - What we know: factible via playback_update (isPaused=true con position≈duration); el contexto track-único no avanza solo.
   - Recommendation: discreción del planner — default simple: NO auto-reshuffle en v1, UAT documenta el comportamiento; si se implementa, una sola condición y jamás recrear embed.
5. **¿loadEntity vs loadUri para el track shuffled?**
   - What we know: ambos en la superficie verificada del bridge; el call site existente (requestLoad) ya usa loadEntity (uri|url) — loadUri es legacy pero documentado para URIs.
   - Recommendation: usar **loadEntity** por consistencia con el call site existente; decisión final en plan.

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Suite Nyquist propia del proyecto: scripts/validate.mjs (Node 22, node:assert, zero deps) — 48 checks verdes |
| Config file | none — Wave 0 define los checks v3 |
| Quick run command | `node scripts/validate.mjs` |
| Full suite command | `npm run validate` (vite build && node scripts/validate.mjs — dist fresco) |

### Phase Requirements → Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| V3-P5 | p5.css con diagonales/cortes/jagged/cursors + spans .ch estáticos + reduced-motion opt-out | static (grep) | `node scripts/validate.mjs` → check p5:style | ❌ Wave 0 |
| V3-P5 | wipe transform-only disparado por show() | static + unit (si helper) | `node scripts/validate.mjs` → check p5:wipe | ❌ Wave 0 |
| V3-XP | xp.css scoped (clases .punk-*) sin fuentes externas (0 url(.woff)) + chrome estático en index.html | static (grep) | `node scripts/validate.mjs` → check xp:windows | ❌ Wave 0 |
| V3-DRAG | drag.js: coercePos/randomPick-style pure helpers unit | unit (Node) | `node scripts/validate.mjs` → check drag:unit | ❌ Wave 0 |
| V3-DRAG | HOST con transform var(--punk-x/y), sin reparenting (sweep mus05 sigue 0), persist punk:v1:playerPos, clamp, touch-action solo en handle | static (grep) | `node scripts/validate.mjs` → check player:drag | ❌ Wave 0 |
| V3-PLAYER | seekSeconds() unit (clamp 0..duration) | unit (Node) | `node scripts/validate.mjs` → check seek:unit | ❌ Wave 0 |
| V3-PLAYER | botones seek ±/aleatorio cableados a controller.seek/loadEntity; sweep 0 de seekBackwards/seekForward/nextTrack (superficie honesta) | static (grep) | `node scripts/validate.mjs` → check player:seek | ❌ Wave 0 |
| V3-PLAYER | foco track actual: card prominente con nombre/carátula (slots estáticos, oEmbed) | static (grep) | `node scripts/validate.mjs` → check player:track | ❌ Wave 0 |
| V3-PLAYER | barra de progreso real: slot .punk-progress + fill scaleX desde playback_update position/duration | static (grep) | `node scripts/validate.mjs` → check player:progress | ❌ Wave 0 |
| V3-SYNC | extraerTrackIds()/dedupe unit (regex + Set sobre HTML fixture) | unit (Node) | `node scripts/validate.mjs` → check sync:unit | ❌ Wave 0 |
| V3-SYNC | prebuild en package.json + JSON commiteado con cota mínima de IDs (ej. ≥20) + script en scripts/ (mus05 sweep intacto) | static + build | `node scripts/validate.mjs` → check sync:tracks | ❌ Wave 0 |
| V3-PLAYER | botón aleatorio → loadUri/loadEntity de 'spotify:track:'+id del JSON; JSON vacío → no-op honesto | static (grep) | `node scripts/validate.mjs` → check player:shuffle | ❌ Wave 0 |
| V3-BANDA | slots estáticos de playlists (activa + guardadas) bajo el embed; click → setPlaylist(id); sweep mus05 intacto | static (grep) | `node scripts/validate.mjs` → check banda:slots | ❌ Wave 0 |
| Todos | Suite completa + build dist fresco | build+static | `npm run validate` | ✅ existe |

### Sampling Rate
- **Per task commit:** `node scripts/validate.mjs`
- **Per wave merge:** `npm run validate` (build fresco)
- **Phase gate:** Full suite green ×2 (node directo + npm run validate con build fresco) antes de verifier — patrón del proyecto v2.

### Wave 0 Gaps
- [ ] `scripts/validate.mjs` — 10 checks v3 nuevos nacen PENDING needsFiles-gated sobre archivos de planes 02-02..02-05 (anti false-completion, patrón v2)
- [ ] Los cuerpos de los checks nuevos son CONTRATO verbatim para esos planes (los artefactos se implementan EXACTAMENTE para pasar al primer corrida)
- [ ] Sin framework install (validate.mjs ya corre en Node 22 con zero deps)

*(Resto: none — la infraestructura existente cubre el resto de la fase)*

## Sources

### Primary (HIGH confidence)
- **Docs oficiales IFrame API** — https://developer.spotify.com/documentation/embeds/references/iframe-api (fetch EN VIVO 2026-12-22): métodos completos incl. `seek(seconds)`, loadEntity(uriOrUrl, preferVideo, startAt); eventos con shapes de datos; nota de autoplay.
- **Bridge REAL de la IFrame API** — https://embed-cdn.spotifycdn.com/_next/static/iframe_api.e464acc495fccc01143e.js (256985 bytes, descargado y grepeado hoy): `this.seek = (timestampInSeconds) => …` con `IframeCommands.SEEK = "seek"`; enum completo de comandos; lista completa de métodos del controller (this.X =); 0 ocurrencias de seekBackwards/seekForward/shuffle/nextTrack/previousTrack/setVolume/track_changed.
- **npm registry** — `npm view xp.css version` → 0.2.6; `npm view 98.css version` → 0.1.21; dist de xp.css@0.2.6 (unpkg) con @font-face a archivos externos (leído hoy).
- **Embed público de playlist, EN VIVO** — https://open.spotify.com/embed/playlist/3ireYkOVjK08uKwmUKOo8p (fetch 2026-12-22): HTTP 200, **100 IDs únicos** extraídos con regex `spotify:track:([A-Za-z0-9]{22})` — base verificada del shuffle-sync (decisión del usuario).
- **Referencias locales leídas**: .planning/references/p5-portfolio/css/style.css (470+ líneas), index.html, js/; .planning/references/calzonie/home.html + 98.css (anatomía .window/.title-bar extraída de fuente) + fonts.css.
- **Código fuente propio** (estado base): playerLayer.js, playerCard.js, collapse.js, storage.js, service.js, slider.js, main.js, index.html, config.js, trackMeta.js (lectura completa) — patrones y contratos citados verbatim.

### Secondary (MEDIUM confidence)
- oEmbed público de Spotify para URIs de playlist (title + thumbnail): práctica de ecosistema + v2 lo usa para tracks; sin garantía documental → fallback obligatorio.
- seek() en tracks de música: prosa de docs dice "podcast episode"; comando genérico + uso comunitario → validar en UAT con la playlist real.

### Tertiary (LOW confidence)
- Política de previews 30s sin login (arrastre del research v1 — sigue pendiente de validación con la cuenta real del receptor; no afecta el diseño de esta fase).

## Metadata

**Confidence breakdown:**
- Superficie IFrame API (seek sí / seekBackwards+seekForward+shuffle no): HIGH — doble fuente primaria hoy (docs + bridge real grepeado)
- Ventanas XP vendorizadas: HIGH — valores extraídos de los CSS fuente; pitfall de fuentes verificado en dist real
- Drag sin tocar reglas de oro: HIGH — patrón collapse.js + facade storage ya probados en el propio código
- Lenguaje P5: HIGH — leído del CSS fuente de la referencia
- seek-en-tracks y oEmbed-playlists: MEDIUM — marcar para UAT

**Research date:** 2026-12-22
**Valid until:** 2027-01-21 (30 días — superficie de API estable; el bridge de Spotify puede cambiar sin aviso: re-verificar si la fase se retoma tarde)
