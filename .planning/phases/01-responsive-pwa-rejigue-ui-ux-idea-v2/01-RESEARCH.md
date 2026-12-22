# Phase 1: Responsive + PWA + rejigue UI/UX (idea v2) - Research

**Researched:** 2026-12-22
**Domain:** PWA tooling (vite-plugin-pwa + singlefile), Spotify IFrame API surface (reproductor custom), responsive CSS sobre cascada existente, evolución de la suite Nyquist
**Confidence:** HIGH (todo verificado contra fuentes vivas: SDK de Spotify bajado hoy, build real de prueba con los plugins, npm registry, MDN, docs oficiales vite-pwa)

## Summary

La fase evoluciona el regalo v1.0 SHIPPED sin reescribirlo. El hallazgo dominante es sobre la **superficie REAL de la Spotify IFrame API (2026)**: el usuario (y el PRD) asumen eventos `track_changed` con metadata y métodos `next/prev/volume` — **ninguno existe hoy**. Verifiqué el source vivo del bridge (`iframe_api.e464acc495fccc01143e.js` en embed-cdn.spotifycdn.com) y el bundle del player embebido: el enum `IframeAPIEvent` tiene EXACTAMENTE `ready`, `playback_started`, `playback_update`, `error` (+ 2 uiactions de fullscreen), y `IframeCommands` tiene EXACTAMENTE `play_from_start/play/pause/resume/toggle/seek/load_complete_ack/fullscreen_*`. El payload de `playback_started` es SOLO `{playingURI}` y el de `playback_update` SOLO `{isPaused, isBuffering, duration, position, playingURI}` — **cero metadata de track (título/carátula)**. La ruta de carátula/título verificada empíricamente es **oEmbed** (`https://open.spotify.com/oembed?url=...` — CORS `access-control-allow-origin: *`, devuelve `title` + `thumbnail_url`, probado hoy con playlist y track HTTP 200). El diseño del reproductor custom debe ser URI→oEmbed con fallback punk, y los botones next/prev/volume NO son cableables a la API (decisión de diseño para el planner, opciones documentadas abajo).

