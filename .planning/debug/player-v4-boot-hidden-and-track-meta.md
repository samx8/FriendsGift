# Debug: Player V4 boot — is-boot-hidden + metadata de track[0]

**Status:** RESOLVED COMPLETO — 4 fixes commiteados (BUG-2 boot-meta, offline honesto, reveal-banda por decisión del usuario, overlap z)
**Started / closed:** 2026-12-23
**Goal:** find_and_fix
**Suite final:** 74 ok · 0 pendientes · 0 fallas (×2: build fresco + node directo) — era 71: +1 v4track:bootmeta, +1 v4boot:offline-honesto, +1 v4z:player-arrows, y v4hide:postgate evolucionado a v4hide:reveal-banda

## Síntomas (pre-cargados por el orquestador)

### BUG 1 — player visible/activo al cargar la página
- **Esperado:** player card y audio OCULTOS hasta post-gate ("toca para escuchar")
- **Reportado:** al cargar, el player card y/o audio arrancan visibles/activos
- **Suspicacias del orquestador:** clase removida en boot · especificidad CSS · localStorage (punk:v1:player / playerPos) · gate persistido auto-reproduce

### BUG 2 — carátula/nombre muestran la PLAYLIST, no track[0]
- **Esperado:** boot muestra carátula+nombre de track[0] de playlist-tracks.json (oEmbed-predictivo)
- **Reportado:** muestra carátula/nombre de la PLAYLIST

---

## BUG 1 — hipótesis → experimentos → hallazgos → causa raíz

### Hipótesis (de las sospechas + lectura de código)
1. H1: algo remueve `is-boot-hidden` durante el boot.
2. H2: una regla CSS de última capa (v4.css/uiux/responsive) pisa `.player-layer.is-boot-hidden .player-panel`.
3. H3: localStorage (punk:v1:player / playerPos) sobrescribe el ocultamiento.
4. H4: el gate persistido de una sesión anterior auto-reproduce (autoplay sin gesto).

### Experimentos (headless Chrome real vía CDP, Node 24 — scripts en Temp/punk-debug/)
| # | Escenario | Resultado |
|---|-----------|-----------|
| T0-A | http fresh, antes del gate | gate opaco rgb(13,13,13) full-screen z100 ✓ · panel opacity:0/visibility:hidden ✓ · clase intacta |
| A0 | http fresh, **12s SIN click** | clase intacta a los 12s · playpause "▶" · progreso 0 · **cero mensajes del bridge (no autoplay)** |
| B | localStorage realista 2ª visita (player/playerPos/playlists=default) + click | idéntico a A: oculto pre-gate, visible post-gate, música arranca |
| C | localStorage con playlist activa ≠ default | oculto pre-gate igual (BUG 1 no reproduce) |
| D | **file://** (superficie real de entrega, doble click dist/index.html) | oculto pre-gate ✓… **pero: `body.player-offline` falso + música sonando a la vez** |
| A-final/D-final | re-check post-fix | sin regresión; en file:// `player-ready` llega y limpia player-offline ✓ |

**Screenshot T0 (boot-pre-gate.png):** la pantalla muestra SOLO el gate — ni ventana XP ni barrita ♪.

### Eliminación de hipótesis
- H1 (clase removida en boot): **falsa** — grep completo de `classList` en src/ + observación viva a los 12s: solo gate.js la quita y SOLO en el click.
- H2 (especificidad CSS): **falsa** — la regla `.player-layer.is-boot-hidden .player-panel { opacity:0; visibility:hidden; pointer-events:none }` gana; ninguna capa posterior (v4.css es la última) declara opacity/visibility sobre .player-panel.
- H3 (localStorage): **falsa** — escenario B: el estado persistido no toca `is-boot-hidden` (collapse.js la agrega SIEMPRE, el storage solo decide `is-collapsed`).
- H4 (autoplay sin gesto): **imposible desde el código** — A0 corrió con `--autoplay-policy=no-user-gesture-required` (autoplay PERMITIDO) y el embed NO arrancó solo en 12s (cero mensajes del bridge, "▶", progreso 0). El único `play()` del código es el click del gate (requestPlay/pendingPlay). **El audio no puede arrancar sin el gesto.**
- Barrera estructural: el gate es HTML estático con CSS crítico inline (`#welcome-gate` fixed inset-0 z100 opaco) — **en NINGÚN build v1→v4 el player puede verse "al cargar la página"**.

