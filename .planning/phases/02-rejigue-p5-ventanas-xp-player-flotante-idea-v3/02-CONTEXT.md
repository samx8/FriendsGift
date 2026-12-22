# Phase 2: Rejigue P5 + ventanas XP + player flotante (idea v3) - Context

**Gathered:** 2026-12-22
**Status:** Ready for planning
**Source:** idea-v3.md (requisitos del usuario) + decisión de shuffle-sync comunicada por el usuario el 2026-12-22 (verificada en vivo por research)

<domain>
## Phase Boundary

Evolución v3 del regalo punk sobre la base v2 (48 checks verdes): look general inspirado en el lenguaje UI/UX de Persona 5 (referencia .planning/references/p5-portfolio/), contenido de los sliders presentado como ventanas Windows XP (referencia .planning/references/calzonie/ con 98.css/XP.css), reproductor personalizado viviendo en ventana XP y ARRASTRABLE por toda la pantalla con posición persistida, mejoras del reproductor (track actual prominente, seek ±, shuffle vía sync en build, barra de progreso real), y en el slider banda sonora: playlist activa + playlists guardadas como cards clickeables bajo el embed.

Fuera de alcance: listado track-por-track de playlists en UI (imposible sin Web API+OAuth), descarga de audio/DRM (solo metadatos de IDs públicos), sfx de la referencia (opcional/discretion, fuera del camino crítico), cambio de la arquitectura del player (capa raíz intocable).
</domain>

<decisions>
## Implementation Decisions

### Shuffle = sync automático en build (DECISIÓN EXPLÍCITA DEL USUARIO, 2026-12-22 — LOCKED)
- Script Node en `scripts/` (ej. `scripts/sync-tracks.mjs`) corre como **prebuild** (npm run build lo invoca antes de vite build).
- Hace fetch de la página del embed público de la playlist ACTIVA de config.js: `https://open.spotify.com/embed/playlist/{id}`.
- Extrae track IDs con la regex `spotify:track:([A-Za-z0-9]{22})` y deduplica → escribe JSON estático `src/data/playlist-tracks.json` que se bundea con el sitio.
- El botón shuffle del player llama `loadUri`/`loadEntity` de `'spotify:track:'+randomId` sobre la lista.
- Fallback: si el fetch falla al construir, usar el JSON previo (cache del último sync exitoso) — nunca sobrescribir con basura/[].
- Los track IDs son datos públicos del embed — sin OAuth, sin DRM (no se baja audio, solo metadatos de IDs). VERIFICADO EN VIVO por research: HTTP 200, 100 IDs únicos en la playlist activa.
- Constraint: el script sync vive en scripts/ (el invariant mus05 grepea src/ — el JSON generado en src/data/ es solo un array de IDs, sin strings prohibidos).
- Barra de progreso real en la ventana del player usando playback_update (position/duration) — CONFIRMADO por research (docs oficiales + bridge real).

