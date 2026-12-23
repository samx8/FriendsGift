# Phase 3: Layout full-screen + player chico con track real + navegacion flechas SFX + stickers sin overlap (idea v4) - Context

**Gathered:** 2026-12-23
**Status:** Ready for planning
**Source:** PRD Express Path (.planning/idea-v4.md — feedback del usuario 23/12, 8 requerimientos)

<domain>
## Phase Boundary

Evolución del regalo punk v3 → v4. Esta fase entrega:

1. **V4-FULL — Layout full-screen:** los sliders usan más viewport (ancho/alto); menos contenido encogido al centro. La UI aprovecha toda la pantalla.
2. **V4-DRAG — Fix drag X e Y:** el reproductor flotante SOLO se mueve horizontal (BUG). Debe moverse en X e Y. Investigar drag.js: probablemente el clamp o el delta solo aplica X (o el clamp Y clampa mal al viewport real).
3. **V4-UIUX — Pulido general:** otra pasada de UI/UX ("aun no me convence") con foco en aprovechar pantalla y jerarquía visual.
4. **V4-SIZE — Player más chico:** el player se ve mal por grande — compacto, estilo ventana XP chica, tipografías y carátula escaladas down.
5. **V4-TRACK — Player SIEMPRE con el track actual:** hoy muestra nombre de la PLAYLIST y su carátula hasta que cambia de canción. Debe mostrar SIEMPRE el track actual. PISTA TÉCNICA CLAVE (locked): con el shuffle-sync (v3) el sitio YA conoce la lista de 100 track IDs (src/data/playlist-tracks.json) — el primer track de la playlist es la canción inicial (embed arranca en track[0]) y cada loadUri de shuffle conoce SU track → actualizar nombre+carátula vía oEmbed del track (open.spotify.com/oembed?url=track/ID devuelve title y thumbnail_url = carátula del álbum). Verificar si playback_started/playback_update del bridge real traen metadata de track (si existe, usarla; si no, el approach oEmbed-predictivo cubre todo: boot=track[0], shuffle=track conocido).
6. **V4-NAV — Navegación nueva:** QUITAR los botones prev/next actuales. En su lugar: flechas con estética punk A LOS LADOS de la pantalla (fijas, left/right) para pasar de slider + SFX al cambiar (efecto de sonido sintetizado vía WebAudio o data-URI — respetar autoplay: solo tras el gate; reduced-motion no silencia audio pero considerar toggle). ADEMÁS: botón "continuar →" al FINAL de cada texto que avanza al siguiente slider.
7. **V4-HIDE — Player oculto de primeras:** el reproductor no aparece al inicio (ni prev/next) — aparece cuando arranca la música (post-gate "toca para escuchar"). El embed grande sigue solo en banda sonora (regla .embed-hidden vigente).
8. **V4-STICK — Stickers sin overlap:** stickers tipo "hecho a mano" aparecen SOBRE el texto en algunos sliders — reposicionarlos a esquinas/bordes/márgenes sin tapar texto, o reducirlos en las vistas con texto largo. Nada se superpone al contenido legible.

Fuera de alcance: cambiar reglas de oro, reemplazar el embed por otro proveedor, archivos de imagen/audio en src/.

</domain>

<decisions>
## Implementation Decisions