### Hallazgo real (evidencia viva, escenario D — file://)
**El fallback offline de 8s MIENTE cuando el boot es lento:** `playerLayer.js` agrega `player-offline` si `ready` no llegó en 8s; bajo file:// el 'ready' del SDK tardó >8s → banner "sin conexión pa la música 🎸" **CON música sonando** y `body.player-offline .player-card` con la card oculta. La clase jamás se limpiaba (ni siquiera cuando `ready` llegaba después). Es un bug real DENTRO de la familia boot del BUG 1 y degrada exactamente esa experiencia.

### Causa raíz BUG 1
**No reproducible desde el código actual** (7 escenarios vivos + screenshot + bridge capturado): el síntoma literal "player card y/o audio visibles/activos al cargar la página" es incompatible con el gate opaco fullscreen + el fallback de autoplay imposible. Dos explicaciones compatibles con el reporte del usuario:
1. **Build stale en el dispositivo** (SW precache o dist viejo): la letra del reporte = VERBATIM el feedback del 23/12 (idea-v4.md req 5 y 7) que MOTIVÓ v4 — y el build v3 (verificado en git: `e22038b~1`) NO tenía `is-boot-hidden` ni boot-meta de track.
2. **Ventana post-gate**: el player aparece en el MISMO gesto del gate (por diseño del plan 03-02) pero la música tarda 2-3s en ser audible (isBuffering=true observado) — "apareció antes de que la música arrancara".
**Fix aplicado (adyacente, con evidencia):** `ready` ahora limpia `player-offline` (commit 789b24c) — el banner falso y la card oculta con música sonando quedan imposibles. Los checks `v4hide:postgate` (existente) + `v4boot:offline-honesto` (nuevo) cubren la mecánica.
**Decisión de diseño para el usuario (NO cambiada sin confirmación):** si el requisito real es "el player aparece cuando la música SUENA (playback_started)" y no "en el click del gate", es un cambio de trigger en gate.js/playerLayer — ver "Pendiente de confirmación".

---

## BUG 2 — hipótesis → experimentos → causa raíz → fix

### Hipótesis
1. H1: el oEmbed del track falla silenciosamente → fallback playlist.
2. H2: el JSON de tracks no disponible al boot.
3. H3: el código renderiza la playlist primero y nunca reemplaza.
4. H4: normalizePlaylistId/uriDeTrack del track URI falla.
5. H5 (nueva, surgida del evidence): **el bridge reporta la ENTIDAD playlist como playingURI** → cargarMeta pisa la meta del track con la de la playlist.

