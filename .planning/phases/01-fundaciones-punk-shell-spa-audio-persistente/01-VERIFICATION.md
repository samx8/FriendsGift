---
phase: 01-fundaciones-punk-shell-spa-audio-persistente
verified: 2026-12-21T17:05:00Z
status: human_needed
score: 18/19 must-haves verificados (1 pendiente de verificación humana en dispositivo)
gaps: []
human_verification:
  - test: "Paso 1 UAT — Abrir dist/index.html con DOBLE CLICK (file://, no dev server)"
    expected: "Primer paint NEGRO con el gate, sin flash blanco; grano de ruido y títulos punk visibles tras el gate"
    why_human: "Requiere navegador real en el dispositivo de entrega; no ejecutable en entorno headless"
  - test: "Pasos 2-3 UAT — Click en 'TOCÁ PARA ABRIR TU REGALO' (y edge de red lenta con Slow 3G)"
    expected: "El gate sale con animación y el embed 352px suena la playlist default mostrando PORTADA + track/artista + controles (MUS-01, MUS-07); con red lenta, suena al terminar de cargar sin segundo click (pendingPlay)"
    why_human: "Audio real y contenido visual del iframe de Spotify; no automatizable"
  - test: "Pasos 4-5 UAT — Con música sonando, click NEXT 5+ veces y colapsar/reabrir con ♪"
    expected: "Audio SIN interrupción; DevTools Elements: UN solo iframe dentro de .player-layer, mismo nodo toda la navegación (MUS-05)"
    why_human: "Test de humo de audio en navegador real; la garantía estructural ya está verificada por código"
  - test: "Paso 6 UAT — Colapsar el player y recargar (F5)"
    expected: "SIGUE colapsado (barra vertical izquierda); click en la barra reabre el panel (MUS-06)"
    why_human: "Estado visual + localStorage en navegador real"
  - test: "Pasos 7-10 UAT — Pegar URL de otra playlist pública, ensuciar punk:v1:playlists con basura + F5, click 'volver a la default', pegar URL inválida"
    expected: "Suena la nueva playlist y persiste tras F5; con basura bootea igual y vuelve a la default; reset vuelve a la default; URL inválida → mensaje inline sin romper (MUS-03/MUS-04)"
    why_human: "Persistencia y playback en navegador real (la lógica ya está cubierta por unit tests en verde)"
  - test: "Paso 11 UAT — Repetir el paso 2 desde dist/index.html por doble click (riesgo de entrega)"
    expected: "El embed carga igual que en dev; si falla, plan B documentado: npx serve dist (input de decisión para Phase 4)"
    why_human: "Comportamiento del iframe HTTPS bajo file:// en el dispositivo real; riesgo de entrega conocido"
---

# Phase 1: Fundaciones Punk — Shell SPA + Audio Persistente — Verificación

**Goal de la fase:** El regalo existe y suena: SPA de un solo HTML que abre por doble click con identidad punk base, y música de Spotify persistente que no se corta al navegar, con playlist default editable y selector de playlists con persistencia.
**Verificado:** 2026-12-21T17:05:00Z
**Status:** `human_needed` — todo lo automatizable está VERDE; quedan los pasos genuinamente manuales de navegador/dispositivo (documentados en 01-04-UAT.md, checkpoint auto-aprobado según política de auto mode).
**Re-verificación:** No — verificación inicial (no existía VERIFICATION.md previo).

## Metodología

Verificación goal-backward contra el código REAL (no contra los claims de los SUMMARY): lectura completa de `index.html`, `src/**` (10 archivos), `scripts/validate.mjs`, `vite.config.js`, `package.json`, `.gitignore` e inspección del `dist/index.html` construido. Ejecución de la suite dos veces (`node scripts/validate.mjs` quick + `npm run validate` con build fresco) MÁS re-chequeo independiente de cada invariante con grep propio (sin confiar en el validador): 1 `createController(`, 0 `.destroy(`/`import(`/`appendChild(`/`removeChild(`/`innerHTML` en `src/**/*.js`, `localStorage` solo en `storage.js`, 0 literales hex en `shell.css`/`player.css`, 0 imágenes en `src/`, dist de un solo archivo.

---

## Checklist de Must-Haves (3 niveles: existe → substantivo → wired)

### Plan 01-01 — Wave 0: scaffold + validate (MUS-02)