El segundo hallazgo dominante es sobre **vite-plugin-pwa 2.0.0 + singlefile**: hice un build REAL de prueba (copio el proyecto a un dir temporal, instalo el plugin, `vite build`). Resultado: **los plugins coexisten sin fricción** — el dist queda `index.html` (singlefile intacto, 41.5 kB) + `LEEME.md` + `manifest.webmanifest` (link relativo `./manifest.webmanifest` inyectado en el head) + **`sw.js` + `workbox-<hash>.js` como archivos sueltos**. Esto ROMPE el check `build:dist` actual (`walk('dist', ['.js','.css']).length === 0`) — **la suite se pondría roja en el primer build** salvo que el plan actualice ese check en la MISMA tarea que configura el plugin (allowlist de artefactos PWA). El registro inline del plugin NO tiene guard de protocolo (`if('serviceWorker' in navigator)` corre igual bajo file:// y lanza TypeError no capturado) — el patrón defensivo es registro manual vía `virtual:pwa-register` con guard de protocolo (MDN: `register()` exige scheme http/https; file:// → TypeError).

**Primary recommendation:** `npm install -D vite-plugin-pwa` (2.0.0, peer Vite ^8.0.0 ✅, Node local v24.16 ≥ 20.19 ✅) con `registerType: 'autoUpdate'`, manifest punk, `workbox.globPatterns` sobre html/webmanifest/png/md, `injectRegister` default + import manual de `virtual:pwa-register` en un módulo nuevo con guard de protocolo; carátula/título vía `playback_started.playingURI` → oEmbed con fallback data-URI punk; embed oculto con clase CSS ortogonal (transform/opacity/pointer-events/visibility, jamás display:none); responsive como última capa CSS; actualizar `build:dist` en la misma tarea del plugin; checks nuevos needsFiles-gated PENDING (aritmética 38+N).

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions (BLOQUEADAS — viene del usuario vía PRD)

#### Responsive (V2-RESP)
- La página debe adaptarse a móvil y tablet: layouts fluidos, media queries, tipografía escalable.
- El swipe táctil ya existe; lo que debe acomodarse en pantallas chicas: player colapsado, los tableros (grafiti/notas), la grilla de notas y los stickers.

#### Tooling (V2-TOOL)
- Se permite tooling donde aporte valor (ejemplo del usuario: vite-plugin-pwa para la PWA).
- El researcher/planner decide con criterio: herramienta donde paga; reescritura de framework NO (vanilla JS + Vite se mantiene).

#### PWA (V2-PWA)
- Versión instalable: manifest + service worker + cache offline + iconos punk.
- CONSTRAINT TÉCNICO bloqueado: los service workers NO funcionan bajo file:// (doble click); sí bajo localhost/https.
- El LEEME debe documentar los DOS modos de entrega: file:// para el regalo físico; PWA si se sirve/hostea.
- El embed de Spotify necesita red para el audio, pero el shell/activos deben cachearse.
- Tensión a resolver por el researcher: vite-plugin-singlefile inlinea TODO en dist/index.html; manifest/sw/icons son archivos separados. La decisión v1 (base './') y el build singlefile NO se descartan; la PWA debe coexistir con el modo file:// en la misma salida de build o con una variante documentada.

#### UI/UX detallada (V2-UIUX)
- Bordes, hovers, focus states, micro-detalles en TODOS los componentes: botones, dots, photo-cards, note-cards, forms, overlay, gate, player.
- Lenguaje punk consistente (tokens var(--punk-*) y var(--font-*) de tokens.css, única fuente de verdad).
- Micro-interacciones SOLO transform/opacity (guard de performance existente); respetar reduced-motion.

#### Embed solo en su slider (V2-EMBED)
- El recuadro grande de Spotify se ve EXCLUSIVAMENTE en el slider de la playlist.
- En el resto de las vistas se oculta con CSS only (misma técnica del contrato de colapso: clase + transform/opacity/pointer-events/visibility, JAMÁS display:none ni reparenting del elemento que contiene el iframe) y en su lugar queda el reproductor compacto.

#### Reproductor personalizado izquierdo (V2-PLAYER)
- Vertical, compacto, transparente, con la estética del sitio; es la evolución del colapso actual.
- Muestra foto del álbum (metadata del evento track_changed del IFrame API), botones típicos en forma vertical (play/pause, next, prev, volumen) y nombre del track si entra.
- Un click vuelve al slider de playlist.
- El researcher DEBE verificar la superficie exacta de la IFrame API (eventos play/pause/track_changed con metadata, métodos next/prev/volume del controller) antes de planificar. → **VERIFICADO: la premisa `track_changed` es falsa en la API actual; ver findings + Open Questions.**

#### Playlist default (V2-PLST)
- Ya conectada: `DEFAULT_PLAYLIST_URL` en src/config.js línea 6 = https://open.spotify.com/playlist/3ireYkOVjK08uKwmUKOo8p (commit 7f81daa), con comentario PEGÁ ACÁ intacto.
- No requiere acción más allá de preservarla intacta (el usuario agregará más canciones después).

### Reglas de oro (Estado base — BLOQUEADAS, la suite ya las audita)
- **mus05**: 0 ocurrencias de innerHTML / appendChild / removeChild / import( / destroy en src/.
- **Player persistente en capa raíz**: nunca se desmonta ni reparenta (un solo createController, jamás destroy/remount; colapso/ocultamiento SOLO con clase CSS, jamás display:none del host del iframe).
- **toBlob only**: exportaciones de canvas únicamente vía toBlob (0 drawImage sobre src/ según auditoría v1; mantener guard).
- **Sin confirm() nativo**: cero confirm() en el código (usar el overlay punk existente).
- **Suite nunca roja en ninguna frontera de tarea**: scripts/validate.mjs (38 checks) debe estar verde al final de CADA tarea/plan; checks nuevos entran PENDING (needsFiles-gated) y se marcan completos solo con la suite en verde (patrón anti false-completion de v1).

### Specifics (del PRD, vinculantes para el diseño)
- El reproductor compacto izquierdo reemplaza funcionalmente al colapso actual; el revealPlayer del slider sigue funcionando pero en vistas no-slider ahora se ve el reproductor compacto, no el recuadro grande.
- Si la API no expone artwork confiable, documentar el fallback (carátula placeholder punk) antes de planificar. → **Confirmado: no expone; oEmbed es la ruta primaria, fallback punk.**
- Iconos PWA "punk": generados como assets simples coherentes con la estética rojo/negro (no imágenes externas).
- El audio del embed necesita red SIEMPRE: el cache offline cubre shell/activos, no el streaming de Spotify (documentarlo honestamente en el LEEME).

### Deferred Ideas (OUT OF SCOPE)
- Agregar más canciones a la playlist default — lo hará el usuario después (no requiere acción).
- Subida a producción/dominio/hosting real — fuera de alcance (la PWA se documenta para quien hostee).
- Contenido nuevo de sliders/fotos — el usuario lo aporta (placeholders actuales intactos).
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| V2-RESP | Responsive móvil/tablet (media queries, tipografía escalable; player colapsado, tableros, grilla de notas y stickers se acomodan) | Anchors de cascada mapeados (shell.css `#view-container{margin-left:440px}`, player-panel 380px, embed 352px, stickers absolute en esquinas, note-list grid 1 col, canvas aspect-ratio 16/10); breakpoint approach con capa nueva `responsive.css` al final; touch targets ≥44px; iframe fluido con width:100%/aspect-ratio |
| V2-TOOL | Tooling donde aporte valor, sin reescribir framework | vite-plugin-pwa 2.0.0 verificado (peer vite ^8.0.0, node ≥20.19, publicado 2026-10-03); build real de prueba OK con singlefile; vanilla JS + Vite 8.4.5 se mantienen intactos |
| V2-PWA | PWA instalable coexistiendo con file://; LEEME documenta 2 modos | Receta verificada: VitePWA config + manifest relativo + sw.js/workbox-*.js en dist + guard file:// en registro manual; constraint file:// confirmado (MDN register(): TypeError si scheme ≠ http/https); build:dist requiere allowlist en misma tarea |
| V2-UIUX | Bordes/hovers/focus en TODOS los componentes; solo transform/opacity; reduced-motion | Inventario de componentes actual con gaps (focus-visible solo en dots/board-toolbar/note-input/canvas — faltan prev/next, tabs ya ok parcial, playlist-form, player-toggle, swatches ya ok, overlay, gate); disciplina verificable con checks estáticos (0 hex nuevos, 0 transition:all, keyframes transform/opacity, media reduced-motion) |
| V2-EMBED | Embed visible EXCLUSIVAMENTE en su slider; CSS only | Punto de anclaje exacto: `.player-layer` + clase ortogonal (ej. `.embed-hidden`) toggled simétrico desde `show()` de slider.js (spotifyPos ya derivado del DOM); técnica idéntica al contrato de colapso (.is-collapsed); visibility permitido, display:none prohibido |
| V2-PLAYER | Reproductor custom izquierdo con carátula/botones/metadata | Superficie API verificada HOY desde source: eventos ready/playback_started/playback_update/error; métodos play/pause/resume/togglePlay/restart/seek/loadUri/loadEntity; NO hay track_changed/next/prev/volume; carátula+título vía oEmbed (CORS *, verificado HTTP 200) con fallback data-URI punk; slots estáticos <img>/<span> (patrón NAV-07, mus05-safe) |
| V2-PLST | Playlist default preservada | mus02:config ya audita DEFAULT_PLAYLIST_URL + PEGÁ ACÁ; recomendación: extender ese check (suite-count neutral) con assert del ID exacto `3ireYkOVjK08uKwmUKOo8p` |
</phase_requirements>

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| vite-plugin-pwa | 2.0.0 (latest, publicada 2026-10-03) | Genera manifest.webmanifest + sw.js (workbox) + inyecta link/registro en el HTML | Blessed por el ecosistema Vite; peerDeps incluyen `vite ^8.0.0` explícito; usa workbox-build 7.4.1 (latest); verificado con build real sobre este proyecto |
| workbox-build / workbox-window | 7.4.1 (peer, instalado transitivamente) | Precache manifest + runtime del SW + NavigationRoute | Industria estándar para SW; generateSW = cero código de SW a mano |
| Vite (existente) | 8.4.5 | Build; NO se toca la decisión v1 (base './' + singlefile) | Ya en proyecto; el experimento confirma que todo sigue funcionando |
| vite-plugin-singlefile (existente) | 2.3.4 | Inlinea JS/CSS en dist/index.html | Ya en proyecto; el plugin PWA lo detecta y no pelea ("NOTE: asset not inlined: manifest.webmanifest") |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| Spotify oEmbed (HTTP, cero librería) | API pública | `title` + `thumbnail_url` por track/playlist para el reproductor custom | Carátula del V2-PLAYER; CORS abierto `*` verificado |
| @vite-pwa/assets-generator | 1.x/2.x (peer opcional) | Generar iconos PWA multi-tamaño desde un SVG maestro | Opcional: alternativa es commitear PNGs estáticos punk en public/ (recomendado — cero dependencias nuevas de runtime) |
| `virtual:pwa-register` (viene con el plugin) | — | Módulo virtual con `registerSW()` para registro manual | SIEMPRE en este proyecto: permite el guard de protocolo file:// |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| vite-plugin-pwa (generateSW) | SW a mano (cache API nativa) | Hand-rolling el problema más trampa del stack (precaching con revisión de hashes, cleanupOutdatedCaches, NavigationRoute). generateSW lo hace todo; prohibido a mano (Don't Hand-Roll) |
| Registro auto del plugin (injectRegister 'inline'/'script') | Registro manual via virtual:pwa-register | El código auto-generado NO tiene guard de protocolo → error de consola bajo file://. Manual = guard limpio. (Verified: template register.ts del plugin solo chequea `'serviceWorker' in navigator`) |
| oEmbed para carátula | Web API de Spotify (tracks/metadata) | Web API exige OAuth token (client credentials) — back-end/tokens fuera de alcance del regalo. oEmbed es público, sin auth, CORS `*` |
| PNGs commiteados para iconos | @vite-pwa/assets-generator | El generador agrega devDep + paso de build; PNGs estáticos (192/512/maskable) son "assets simples coherentes" como pide el PRD. Ambos válidos; recomendado estático |

**Installation:**
```bash
npm install -D vite-plugin-pwa
```

**Version verification (verificado hoy contra registry):**
```
vite-plugin-pwa 2.0.0 — latest, published 2026-10-03T14:13Z, engines: node >=20.19.0,
  peerDependencies.vite: '^3.1.0 || ^4.0.0 || ^5.0.0 || ^6.0.0 || ^7.0.0 || ^8.0.0' ✅
workbox-build 7.4.1 — latest, published 2026-05-04 ✅ (dep directo del plugin)
Node local: v24.16.0 ✅ (≥ 20.19)
```

## Architecture Patterns

### Estado actual verificado (ground del código real)
- `src/player/playerLayer.js`: capa raíz; `setup()` crea controller ÚNICO; `window.__punkIframeApi` stub en head de index.html; fallback offline con setTimeout 8s → `body.player-offline`.
- `src/player/collapse.js`: `.is-collapsed` sobre `.player-layer` (translateX(-110%)/opacity/pointer-events en `.player-panel`), persistencia `punk:v1:player` con coerce; `revealPlayer()` es no-op si ya visible y NUNCA auto-colapsa.
- `src/views/slider.js`: `spotifyPos` derivado del DOM (`findIndex(v => v.querySelector('#playlist-form')) + 1`); `show()` llama `revealPlayer()` al ENTRAR al slide Spotify (solo si prev !== spotifyPos).
- `src/styles/*.css`: cascada por orden de import en main.js — tokens → textures → player → shell → slides → boards → **stickers (última)**. `#view-container { margin-left: 440px }` en shell.css; player-panel 380px + toggle 36px; embed 352×352 fijo; stickers absolute en esquinas (bottom 70px flotan sobre nav); note-list grid 1 col; canvas aspect-ratio 16/10; reduced-motion opt-outs parciales.
- `scripts/validate.mjs`: 38 checks con helper `check(name, needsFiles[], fn)` → PENDING si falta algún archivo de needsFiles; `build:dist` exige `walk('dist', ['.js','.css']).length === 0`.
- index.html: style crítico inline con `#0d0d0d` (mus07), stub `__punkIframeApi`, gate estático, overlay a nivel body, `.player-layer` hermana posterior de `</main>`.

### Pattern 1: PWA con singlefile — receta verificada por build real
**What:** VitePWA después de viteSingleFile en plugins; manifest relativo; workbox precache del HTML único.
**When to use:** siempre en esta fase.
**Verified experiment (ejecutado hoy sobre una copia del proyecto):**
```
dist/ = index.html (41.5 kB, singlefile intacto)
      + LEEME.md (viaja igual que hoy)
      + manifest.webmanifest (0.35 kB)
      + sw.js (1.1 kB) + workbox-2fbc6a65.js (15 kB)   ← archivos sueltos NUEVOS
precache: 5 entries (43.56 KiB); NavigationRoute → index.html
head inyectado: <link rel="manifest" href="./manifest.webmanifest">
```
```js
// vite.config.js — forma objetivo (source: docs vite-pwa + experimento)
import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  base: './',                                   // INVARIANTE file:// (mus / infra:vite-config)
  plugins: [
    viteSingleFile(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['LEEME.md'],              // opcional: globPatterns ya lo cubre si incluye md
      manifest: {
        name: 'REGALO PUNK', short_name: 'REGALO',
        description: 'regalo punk: sliders, musica y tableros',
        theme_color: '#0d0d0d', background_color: '#0d0d0d',   // var(--punk-black)
        display: 'standalone', start_url: './index.html', scope: './',
        icons: [
          { src: 'pwa-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'pwa-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{html,webmanifest,png,md}'],  // NO js/css: singlefile ya los inlinó y los borra
        navigateFallback: 'index.html',
      },
      devOptions: { enabled: false },           // SW apagado en `vite dev` (default) — evita ruido
    }),
  ],
});
```
Los iconos referenciados DEBEN existir en `public/` (el experimento con iconos inexistentes genera manifest no instalable). PNGs en public/ NO violan `est02:textures` (walk de src/ solamente) ni `build:dist` (walk de .js/.css solamente).

### Pattern 2: Registro defensivo del SW (coexistencia file://)
**What:** registro manual con guard de protocolo; bajo file:// el registro ni se intenta.
**Why:** el template auto del plugin corre `navigator.serviceWorker.register('./sw.js')` bajo file:// → TypeError "scheme is not supported" (MDN register(): excepciones TypeError/SecurityError; constraint bloqueado del PRD).
**Example:**
```js
// src/player/swRegister.js — módulo nuevo (browser-only, jamás importado por validate.mjs)
import { registerSW } from 'virtual:pwa-register';

// file:// NO soporta SW (TypeError garantizado): registrar SOLO en https o localhost.
// MDN register(): "uses a scheme that is not http: or https" → TypeError.
const esServible = location.protocol === 'https:' ||
  location.hostname === 'localhost' || location.hostname === '127.0.0.1';

if (esServible) registerSW({ immediate: true });
```
```js
// main.js — después de initGate() (una línea nueva, boot intacto)
import './player/swRegister.js';
```
Con el import del módulo virtual, `injectRegister` 'auto' (default) NO inyecta el script inline — el registro queda 100% bajo nuestro guard. El LEEME documenta: file:// = regalo físico sin SW (todo inlineado, funciona igual); PWA = servir dist/ por http(s) → instalable + shell offline.

### Pattern 3: Reproductor custom — data flow verificado
**What:** el estado del player custom se alimenta de los 2 eventos reales + oEmbed.
**Example (superficie EXACTA verificada hoy contra source del SDK):**
```js
// Dentro del callback de setup() en playerLayer.js (o desde getPlayerController()):
EmbedController.addListener('ready', () => { /* ya existe */ });
EmbedController.addListener('playback_started', (e) => {
  // e.data = { playingURI: 'spotify:track:...' | 'spotify:playlist:...' }  ← ÚNICO campo (verificado)
  onTrackChanged(e.data.playingURI);
});
EmbedController.addListener('playback_update', (e) => {
  // e.data = { isPaused, isBuffering, duration, position, playingURI }    ← verificado en bundle
  setIsPaused(e.data.isPaused);   // estado real para el botón play/pause
});
EmbedController.addListener('error', (e) => { /* e.data = { code, message, recoverable } */ });
```
```js
// Carátula/título: playingURI → URL → oEmbed (verificado HTTP 200 + CORS * hoy)
// src/player/trackMeta.js — módulo puro testeable en Node (fetch inyectado)
const oembedUrl = (uri) => {
  const m = /^spotify:(track|album|playlist|episode|show):([A-Za-z0-9]{22})$/.exec(uri || '');
  return m ? `https://open.spotify.com/oembed?url=https://open.spotify.com/${m[1]}/${m[2]}` : null;
};
// → { title, thumbnail_url } | null → cache Map uri→meta en módulo
// Fallback: carátula punk SVG data-URI (mismo patrón que punkFoto en config.js)
```
**UI del player:** slots estáticos en index.html dentro de `.player-panel` (patrón NAV-07 — el JS NUNCA genera DOM, mus05-safe):
```html
<img id="player-cover" alt="" width="96" height="96">
<span id="player-track" aria-live="polite"></span>
```
JS: `img.setAttribute('src', meta.thumbnail_url || CARATULA_PUNK)` + `span.textContent = meta.title || uri` — exactamente como slider.js llena `.photo-card` hoy.

**Botones verticales — mapeo HONESTO a la API real (superficie verificada):**
| Botón pedido | ¿Existe en la API? | Mapeo verificado |
|--------------|--------------------|------------------|
| play/pause | ✅ | `togglePlay()` (o `play()`/`pause()` según `playback_update.isPaused`) |
| next | ❌ NO existe | NO cableable — ver Open Questions para opciones de diseño |
| prev | ❌ NO existe | Aproximación honesta: `restart()` (verificado: alias de playFromStart) reinicia el tema actual |
| volumen | ❌ NO existe (0 ocurrencias de volume/setVolume en el bridge) | NO cableable |

### Pattern 4: V2-EMBED — clase ortogonal de visibilidad del embed
**What:** nueva clase sobre `.player-layer` (ej. `.embed-hidden`) independiente de `.is-collapsed`.
**Why:** `.is-collapsed` es la intención del usuario (persistida) — la visibilidad del recuadro grande es un hecho de NAVEGACIÓN (¿estoy en el slider Spotify?). No mezclar clases ni semántica.
**Example (técnica idéntica al contrato de colapso):**
```css
/* player.css o responsive.css — NUNCA display:none (recarga iframe? no: display:none NO recarga,
   pero rompe el contrato del proyecto y blindea el reveal; la técnica del contrato es esta) */
.player-layer.embed-hidden .player-embed-slot {
  opacity: 0; visibility: hidden; pointer-events: none;
  transform: scale(.97);            /* solo transform/opacity/visibility/pointer-events */
}
```
```js
// slider.js show() — toggle SIMÉTRICO (entra Y sale), derivado de spotifyPos (ya existe):
const esSpotify = current === spotifyPos;
layer.classList.toggle('embed-hidden', !esSpotify);   // o body-level si el CSS lo prefiere
```
Diferencia clave con revealPlayer: la visibilidad del embed SÍ es simétrica (se oculta al salir del slider), mientras `.is-collapsed` sigue siendo no-auto (persistencia del usuario). El revealPlayer existente se conserva intacto.

### Pattern 5: Responsive — una capa nueva al final de la cascada
**What:** `src/styles/responsive.css` importada DESPUÉS de stickers.css (nueva última capa).
**Anchors verificados que hay que re-declarar en media queries:**
| Anchor | Archivo actual | Valor que rompe en móvil |
|--------|----------------|--------------------------|
| `#view-container` margin-left | shell.css | `440px` fija — no entra en 360px |
| `.player-panel` width | player.css | `380px` |
| `.player-embed-slot`, `#embed-iframe` | player.css | `352px` fija |
| `#view-nav` | shell.css | fixed bottom centrado — puede pisar contenido en pantallas cortas |
| `.sticker` posiciones | stickers.css | absolute en esquinas — se pisan con texto en <480px |
| `#note-list` | boards.css | grid 1 col — puede pasar a 2 col ≥768px |
| `.view h2 { font-size: 2rem }` | slides.css | tipografía escalable con clamp() |
| `#board-canvas` | boards.css | aspect-ratio 16/10 ya fluido (touch-action none intocable) |
**Breakpoints sugeridos (decisión del planner):** `@media (max-width: 768px)` móvil + `@media (769px-1024px)` tablet opcional; touch targets ≥44px en player/nav (WCAG 2.5.5 AA).

### Anti-Patterns to Avoid
- **Llamar `controller.next()/previous()/setVolume()`:** no existen — runtime TypeError silencioso o botón muerto. Prohibir con check estático.
- **Escuchar `'track_changed'` o `'play_state'`:** el bridge tiene whitelist de eventos — el listener NUNCA dispara y la carátula nunca actualiza (bug silencioso).
- **Confundir `.is-collapsed` con la visibilidad del embed:** estados ortogonales; mezclarlos re-persiste intención de usuario con navegación.
- **`display:none` en cualquier ancestro del iframe:** rompe el contrato (v1 lo prohibió por recarga/estado); usar transform/opacity/pointer-events/visibility.
- **Referenciar iconos de manifest inexistentes:** manifest no instalable (Chrome exige 192/512 existentes).
- **Meter iconos PNG en src/:** rompería est02:textures (0 imágenes en src/). Van en public/.
- **Cambiar el orden de cascada existente:** stickers.css debe seguir importada última; responsive.css va DESPUÉS (nueva última).

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Precache offline + routing de navegación | SW a mano con cache API | vite-plugin-pwa generateSW (workbox 7.4.1) | Hashing/revisiones, cleanupOutdatedCaches, NavigationRoute, skipWaiting — todo con trampas; el plugin lo genera verificado |
| Instalación PWA (manifest + link) | Escribir manifest.link a mano | `manifest` config del plugin (inyección verificada `./manifest.webmanifest`) | El plugin resuelve rutas relativas con base './' |
| Metadata de track/carátula | Parsear el DOM del iframe (cross-origin: imposible) / Web API OAuth | oEmbed público (CORS `*`, sin auth, verificado) | Única ruta sin back-end ni tokens |
| Detección de scheme seguro | Heurísticas raras | Guard explícito protocol+hostname (MDN) | 3 líneas, verificable con check estático |
| Iconos multi-tamaño | Editor de imágenes manual repetido | SVG maestro → PNGs commiteados (o assets-generator) | Assets simples; PNG 192/512/maskable = criterio de instalación Chrome |

**Key insight:** todo lo complejo de esta fase (SW lifecycle, precache, manifest, oEmbed) tiene solución mantenida y verificada — el valor del proyecto es la estética y el contrato, no la infraestructura.

## Common Pitfalls

### Pitfall 1: La suite se pone ROJA con el primer build PWA (build:dist)
**What goes wrong:** `build:dist` exige 0 archivos .js/.css sueltos en dist/; el plugin emite `sw.js` + `workbox-<hash>.js` SIEMPRE (estrategia generateSW).
**Why it happens:** el contrato v1 ("dist = un solo HTML") no contemplaba la PWA.
**How to avoid:** actualizar el cuerpo de `build:dist` en la MISMA tarea que agrega la config del plugin: allowlist explícita (`sw.js` + `workbox-*.js`) + assert de que sw.js contiene `precacheAndRoute` (prueba que es artefacto PWA, no basura). Count de checks NEUTRO (mismo check, cuerpo nuevo).
**Warning signs:** suite 37 ok · 0 pend · **1 falla** después de instalar el plugin.

### Pitfall 2: Listeners a eventos que no existen (bug silencioso)
**What goes wrong:** `addListener('track_changed'|'play_state')` nunca dispara — carátula/botón play/pause congelados.
**Why it happens:** docs comunitarias de la API vieja (2021-2022) mencionan esos eventos; el bridge actual tiene enum-whitelist cerrada (verificado en source).
**How to avoid:** usar SOLO `playback_started`/`playback_update`/`error`/`ready`. Check estático que prohíba los strings `'track_changed'` y `'play_state'` en src/.

### Pitfall 3: Llamar métodos inexistentes del controller
**What goes wrong:** `controller.next()` etc. → TypeError en runtime al primer click.
**How to avoid:** check estático prohibiendo `\.next\(`, `\.previous\(`, `\.setVolume\(` sobre el controller en src/. Diseño de botones honesto (ver Open Questions).

### Pitfall 4: Registro SW bajo file:// con error de consola
**What goes wrong:** el registro auto (`injectRegister` inline/script) corre bajo file:// → TypeError no capturado (verificado el template: solo chequea `'serviceWorker' in navigator`).
**How to avoid:** registro manual con guard `location.protocol`/hostname (Pattern 2). Check estático que exija el guard en el módulo de registro.

### Pitfall 5: oEmbed con URI bare `spotify:track:ID` devuelve vacío
**What goes wrong:** pasamos `playingURI` directo a oembed → respuesta vacía (verificado empíricamente hoy).
**How to avoid:** transformar a URL completa `https://open.spotify.com/track/ID` antes de llamar (función oembedUrl del Pattern 3, testeable en Node). Extensión natural del patrón normalize.js.

### Pitfall 6: Manifest no instalable por iconos fantasma
**What goes wrong:** manifest referencia pwa-192/512.png que no existen en public/ → Chrome no ofrece instalar.
**How to avoid:** commitear los PNGs reales en public/ ANTES o EN LA MISMA tarea del manifest; check estático gates on public/pwa-192.png.

### Pitfall 7: Duplicados en el precache (includeAssets ∩ globPatterns)
**What goes wrong:** `LEEME.md` y `manifest.webmanifest` aparecen 2 veces en precacheAndRoute (con y sin revision) — observado en el experimento.
**Why it happens:** includeAssets + globPatterns solapan.
**How to avoid:** preferir globPatterns solo, o aceptar el duplicado (inofensivo pero sucio). Decisión del planner.

### Pitfall 8: Media queries que pisas el contrato del canvas
**What goes wrong:** en móvil, tocar el canvas con scroll gestual del navegador.
**How to avoid:** `touch-action: none` en `#board-canvas` es INTOCABLE (intersección MDN documentada en boards.css); responsive.css no redeclara touch-action del canvas.

### Pitfall 9: needsFiles-gating con archivos que YA existen
**What goes wrong:** un check nuevo gated sobre vite.config.js o index.html corre de inmediato → FAIL en Wave 0 (suite roja).
**How to avoid:** gates SOLO sobre archivos nuevos (src/styles/responsive.css, src/styles/uiux.css, src/player/swRegister.js, src/player/trackMeta.js, src/player/playerCard.js, public/pwa-192.png, dist/sw.js). Excepción documentada en v1: checks gated por archivos existentes solo si su cuerpo ya pasa HOY (ej. extensión de mus02:config).

### Pitfall 10: El toggle de embed solo en una dirección
**What goes wrong:** ocultar el embed al salir del slider pero olvidar mostrarlo al volver (o viceversa) → recuadro invisible para siempre.
**How to avoid:** toggle SIMÉTRICO con `classList.toggle(cls, !esSpotify)` dentro de `show()`; no condicionales asimétricos tipo revealPlayer (esa semántica es solo para `.is-collapsed`).

## Code Examples

### Superficie verificada del controller (source vivo del SDK, hoy)
```js
// Métodos REALES del EmbedController (bridge 2026 + docs oficiales):
EmbedController.play(); EmbedController.pause();
EmbedController.resume(); EmbedController.togglePlay();
EmbedController.restart();                    // alias interno de playFromStart
EmbedController.seek(seconds);
EmbedController.loadEntity(uriOrUrl, preferVideo?, startAt?);   // preferido hoy
EmbedController.loadUri(spotifyUri, /* legacy */ { theme: 'dark' }?);
EmbedController.addListener(name, fn);        // ready | playback_started | playback_update | error
// NO existen: next, previous, setVolume, setShuffle, setLoop, getDuration, getState
```

### Fallback de carátula punk (patrón existente en config.js)
```js
// Misma técnica que punkFoto(): SVG data-URI, %23 para numerales, cero assets
const caratulaPunk = (texto) => 'data:image/svg+xml,' + encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96">` +
  `<rect width="96" height="96" fill="%231a1a1a"/>` +
  `<rect x="6" y="6" width="84" height="84" fill="none" stroke="%23e01e1e" stroke-width="4"/>` +
  `<text x="48" y="54" text-anchor="middle" fill="%23f2efe9" font-size="12" font-family="monospace">${texto}</text></svg>`);