### Reglas de oro INTOCABLES (idea-v4.md Estado base — locked por el usuario)
- **mus05 invariants** intactos (exactamente 1 definición de onSpotifyIframeApiReady en src/, un solo createController, jamás destroy/remount del iframe).
- **Player en capa raíz NUNCA desmonta/reparenta** — drag y resize son SOLO transform CSS del HOST.
- **toBlob only** (canvas nunca taint — 0 drawImage sobre todo src/).
- **Sin confirm() nativo.**
- **Suite Nyquist NUNCA roja en ninguna frontera** (aritmética ok·pendientes·fallas con fallas=0 en cada commit).
- **est02:textures — 0 archivos de imagen en src/** (SFX sintetizado con WebAudio o data-URI, NUNCA archivos de audio; los stickers siguen siendo spans CSS).

### Estado base v3 (locked — punto de partida)
- Fase v3 completa (61 checks verdes): ventanas XP .punk-window, player flotante con drag.js (punk:v1:playerPos), seek ±10s, shuffle-sync prebuild (100 IDs en src/data/playlist-tracks.json), banda sonora con activa+guardadas, rejigue P5.

### Navegación y audio (locked)
- Los botones prev/next actuales se QUITAN (no se mantienen junto a las flechas).
- Flechas punk fijas a los LADOS de la pantalla (left/right), siempre visibles para pasar de slider.
- SFX al cambiar de slider: WebAudio sintetizado o data-URI. Solo suena TRAS el gate (autoplay). Reduced-motion no silencia audio, pero considerar un toggle de sonido.
- Botón "continuar →" al final del texto de cada slider que avanza al siguiente.

### Player (locked)
- Player más chico: compacto estilo ventana XP chica, tipografías y carátula escaladas down.
- Nombre+carátula SIEMPRE del track actual vía oEmbed del track (boot = track[0] del JSON del sync; shuffle = track conocido del loadUri). Si el bridge real trae metadata de track en sus eventos, usarla en su lugar.
- El player permanece OCULTO hasta que arranca la música (post-gate). El embed grande sigue solo en banda sonora (regla .embed-hidden vigente).
- El drag debe funcionar en X e Y; persistencia punk:v1:playerPos se mantiene.

### Layout y stickers (locked)
- Sliders a full viewport (menos ancho encogido al centro); jerarquía visual mejorada.
- Stickers reposicionados a esquinas/bordes/márgenes (o reducidos en vistas con texto largo) — JAMÁS sobre texto legible.

### Claude's Discretion
- Distribución interna de planes/waves, nombres de módulos nuevos y checks Nyquist concretos (siguiendo el patrón Wave 0 del proyecto: contrato declarado ANTES del artefacto, needsFiles-gated, suite jamás roja).
- Detalles visuales de las flechas punk y del "continuar →" (tokens.css var(--punk-*), sin hex nuevos).
- Estrategia exacta del fix de drag.js tras investigar el código real (delta Y faltante vs clamp Y defectuoso).
- Elección del oscilador/envolvente del SFX (WebAudio) o del data-URI.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Requerimientos y estado del proyecto
- `.planning/idea-v4.md` — los 8 requerimientos v4 VERBATIM (fuente de verdad de la fase)
- `.planning/STATE.md` — decisiones acumuladas v1→v3 (patrones: Wave 0, needsFiles-gated, mark-complete anti false-completion, UAT pending-human-device-test)
- `.planning/ROADMAP.md` — Goal y requirement IDs V4-* de esta fase

### Código del player (foco V4-DRAG / V4-TRACK / V4-SIZE / V4-HIDE)
- `src/player/drag.js` — drag actual del player flotante (BUG: solo mueve horizontal — investigar delta/clamp)
- `src/player/playerCard.js` — card del player (foco track actual, seek ±10s, shuffle loadEntity)
- `src/player/trackMeta.js` — oEmbed PURO con fetch inyectable + fallback CARATULA_PUNK data-URI (patrón a reutilizar para oEmbed por TRACK)
- `src/player/playerLayer.js` — capa raíz del player (NUNCA desmonta/reparenta; collapse = solo clases)
- `src/player/gate.js` — welcome gate "toca para escuchar" (post-gate = momento de revelar player + habilitar SFX)
- `src/player/collapse.js` + `src/player/seekCore.js` — contratos vigentes del player

### Shuffle-sync y datos
- `src/data/playlist-tracks.json` — lista de 100 track IDs reales (boot=track[0]; fuente de los oEmbed por track)
- `scripts/sync-tracks.mjs` — prebuild del shuffle-sync (patrón a extender si hace falta)
- `src/playlists/service.js` + `src/playlists/banda.js` — loadUri/aleatorio y banda sonora (regla .embed-hidden)
- `src/config.js` — DEFAULT_PLAYLIST_URL y constantes

### Vistas y estilos (foco V4-FULL / V4-UIUX / V4-NAV / V4-STICK)
- `src/views/slider.js` + `src/views/sliderCore.js` — navegación actual (prev/next a QUITAR; flechas laterales + "continuar →" a agregar; trigger del SFX)
- `index.html` — chrome estático, contenedores de vistas, stickers HTML (spans .st-*)
- `src/styles/slides.css` — layout actual de sliders (ancho encogido al centro → full viewport)
- `src/styles/player.css` + `src/styles/xp.css` — tamaño del player (ventana XP chica)
- `src/styles/stickers.css` — posicionamiento actual de stickers (overlap con texto)
- `src/styles/tokens.css` — única fuente de verdad de color/fuente (var(--punk-*) — 0 hex nuevos)
- `src/styles/uiux.css` + `src/styles/responsive.css` + `src/styles/p5.css` — capas de cascada vigentes (orden de import: tokens>textures>player>shell>slides>boards>stickers>responsive>uiux; p5.css posición según main.js real)
- `src/styles/boards.css` — canvas #board-canvas INTOCABLE (touch-action none ×1)

### Suite y verificación
- `scripts/validate.mjs` — suite Nyquist (61 checks verdes hoy; los nuevos checks nacen PENDING needsFiles-gated en Wave 0, suite JAMÁS roja)
- `.planning/references/calzonie/98.css` — referencia verbatim del bevel XP (para el player chico)
- `.planning/references/p5-portfolio/` — referencia estética P5 (flechas punk, SFX de navegación select.mp3 como INSPIRACIÓN de comportamiento, jamás copiar el archivo)

</canonical_refs>

<specifics>
## Specific Ideas

- oEmbed del track: `open.spotify.com/oembed?url=track/ID` → `title` + `thumbnail_url` (carátula del álbum). El primer track de la playlist es la canción inicial del embed (track[0]) — precargar su metadata al boot post-gate. Cada loadUri de shuffle conoce SU track → actualizar nombre+carátula en cada cambio.
- Verificar en el bridge real (window.__punkIframeApi / e464acc) si playback_started/playback_update traen metadata de track; si existe, usarla; si no, el approach oEmbed-predictivo cubre todo.
- Flechas punk: fijas a los lados de la pantalla (left/right), estética P5 (diagonales/cortes), navegación de slider con SFX al cambiar.
- "continuar →" al FINAL de cada texto — avance explícito además de las flechas.
- Player chico estilo ventana XP chica (bevel 98.css), tipografías y carátula escaladas down.
- SFX sintetizado WebAudio (oscilador/envolvente) o data-URI — respetar autoplay: solo tras el gate; considerar toggle de sonido (reduced-motion no silencia audio).

</specifics>

<deferred>
## Deferred Ideas

None — idea-v4.md cubre el alcance de la fase (los 8 requerimientos son todos deliverables v4).

</deferred>

---

*Phase: 03-layout-full-screen-player-chico-con-track-real-navegacion-flechas-sfx-stickers-sin-overlap-idea-v4*
*Context gathered: 2026-12-23 via PRD Express Path (idea-v4.md)*