| # | Must-Have (truth) | Status | Evidencia |
|---|-------------------|--------|-----------|
| 1 | `node scripts/validate.mjs` corre <5s y exit 0 | ✓ VERIFIED | Ejecutado 2×: `VALIDACIÓN: 13 ok · 0 pendientes · 0 fallas`, exit 0 |
| 2 | `npm run validate` produce UN único dist/index.html sin .js/.css sueltos | ✓ VERIFIED | Build fresco: `dist/index.html` 12,236 bytes; `Get-ChildItem dist -Recurse -Include *.js,*.css` → 0 |
| 3 | `DEFAULT_PLAYLIST_URL` exportada, editable, comentario prominente "PEGÁ ACÁ" | ✓ VERIFIED | `src/config.js:2-6` — bloque ⚠⚠⚠ PEGÁ ACÁ + `export const` con URL pública de dev |
| 4 | index.html con estructura R1/R2: `#welcome-gate`, `#view-container`, `.player-layer` HERMANO posterior | ✓ VERIFIED | `index.html:31/38/64` — aside después de `</main>` (línea 55); check mus05 lo aserta y grep propio confirma |

**Artefactos:** `package.json` ✓ (scripts dev/build/validate + vite ^8.4.5 + singlefile ^2.3.4) · `vite.config.js` ✓ (`base: './'` + `viteSingleFile()`) · `scripts/validate.mjs` ✓ (13 checks reales, cero dependencias) · `index.html` ✓ (`embed-iframe`, script iframe-api, `<style>` crítico `#0d0d0d`) · `src/config.js` ✓ · `src/main.js` ✓ (boot completo final) · `.gitignore` ✓ (`node_modules/`, `dist/`)

**Key links:** `index.html` → `/src/main.js` vía `type="module"` ✓ WIRED (línea 83) · `vite.config.js` → viteSingleFile ✓ WIRED · `validate.mjs` → todos los artefactos ✓ WIRED (0 PENDING = todos los needsFiles existen)

### Plan 01-02 — Wave 1: módulos de música (MUS-03/04/05)