```
(Nota: dentro de encodeURIComponent el `%23` es redundante — encodear `#` normal; el patrón stickers.css usa %23 en url() crudo. Ajustar al estilo del archivo destino; check est02 sigue en verde porque es data-URI, no asset.)

### Estado de la art (archivos nuevos esperados para gates)
```
src/styles/responsive.css   ← V2-RESP (última capa de cascada)
src/styles/uiux.css         ← V2-UIUX (bordes/hovers/focus transversales)  [o reglas dentro de cada css — planner]
src/player/swRegister.js    ← registro SW con guard file:// (V2-PWA)
src/player/trackMeta.js     ← playingURI → oEmbed → {title, thumbnail} puro (V2-PLAYER, testeable Node)
src/player/playerCard.js    ← UI del reproductor compacto (slots estáticos + eventos) (V2-PLAYER/V2-EMBED)
public/pwa-192.png | pwa-512.png | pwa-maskable-512.png  ← iconos punk (V2-PWA)
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| IFrame API con `track_changed`/`play_state` (eventos comunidad 2021) | Bridge actual: `ready`/`playback_started`/`playback_update`/`error` ONLY | El SDK actual (bridge `iframe_api.e464acc…` servido hoy) | El diseño del player usa playback_started+playback_update; metadata vía oEmbed |
| `loadUri` como loader | `loadEntity(uriOrUrl)` preferido; loadUri legacy-conservado (opción theme 'dark') | Docs vigentes | requestLoad puede migrar o quedarse con loadUri — ambos funcionan |
| vite-plugin-pwa ≤1.x (Vite ≤7) | 2.0.0 con peer `vite ^8.0.0` | 2026-10-03 | Compatible con este proyecto sin pin |
| SW "HTTPS only" | HTTPS + http://localhost/127.0.0.1 (secure contexts); file:// → TypeError en register() | Spec vigente (MDN actualizado 2026) | Guard de protocolo obligatorio para coexistir con el regalo file:// |

**Deprecated/outdated:**
- Eventos `track_changed`/`play_state` de la IFrame API: eliminados del bridge actual (whitelist cerrada).
- `AppCache`: muerto hace años (MDN lo cita como antecedente) — irrelevante pero mencionado por si aparece en tutoriales viejos.

## Open Questions

1. **¿Qué URI llega en `playingURI` durante una playlist: el track o el contexto playlist?**
   - What we know: el bundle del player manda `context.uri` (verificado); la doc dice que playback_started "se dispara por cada track de una colección" → pista de que es el track. El experimento no puede verificarlo sin sesión real de audio.
   - What's unclear: track vs playlist URI en el payload vivo.
   - Recommendation: diseño agnóstico — trackMeta.js resuelve `spotify:track:` Y `spotify:playlist:` vía oEmbed (ambos verificados HTTP 200). Si llega playlist URI, se muestra la carátula de la playlist (degradación elegante). Verificar en UAT (pending-human-device-test).

2. **¿Qué hacen los botones next/prev/volume sin soporte de API?**
   - What we know: NO existen en la API (verificado en source). El PRD los pide.
   - Options: (a) omitir los 3 y exponer play/pause + restart + click-vuelve-al-slider (honesto, funcional); (b) renderizar next/volume como botones deshabilitados con title explicativo; (c) prev = restart (aproximación semántica razonable).
   - Recommendation: (c)+(a): play/pause (togglePlay), prev→restart, SIN next ni volumen; documentar la limitación de la API en el LEEME. Decisión final: planner (o usuario si prefiere botones cosméticos).

3. **¿Iconos PWA: generador o estáticos?**
   - What we know: ambos válidos; el PRD pide "assets simples coherentes".
   - Recommendation: PNGs estáticos commiteados en public/ (192/512/maskable) — cero deps, cero pasos de build.

4. **¿uiux.css como archivo nuevo o reglas distribuidas en cada css existente?**
   - What we know: cascada actual es por orden de import; un archivo nuevo es gateable limpiamente (needsFiles) y auditable con un solo check.
   - Recommendation: archivo nuevo `uiux.css` importado después de responsive.css; checks estáticos transversales sobre él.

## Validation Architecture

> workflow.nyquist_validation: true en .planning/config.json — sección requerida.

### Test Framework
| Property | Value |
|----------|-------|
| Framework | scripts/validate.mjs — suite Nyquist zero-dep (node:assert), 38 checks actuales |
| Config file | ninguno (script único; gates via needsFiles del helper `check()`) |
| Quick run command | `node scripts/validate.mjs` (<5s) |
| Full suite command | `npm run validate` (= `vite build` + validate → dist fresco siempre) |

### Phase Requirements → Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| V2-RESP | responsive.css con media queries; override de margin-left 440px; embed fluido; stickers/note-grid acomodados; reduced-motion respetado | static grep | `node scripts/validate.mjs` (check `resp:responsive`) | ❌ Wave 0 (gate: `src/styles/responsive.css`) |
| V2-TOOL | vite-plugin-pwa en devDependencies + importado en vite.config.js; viteSingleFile y base './' INTACTOS | static grep | ídem (check `tool:pwa-config`) | ❌ Wave 0 (gate: `src/player/swRegister.js`) |
| V2-PWA | manifest punk (name/theme_color/display/icons) + workbox globPatterns + navigateFallback; link relativo en dist; guard de protocolo en registro | static grep | ídem (checks `pwa:manifest-config`, `pwa:file-guard`) | ❌ Wave 0 (gates: swRegister.js / trackMeta.js según check) |
| V2-PWA | dist/ con sw.js + manifest.webmanifest + link `./manifest.webmanifest` en el HTML inlineado | build+grep | ídem (check `pwa:dist-artifacts`, gate: `dist/sw.js` → PENDING hasta primer build PWA) | ❌ |
| V2-PWA | iconos punk existentes y referenciados en manifest | static grep | ídem (check `pwa:icons`, gate: `public/pwa-192.png`) | ❌ |
| V2-UIUX | uiux.css: :focus-visible en los componentes sin foco hoy (nav prev/next, playlist-form, player-toggle, overlay, gate), 0 hex nuevos, 0 transition:all, keyframes solo transform/opacity, media reduced-motion | static grep | ídem (check `uiux:polish`) | ❌ Wave 0 (gate: `src/styles/uiux.css`) |
| V2-EMBED | clase ortogonal (ej. `.embed-hidden`) con transform/opacity/pointer-events/visibility; toggle simétrico en slider.js; PROHIBIDO display:none en reglas de .player-layer | static grep | ídem (check `embed:css-only`, gate: playerCard.js o responsive.css) | ❌ Wave 0 |
| V2-PLAYER | listeners REALES (playback_started/playback_update), togglePlay/restart cableados, playingURI→oEmbed con fallback, slots estáticos (sin innerHTML), PROHIBIDO `\.next\(`/`\.previous\(`/`setVolume\(`/`'track_changed'`/`'play_state'` en src/ | static grep + unit | ídem (check `player:card`) + unit de trackMeta en `trackmeta:unit` (gate: src/player/trackMeta.js — oembedUrl/normalize/cache con fetch inyectado, patrón slidercore:unit) | ❌ Wave 0 |
| V2-PLST | DEFAULT_PLAYLIST_URL + PEGÁ ACÁ + ID exacto 3ireYkOVjK08uKwmUKOo8p intactos | static grep | ídem (extensión del cuerpo de `mus02:config` — count NEUTRO, pasa HOY) | ✅ (cuerpo nuevo en Wave 0) |
| (reglas de oro) | mus05/mus06/graf:persist/est03 drawImage siguen contando igual sobre src/ | static grep | checks existentes corren en cada corrida | ✅ |

### Suite arithmetic (contrato anti false-completion)
- **Wave 0:** agrega checks nuevos todos PENDING (gates sobre archivos que no existen) + cuerpos nuevos de checks existentes que pasan HOY (mus02 ext., build:dist allowlist). Estado esperado al fin de Wave 0: `38+N ok · N pendientes · 0 fallas` — el planner calcula N exacto (recomendado ~8: resp:responsive, tool:pwa-config, pwa:manifest-config, pwa:file-guard, pwa:dist-artifacts, pwa:icons, uiux:polish, embed:css-only, player:card, trackmeta:unit → ajustar a su diseño).
- **Cada tarea de implementación:** crea SU archivo gate → su check pasa a OK en la misma tarea; suite `X ok · M pendientes · 0 fallas` en cada frontera (los pendientes restantes son los de planes futuros — igual que v1: 35·3·0, etc.).
- **Tarea del plugin PWA:** en UNA tarea: npm install + vite.config.js + swRegister.js + build:dist allowlist + pwa:dist-artifacts pasa (el build de `npm run validate` genera dist/sw.js). La suite JAMÁS ve el estado intermedio rojo.
- **Frontera de fase:** `38+N ok · 0 pendientes · 0 fallas`, exit 0, verificada 2× (node directo + npm run validate).

### Sampling Rate
- **Per task commit:** `node scripts/validate.mjs`
- **Per wave merge:** `npm run validate` (build fresco + suite)
- **Phase gate:** full suite verde + build real + doble click file:// del dist en UAT (pending-human-device-test: instalar PWA en móvil real requiere http(s) local — documentar paso con `npx serve dist` o equivalente).

### Wave 0 Gaps
- [ ] Checks nuevos en scripts/validate.mjs (gates arriba) — todos PENDING al nacer
- [ ] Extensión mus02:config (ID exacto playlist) + allowlist build:dist — cuerpos nuevos, suite verde HOY
- [ ] Framework install: nada — la suite es zero-dep y sigue siéndolo (vite-plugin-pwa es devDep de build, no del runtime de la suite)

*(Los gaps de archivos son los propios artefactos de la fase: responsive.css, uiux.css, swRegister.js, trackMeta.js, playerCard.js, public/pwa-*.png — cada plan los crea y su check pasa al primer corrida.)*

## Sources

### Primary (HIGH confidence)
- **SDK Spotify IFrame API — source vivo descargado hoy (2026-12-22):** `https://embed-cdn.spotifycdn.com/_next/static/iframe_api.e464acc495fccc01143e.js` (256.9 kB) — enum IframeAPIEvent/IframeCommands extraído verbatim; métodos del controller (this.restart = this.playFromStart; togglePlay; resume; loadEntity×6; loadUri×2; theme×2); 0 ocurrencias de track_changed/play_state/volume/nextTrack/trackTitle/artwork/metadata-de-track.
- **Bundle del player embebido** (`pages/playlist/[id]-…js` del embed): postMessage PLAYBACK_UPDATE payload verbatim `{isPaused, isBuffering, duration, position, playingURI: context.uri}`; PLAYBACK_STARTED `{playingURI}`.
- **Docs oficiales Spotify IFrame API** (developer.spotify.com/documentation/embeds/references/iframe-api, fetch hoy): métodos + eventos + nota autoplay.
- **oEmbed Spotify — verificación empírica hoy:** HTTP 200 con `access-control-allow-origin: *`, `title` + `thumbnail_url` para playlist `37i9dQZF1DXcBWIGoYBM5M`, track `3n3Ppam7vgaVa1iaRUc9Lp`; URI bare `spotify:track:` → respuesta vacía (pitfall 5).
- **Build real de experimento hoy** (copia del proyecto + `npm i -D vite-plugin-pwa` + vite build): dist/index.html 41.5 kB singlefile intacto + LEEME.md + manifest.webmanifest + sw.js + workbox-2fbc6a65.js; `<link rel="manifest" href="./manifest.webmanifest">` inyectado; precache 5 entries; template inline `if('serviceWorker' in navigator){…register('./sw.js',{scope:'./'})}` SIN guard de protocolo.
- **MDN ServiceWorkerContainer.register()** (actualizado 2026-10-12): "Secure context… HTTPS"; excepciones TypeError (scheme ≠ http/https) y SecurityError.
- **MDN Service Worker API** (actualizado 2026-08-15): secure contexts, lifecycle, https/localhost.
- **npm registry:** vite-plugin-pwa 2.0.0 (latest, 2026-10-03, peer vite ^8.0.0, engines node ≥20.19.0); workbox-build 7.4.1 (latest, 2026-05-04).
- **Código del proyecto:** playerLayer.js, collapse.js, slider.js, gate.js, main.js, config.js, index.html, vite.config.js, package.json, validate.mjs (732 líneas), player.css, shell.css, slides.css, boards.css, stickers.css, tokens.css, textures.css (cascada), LEEME.md — leídos completos para esta research.

### Secondary (MEDIUM confidence)
- Docs vite-pwa (vite-pwa-org.netlify.app v2.0.0): opciones injectRegister ('inline'|'script'|'script-defer'|null|'auto'), registerType, manifest, workbox globPatterns/navigateFallback, devOptions.
- Template register.ts del plugin (GitHub raw vite-pwa/vite-plugin-pwa main): solo `'serviceWorker' in navigator`, sin guard de protocolo — MEDIUM (source de main branch; el comportamiento observado en el experimento lo corrobora).

### Tertiary (LOW confidence)
- Comportamiento exacto de `playingURI` (track vs playlist context URI) — requiere sesión real de audio; diseño agnóstico propuesto; validar en UAT.
- Soporte de iconos SVG en manifest por navegador — irrelevante si se usan PNGs (recomendación).

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH — versiones verificadas contra registry + peer deps + build real exitoso con los plugins juntos
- Spotify API surface: HIGH — source del bridge y del player embebido verificados hoy; docs oficiales congruentes
- Architecture (player/embed/responsive): HIGH para data flow y contratos (ground en código real); MEDIUM para decisiones de UX pendientes (next/prev/volume, breakpoints exactos)
- Pitfalls: HIGH — 4 de 10 verificados empíricamente (build:dist, registro file://, oEmbed URI, manifest sin iconos); el resto derivados de source verificado

**Research date:** 2026-12-22
**Valid until:** ~2026-01-21 (30 días; la superficie de Spotify puede cambiar sin aviso — re-verificar el hash del bridge si la fase se planifica más tarde)