### Experimentos
| # | Experimento | Resultado |
|---|-------------|-----------|
| E1 | oEmbed real vía Node: `spotify:track:7iXP6euYfDfeiD36vQlfnn` | 200 → "Brutal Love" + thumbnail del álbum (H1/H4 falsas para el track) |
| E2 | JSON del sync | array de 100 IDs de 22 chars — track[0] válido; import estático inlineado en dist (H2 falsa) |
| E3 | Bridge capturado EN VIVO (spy de window messages, http + file://) | `playback_started {playingURI:"spotify:track:7iXP6euYfDfeiD36vQlfnn"}` — **el bridge de ESTE entorno reporta TRACK**; la card queda "Brutal Love" ✓ |
| E4 | Fin de preview (30s): auto-advance observado t=35s | playingURI→track[1], card→"Nude" automáticamente ✓ (pipeline oEmbed-por-track completo) |
| E5 | localStorage playlist ≠ default (C) | el embed de esa playlist ni siquiera llega a ready; card conserva track[0] default |
| E6 | **Experimento F (módulo puro en Node, controller fake + fetch stub)** | **BUG 2 REPRODUCIDO: playback_started(playingURI='spotify:playlist:3ire…') → la card muestra "𝕸𝖎𝖒𝖒𝖆 𝖇𝖊𝖝𝖙 𝖘𝖔𝖚𝖓𝖉𝖙𝖗𝖆𝖈𝖐" + carátula de la playlist** |

### Causa raíz BUG 2 (confirmada por experimento F)
El bloque de boot de `playerCard.js` mostraba track[0] (oEmbed-predictivo ✓) pero **no marcaba su URI como la meta vigente** (`ultimaUri` quedaba null): el primer `playback_started/playback_update` ganaba SIEMPRE. Cuando el bridge reporta la **entidad playlist** (variante real del bridge — el SDK se sirve vivo y su semántica puede variar por versión/estado de reproducción; el usuario la experimentó, este entorno no), `cargarMeta('spotify:playlist:…')` pisaba la meta del tema con la de la playlist. La meta de la playlist solo puede llegar a la card por ese camino — y era el único sin protección.

### Fix (commit 7ec8b39 — mínimo, golden-rules intactas)
1. `playerLayer.js`: la entidad de boot viaja a la card → `initPlayerCard(EmbedController, playlistUriActual)`.
2. `playerCard.js`: guard de entidad en `cargarMeta` — `if (uri === uriPlaylistBoot && metaBootReal) return;` (la playlist del boot no pisa la meta REAL de track[0]; si el oEmbed del boot FALLÓ, la playlist es el fallback honesto).
3. Cierre de la carrera del boot: `ultimaUri = uriInicial` ANTES de la promesa + guard stale `ultimaUri !== uriInicial`.
4. Lo que SÍ sigue actualizando (verificado en experimento F post-fix 5/5 + E4 vivo): auto-advance a track[1], shuffle ⚄ (track URI), playlist cargada por el usuario (otra entidad ≠ boot).

### Evidencia post-fix
- Experimento F-fix: boot→"Brutal Love" ✓ · ENTIDAD playlist NO pisa ✓ · track[1] SÍ actualiza ✓ · sin red→fallback punk/playlist honesto ✓ (proceso fresco).
- Suite: `v4track:bootmeta` (nuevo, 6 asserts) ✅ · 73·0·0 ×2 (npm run validate con build fresco + node directo).
- Vivo (A-final/D-final): title "Brutal Love" + carátula del álbum en http y file://.

---

## Commits
- `7ec8b39` fix(03-02): BUG-2 boot-meta — guard de entidad + carrera cerrada + check v4track:bootmeta (72·0·0 en la frontera)
- `789b24c` fix(03-02): boot honesto — ready limpia player-offline + check v4boot:offline-honesto (73·0·0 en la frontera)
- `cb4169f` feat(03-02): reveal-banda — decisión del usuario aplicada (73·0·0 en la frontera, verificado 11/11 en vivo)
- `c4019f5` fix(03-02): overlap z + host click-through + check v4z:player-arrows (74·0·0 en la frontera)
- build/docs: dist fresco + este reporte (suite doble-verificada antes del build commit)

## Pendiente de confirmación del usuario → RESUELTO (2026-12-23, decisión recibida)

1. **✅ Trigger del reveal — DECIDIDO Y APLICADO (commit `cb4169f`):** el player aparece con la **PRIMERA llegada a la vista banda sonora** (ni gate ni playback_started). Implementación: flag persistido `punk:v1:playerRevealed` (collapse.js `revelarBanda()`, idempotente, solo escribe en el flip) + trigger DOM-derived vigente en slider.js (`current === spotifyPos && prev !== spotifyPos`) + gate.js YA no revela (solo `requestPlay`) + card y ♪ también ocultas hasta el reveal (regla `is-boot-hidden` para card/toggle DESPUÉS del bloque embed-hidden — gana por cascada). Verificado en vivo **11/11** (2 sesiones CDP: sesión 1 oculto hasta banda → flag persistido → permanece en los demás sliders; sesión 2 boot sin is-boot-hidden → visible post-gate). Check evolucionado: `v4hide:postgate` → `v4hide:reveal-banda`.
2. **✅ Overlap #nav-arrows vs player — APLICADO (commit `c4019f5`):** la ventana flotante queda POR ENCIMA de la nav (`.player-layer` z-65 > nav/arrows z-60, bajo wipe/overlay z-90 y banner z-70) + el HOST (franja fija full-height) NO captura clicks (`pointer-events:none` en el host; `auto` re-habilitado en `.player-panel` y `.player-toggle`) — el strip vacío deja pasar navegación/contenido (móvil incluido: sin esto, el strip taparía #view-nav). Evidencia: hit-testing en vivo (overlap → IFRAME/panel = ventana gana; host vacío → pasa al body; flecha derecha + dots alcanzables) + screenshot `zorder-post-fix.png`. Check nuevo `v4z:player-arrows` (74 checks).
   - Nota técnica del drag sintético: el drag por CDP no mueve la ventana TAMPOCO en el dist viejo (limitación de `setPointerCapture` con input sintético headless — probado contra el dist de `d06cb03`), NO es regresión del pointer-events; el `pointerdown` llega al handle en el build nuevo. El drag real (input del OS) queda como verificación de dispositivo (ya era pending-human desde v3).
3. **Re-test en el dispositivo:** con dist fresco el flujo nuevo: gate → música → navegar → al llegar a "LA BANDA SONORA" aparece la ventana por primera vez (para siempre, persistido). Si persistieran síntomas viejos, pedir: navegador/OS, file:// o PWA, localStorage `punk:v1:playlists` + `punk:v1:playerRevealed`, errores de consola.
4. Fuera de alcance restante (sin tocar): oEmbed de playlists intermitentemente CORS-bloqueado ('37i9…' — banda degrada al ID crudo, constraint documentada desde v2).