### Ventanas XP (LOCKED por idea-v3 + research)
- Chrome de ventana XP VENDORIZADO como CSS scoped propio (clases .punk-*) con los valores extraídos de 98.css/XP.css — NO instalar xp.css/98.css como dependencia (fuentes externas rompen singlefile/file://; reglas globales colisionan con la cascada punk).
- El chrome es HTML ESTÁTICO en index.html (mus05-safe); el player vive en su ventana XP (title bar = handle de drag).

### Drag del player (LOCKED por idea-v3 + reglas de oro)
- Drag con pointer events sobre el HOST `.player-layer` con `transform: translate` (custom properties), posición {x,y} persistida en localStorage `punk:v1:*` via facade storage.js con coerce+clamp a viewport (boot/drag/resize).
- JAMÁS recrear/reparentar/desmontar el embed — el drag mueve el HOST, el iframe ni se entera.

### Banda sonora (LOCKED por idea-v3)
- Debajo del embed: playlist activa (nombre + carátula via oEmbed, fallback CARATULA_PUNK) + playlists guardadas de punk:v1:playlists saved[] como cards/botones clickeables → setPlaylist(id).
- Slots ESTÁTICOS en index.html (patrón note-card) con cap documentado; el JS solo togglea hidden y setea contenido.

### Reglas de oro INTOCABLES (LOCKED, de idea-v3 sección Estado base)
- mus05: 0 innerHTML/appendChild/removeChild/import(/destroy en src/ — el JS SOLO setea atributos/textContent sobre slots estáticos.
- Player en capa raíz que nunca se desmonta ni reparenta (el drag mueve el HOST con transform CSS y persiste {x,y} en localStorage, jamás recrea el embed).
- toBlob only, sin confirm() nativo (overlay punk es el patrón).
- Suite Nyquist nunca roja en ninguna frontera de tarea — nuevos checks nacen PENDING needsFiles-gated en Wave 0 con cuerpos VERBATIM como contrato de los planes.

### Claude's Discretion
- Gradiente exacto del title bar XP (navy Win98 vs azul luna XP) y paleta fina del chrome.
- Delta de seek (10s sugerido), número de slots de playlists guardadas (8 sugerido, igual que note-list).
- loadEntity vs loadUri para el track shuffled (loadEntity recomendado por consistencia con requestLoad).
- Re-shuffle automático al terminar el track shuffled (default simple: NO en v1; UAT documenta).
- Distribución de los elementos P5 por vista (qué vista recibe diagonales/estrellas/cortes) — la gramática visual es contrato, la ubicación fina es del planner.
- SFX: opcional, solo tras gesto del gate, asset en public/ si se hace.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Requisitos y decisiones de fase
- `.planning/idea-v3.md` — los 5 requerimientos v3 verbatim + reglas de oro + estado base
- `.planning/phases/02-rejigue-p5-ventanas-xp-player-flotante-idea-v3/02-RESEARCH.md` — superficie REAL de la IFrame API verificada hoy (seek sí / seekBackwards+seekForward+shuffle NO), anatomía 98.css extraída, patrones P5 del CSS fuente, pitfalls (fuentes XP externas, drag/click, sync degradando)

### Referencias de diseño (leer offline, están descargadas)
- `.planning/references/p5-portfolio/` — portafolio Persona 5: index.html + css/style.css (diagonales 115deg, slash clip-path, ransom .ch, jitter, wipe, cursors) + js/
- `.planning/references/calzonie/` — home.html + 98.css (anatomía .window/.title-bar/.title-bar-controls/.window-body con valores verbatim) + fonts.css

### Contratos del código base (fuentes de verdad v2)
- `src/player/playerLayer.js` — único call site de createController; requestPlay/requestLoad (loadEntity); jamás destroy
- `src/player/collapse.js` — patrón de módulo drag-able: facade storage + coerce + clase única sobre .player-layer
- `src/player/playerCard.js` — superficie real documentada (ACTUALIZAR comentario: seek existe) + slots estáticos del card
- `src/playlists/service.js` — saved[] con {id, addedAt} + setPlaylist(id) + requestLoad
- `src/storage.js` — ÚNICA puerta localStorage (punk:v1:*)
- `src/views/slider.js` — show() con revealPlayer + .embed-hidden toggle; punto de trigger del wipe P5
- `scripts/validate.mjs` — suite Nyquist (check(name, needsFiles, fn)); patrón Wave 0 PENDING
- `src/styles/uiux.css` (última capa de cascada) y `src/main.js` (orden de imports de la cascada)
</canonical_refs>

<specifics>
## Specific Ideas

- La página del embed público expone ~100 spotify:track:IDs en su HTML — verificado con fetch real (100 tracks únicos por regex) sobre la playlist activa 3ireYkOVjK08uKwmUKOo8p.
- El sync corre como prebuild: `npm run build` → `node scripts/sync-tracks.mjs` → `vite build`.
- El JSON del sync es cache commiteado: el build offline sigue funcionando con el último sync exitoso.
- Barra de progreso: fill con `transform: scaleX()` actualizado en playback_update (~1 Hz, transform-only).
- Seek ± con math clampada testeable en unit (seekSeconds con position/duration de playback_update).
- Player flotante: la ventana XP del player con title-bar como handle de drag (setPointerCapture, umbral click-vs-drag, touch-action none SOLO en el handle).
</specifics>

<deferred>
## Deferred Ideas

- SFX de la referencia p5-portfolio (select.mp3/bgm.mp3): opcional fuera del camino crítico — discretion del planner, no requisito.
- Listado track-por-track de playlists en UI: imposible sin Web API+OAuth (verificado v2 y hoy) — NO implementar.
- Web Playback SDK / OAuth: fuera de alcance (regalo sin backend).
- Auto-reshuffle al terminar el track: default NO en v1 (queda documentado como posible v2 si el UAT lo pide).
</deferred>

---

*Phase: 02-rejigue-p5-ventanas-xp-player-flotante-idea-v3*
*Context gathered: 2026-12-22 — idea-v3 + decisión shuffle-sync del usuario (verificada en vivo)*