| # | Must-Have (truth) | Status | Evidencia |
|---|-------------------|--------|-----------|
| 1 | URL pegada (?si=, /intl-es/, URI, ID desnudo) → ID 22 chars ANTES de cargar; spotify.link → rechazo | ✓ VERIFIED | `normalize.js:4-18` regex exacta; 10 asserts unit de `mus03:normalize` en verde (incluye 21-chars→null, vacío, null, spotify.link→null) |
| 2 | Playlist guardada en `punk:v1:playlists`; JSON corrupto/activeId inválido al boot → fallback + clave corregida | ✓ VERIFIED | `service.js:17-35` (`initPlaylistState` re-escribe la clave); `mus04:storage-service` en verde: mock cubre corrupto→fallback, QuotaExceeded→false, dedupe, reset |
| 3 | `resetToDefault()` vuelve a la default derivada de DEFAULT_PLAYLIST_URL | ✓ VERIFIED | `service.js:50-55`; assert `trasReset.activeId === st.defaultId` en verde; botón `#playlist-reset` cableado en `main.js:35` |
| 4 | EXACTAMENTE 1 `createController`, 0 destroy/import(/appendChild/removeChild/innerHTML; `#embed-iframe` fuera de `#view-container` | ✓ VERIFIED | Grep propio sobre src/**: 1 y 0 en todo; `playerLayer.js:47` único call site con guard `iniciado`; hermanos confirmados en HTML |
| 5 | Click del gate antes de `ready` → encolado (pendingPlay) y ejecuta en ready; sin embed en 8s → player-offline | ✓ VERIFIED | `playerLayer.js:5-10,40-44,51-54` (colas pendingPlay/pendingLoad + timeout 8000 + `.player-offline`) |

**Artefactos:** `normalize.js` ✓ (exporta `normalizePlaylistId` + `playlistUri`, puro, importable en Node) · `storage.js` ✓ (facade única punk:v1, try/catch total) · `service.js` ✓ (exporta los 3, `requestLoad` presente) · `playerLayer.js` ✓ (exporta los 4, `loadEntity` presente) · `player.css` ✓ (`.player-layer` fijo, panel 380px, slot 352px)

**Key links:** `service.js` → `requestLoad(playlistUri(id))` ✓ WIRED (`service.js:45`) · `playerLayer.js` → `getElementById('embed-iframe')` ✓ WIRED (`playerLayer.js:36`) · `storage.js` → localStorage con `punk:v1` ✓ WIRED (grep: solo storage.js toca localStorage) · `main.js` → `initPlayerLayer` ✓ WIRED (`main.js:14-16`: initPlaylistState → initPlayerLayer(playlistUri(activeId)))

### Plan 01-03 — Wave 2: gate + colapso + vistas (MUS-06/07)

| # | Must-Have (truth) | Status | Evidencia |
|---|-------------------|--------|-----------|
| 1 | Gate aparece en CADA carga; click → requestPlay() + `.is-leaving` + remove tras 320ms | ✓ VERIFIED | `index.html:31` estático (fuera de JS) + `gate.js:8-12` (`{once:true}`, requestPlay, is-leaving, setTimeout 320) |
| 2 | Click antes de ready → pendingPlay ejecuta en ready | ✓ VERIFIED | `gate.js:9` → `requestPlay()` → `playerLayer.js:51-54` (encola si !readyFired; `playerLayer.js:43` lo ejecuta) |
| 3 | Colapso a barra vertical (~36px) solo-CSS; nodo JAMÁS desmontado (transform/opacity/pointer-events) | ✓ VERIFIED | `player.css:26-41` (`.is-collapsed` → translateX(-110%)/opacity:0/pointer-events:none; toggle `writing-mode: vertical-rl`); collapse.js solo `classList.toggle` — grep propio: 0 removeChild/reparent en src |
| 4 | Estado colapsado persiste en `punk:v1:player` y se aplica al boot ANTES de quitar el gate | ✓ VERIFIED | `collapse.js:16-17` (load + coerce de tipos) — `main.js:17-22` orden: initCollapse() línea 18 ANTES de initGate() línea 22 |
| 5 | 4 vistas placeholder alternan con prev/next y contador 'N/4' SIN tocar `.player-layer` | ✓ VERIFIED | `index.html:39-54` (4 secciones, 2..4 hidden) + `placeholder.js:13-21` (toggle hidden + textContent circular); grep: placeholder.js no referencia player-layer |

**Artefactos:** `gate.js` ✓ · `collapse.js` ✓ · `shell.css` ✓ (`is-leaving` con transition solo transform/opacity) · `placeholder.js` ✓ (exporta `initViews`, `nav-counter` presente)

**Key links:** `gate.js` → `requestPlay` ✓ WIRED · `collapse.js` → clave `'player'` (punk:v1:player) ✓ WIRED (load al boot + save en cada toggle) · `placeholder.js` → `.view`/`#view-nav` vía `hidden` ✓ WIRED · `main.js` → `initCollapse()` antes de `initGate()` ✓ WIRED (orden de boot verificable en líneas 14-22)

### Plan 01-04 — Wave 3: estética + build file:// + checkpoint (EST-01/02/04/05/06, MUS-01)

| # | Must-Have (truth) | Status | Evidencia |
|---|-------------------|--------|-----------|
| 1 | Paleta rojo/negro/gris en variables `:root` usadas vía `var()` en shell y player | ✓ VERIFIED | `tokens.css:2-10` (8 `--punk-*`); grep propio: 0 hex en shell.css/player.css (queda solo rgba de transparencia deliberada del toggle, decisión documentada; el `#0d0d0d` del `<style>` crítico es contrato del check mus07) |
| 2 | Texturas papel/cartón/ruido 100% CSS, estáticas, 0 assets de imagen en src/ | ✓ VERIFIED | `textures.css` — feTurbulence data-URI (`.noise`), repeating-linear-gradient (`.cardboard`), radial-gradient (`.paper`); listado de src/: solo .js/.css; aplicadas en index.html (noise ×5, cardboard en panel, paper en form) |
| 3 | 5 tipografías de Google Fonts con display=swap y APLICADAS (display rotando por vista, cuerpo Special Elite) | ✓ VERIFIED | `index.html:22` (5 familias + display=swap); `tokens.css:12-16` (5 `--font-*`); `shell.css:7-31` (gate Rubik Glitch; h2 por vista con var(--font-gd)/p5/alt + rotación ±1deg; body Special Elite) |
| 4 | dist/index.html abre por doble click sin flash blanco, embed 352px con portada+track+controles | ⚠ PARCIAL — parte automatizable ✓ / parte sensorial → humano | Automatizado ✓: single-file 12,236 bytes, JS+CSS inlineados (0 sueltos), `embed-iframe` presente, `<style>` crítico `#0d0d0d`, tokens/texturas/fuentes sobreviven el build (verificado sobre dist con Node: gate-text ✓, punk:v1 ✓, createController ×1 ✓). Pendiente humano: abrir por doble click en dispositivo real y VER portada/track/controles (MUS-01) |
| 5 | Los 5 criterios de éxito se verifican manualmente uno a uno y quedan aprobados por el usuario | → HUMAN | Checkpoint 01-04 auto-aprobado en auto mode (política `workflow._auto_chain_active=true`); los 11 pasos del checklist quedaron registrados en 01-04-UAT.md como `pending-human-device-test` — es exactamente el contenido de la sección human_verification de este informe |

**Artefactos:** `tokens.css` ✓ · `textures.css` ✓ · `dist/index.html` ✓ (12,236 bytes, build fresco de esta verificación)

**Key links:** `main.js` → `import './styles/tokens.css'` PRIMERO ✓ WIRED (`main.js:1`, orden cascada tokens→textures→shell→player) · `index.html` → Google Fonts css2 ✓ WIRED · `shell.css`/`player.css` → `var(--punk-*)`/`var(--font-*)` ✓ WIRED (grep: 0 hex restantes en ambos)

---

## Cobertura de Requisitos (trazabilidad)

Los 12 requisitos de la fase, cross-check PLAN frontmatter ↔ REQUIREMENTS.md ↔ ROADMAP:

| Requisito | Plan origen | Descripción (REQUIREMENTS.md) | Status | Evidencia |
|-----------|-------------|-------------------------------|--------|-----------|
| MUS-01 | 01-04 | Embed Spotify con portada, track/artista y controles (352px) | ✓ código / ? visual | `playerLayer.js:37` options 352×352 + `player.css:4-5` slot 352px; el CONTENIDO visual del iframe (portada/título/controles) requiere navegador → UAT pasos 2/11 |
| MUS-02 | 01-01 | Constante editable `DEFAULT_PLAYLIST_URL` en config | ✓ SATISFIED | `src/config.js` + check mus02 + comentario PEGÁ ACÁ |
| MUS-03 | 01-02 | Pegar URL → extrae/valida ID antes de cargar | ✓ SATISFIED | `normalize.js` + 10 asserts unit en verde |
| MUS-04 | 01-02 | Playlist guardada en localStorage + fallback automático + botón volver a default | ✓ SATISFIED | `storage.js` + `service.js` + asserts de corrupto/fallback/re-escritura/dedupe/reset en verde |
| MUS-05 | 01-02 | Música sigue sonando al cambiar de slider (un createController, nunca remount) | ✓ estructural / ? audio | Garantía POR ESTRUCTURA verificada (1 call site, iframe raíz hermano, loadEntity sin recrear); el test de humo con audio real → UAT paso 4 |
| MUS-06 | 01-03 | Colapso vertical compacto + reabrir + persiste en localStorage | ✓ estructural / ? visual | `.is-collapsed` solo-CSS + `punk:v1:player` + coerce; prueba visual/F5 → UAT paso 6 |
| MUS-07 | 01-03 | "Toca para escuchar" al cargar (primer play = gesto) | ✓ SATISFIED | Gate estático en cada carga + requestPlay + pendingPlay para click-antes-de-ready |
| EST-01 | 01-04 | Paleta rojo/negro/gris vía variables CSS | ✓ SATISFIED | tokens.css 8 vars + grep 0 hex en shell/player |
| EST-02 | 01-04 | Texturas papel/cartón/ruido livianas sin assets | ✓ SATISFIED | textures.css 3 técnicas 100% CSS + 0 imágenes en src/ |
| EST-04 | 01-04 | Tipografía display estilo Green Day (Permanent Marker/Sedgwick) | ✓ SATISFIED | Cargadas en index.html:22 + `--font-gd`/`--font-gd-alt` aplicadas (vista 1 y 3) |
| EST-05 | 01-04 | Tipografía display estilo Persona 5 (Rubik Glitch/Distressed) | ✓ SATISFIED | `--font-p5`/`--font-p5-alt` aplicadas (gate, vistas 2 y 4) |
| EST-06 | 01-04 | Tipografía de cuerpo Special Elite | ✓ SATISFIED | `--font-body` en vistas/p/nav + inline crítico del HTML |

**Requisitos huerfanos:** 0 — ROADMAP mapea a Phase 1 exactamente MUS-01..07 + EST-01/02/04/05/06 (12); los 4 PLANs declaran en frontmatter precisamente esos 12 (01: MUS-02 · 02: MUS-03/04/05 · 03: MUS-06/07 · 04: EST-01/02/04/05/06 + MUS-01); REQUIREMENTS.md Traceability los tiene a los 12 como Phase 1/Complete. Cobertura 12/12, sin duplicados ni pendientes sin claim.

**Criterios de éxito del ROADMAP (5):** #1 → automatizable ✓ (single-file + estética inlineada) salvo el doble click físico (humano) · #2 → ✓ código, audio/visual humano · #3 → ✓ estructural, audio humano · #4 → ✓ estructural, visual humano · #5 → ✓ verificado a nivel unit (set/persist/corrupt→fallback/reset), navegador humano.

---

## Anti-Patterns

Barrido sobre los archivos de la fase (TODO/FIXME/XXX/HACK/placeholder/coming soon/not-implemented/return null/handlers vacíos):

| Archivo | Línea | Patrón | Severidad | Impacto |
|---------|-------|--------|-----------|---------|
| `src/views/placeholder.js` | 1 | "placeholder" | ℹ️ Info | Intencional: las vistas placeholder SON el entregable del plan 01-03 (escenario del test de humo); el contenido real es Phase 2 |
| `src/config.js` | 6 | "placeholder dev … REEMPLAZAR" | ℹ️ Info | Intencional y documentado (MUS-02): la playlist definitiva la provee el usuario; ya registrado como pendiente heredado para Phase 4 |
| `src/main.js`, `shell.css` | — | "placeholder" en comentarios | ℹ️ Info | Mismos comentarios descriptivos, sin código stub |

🛑 Blockers: 0 · ⚠️ Warnings: 0. Cero handlers vacíos, cero `return null` de rutas, cero endpoints sin implementar. Los SUMMARY no documentan ningún commit sin verificar: los 13 commits de features/docs del git log (6ea98a4…9de485a) existen y corresponden a las tareas declaradas.

## Verificación Humana Requerida

Los 11 pasos de **01-04-UAT.md** (agrupados en 6 pruebas arriba, sección `human_verification` del frontmatter). Resumen: doble click file:// sin flash blanco · audio real con playlist default (MUS-01: portada/track/controles) · test de humo play → NEXT×5 sin corte (MUS-05) · colapso + F5 (MUS-06) · selector con persistencia/basura→fallback/reset (MUS-03/04) · embed bajo file:// (riesgo de entrega, input de decisión para Phase 4). Cada paso tiene su resultado esperado escrito en la UAT; el paso 11 debe registrarse como decisión para Phase 4 (¿hace falta `npx serve dist`?).

Contexto conocido (no es gap): sin sesión de Spotify logueada suenan previews ~30s — expectativa válida, no bug.

## Resumen

**El goal de la fase está logrado en todo lo verificable sin navegador:** la SPA de un solo HTML existe (`dist/index.html`, JS+CSS inlineados, 0 archivos sueltos), la estructura R1/R2/R3 garantiza por construcción que el iframe nunca se desmonta (1 `createController` con guard, hermano raíz de `#view-container`, cambios de playlist vía `loadEntity`), la playlist default es editable (MUS-02), el selector normaliza/persiste/con-fallback (MUS-03/04 verificados a nivel unit incluyendo corrupción y quota), el gate convierte el bloqueo de autoplay en gesto (MUS-07), el colapso es solo-CSS con persistencia (MUS-06) y la identidad punk base está tokenizada y aplicada (EST-01/02/04/05/06, cero hex fuera de tokens, cero assets). Suite propia en verde 13/13 ×2 corridas + invariantes re-confirmados con grep independiente.

Lo único pendiente es **sensorial/dispositivo**: audio real, doble click físico y persistencia visual — exactamente los 11 pasos de 01-04-UAT.md, ya registrados como `pending-human-device-test` con el checkpoint auto-aprobado según la política de auto mode. Ningún gap automatable: `gaps: []`. Estado: **human_needed** (se aprueba en cadena según política; la checklist queda para el dispositivo real del usuario).

---

_Verificado: 2026-12-21T17:05:00Z_
_Verificador: Claude (gsd-verifier) — GLM_
_Fuentes: ROADMAP.md · REQUIREMENTS.md · 01-0{1,2,3,4}-PLAN.md (frontmatter must_haves) · 01-0{1,2,3,4}-SUMMARY.md · 01-04-UAT.md · 01-VALIDATION.md · código real (index.html, src/**, scripts/validate.mjs, dist/index.html) · git log (13 commits)_
