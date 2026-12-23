---
gsd_state_version: 1.0
milestone: v1.0
milestone_name: milestone
current_phase: Phase 5 (Fondos locales propios + stickers interactivos de personajes — idea v6) COMPLETA
current_plan: 5 (último — fase completa)
status: complete
stopped_at: "Phase 05 idea v6 COMPLETA: 5/5 planes, suite Nyquist 84·0·0 ×2 (node + build fresco), Mia VOBO + Zoe VOBO, verifier 7/7 must-haves (human_needed → sensorial en 05-05-UAT.md)"
last_updated: "2026-12-23T17:08:00.559Z"
last_activity: 2026-12-23
progress:
  total_phases: 5
  completed_phases: 5
  total_plans: 25
  completed_plans: 25
  percent: 100
---

# Project State

## Project Reference

See: .planning/PROJECT.md (updated 2026-12-21)

**Core value:** Que al abrir la pagina se sienta un regalo punk autentico: sliders navegables con estetica rojo/negro/gris, musica de Spotify que sigue sonando mientras se navega, y un tablero donde escribir y dibujar.
**Current focus:** FASE v6 COMPLETA (5/5 planes, subagent chain completa: researcher → VALIDATION → planner → plan-checker → 4 waves de ejecutores → Mia → Zoe → verifier → cierre): suite Nyquist 84 checks = 84 ok · 0 pendientes · 0 fallas (×2, node + build fresco), jamás roja en fronteras (81·0·0 → 82·0·0 → 82·2·0 → 82·2·0 → 83·1·0 → 84·0·0). V6-BG-LOCAL: la capa .banda-bg pinta ARCHIVOS LOCALES de public/img/bg con rutas relativas peladas (img/bg/dookie.jpg — Vite 8 las deja intactas con warning esperado y resuelven contra dist/index.html bajo file://, verificado con build experimental punta a punta en research) — mapeo LOCKED vista1=dookie, vista2=persona5, vista3=ok-computer, vista4=the-bends, vista5=SIN imagen vigente, vista6=in-rainbows (cambia vs Black Parade v5); 0 image-cdn- (reemplazo REAL, no override); precache PWA completo de public/img (globPatterns +jpg+webp, includeAssets prohibido Pitfall 7) — sw.js manifiesta las 12 entradas img/ y dist/img viaja commiteado; est02 sigue en 0 (los archivos viven en public/). V6-STICK: 5 stickers interactivos (billie=tr, kira=tl, chico-gafas=bl die-cut, chica-bate=mr, dallon=br) en capa .stkv-layer fixed z-40 (bajo flechas z-60 y player z-65), contenedor pointer-events none + stickers auto (patrón #nav-arrows), slots estáticos con clases/src EXACTAS del registro congelado stickerCore.js (Wave 0), die-cut CSS para chico-gafas (border 3px var(--punk-white) + radius + sombra + rotate), wiggle SOLO en :hover con rotate individual compositable + glitch is-glitch con translate individual + limpieza animationend/animationcancel, click → dispararSfx sistema v4 (0 AudioContext propio), responsive <768px oculta mr/tr y reduce a 84px, reduced-motion sin animaciones; namespace stkv aislado de est03 (13 stickers decorativos intactos). Mia VOBO SECURITY ✓ (0 critical/high en app; 4 moderate = cadena devDep v5 sin regresión; SAST 0 hits; 0 secrets) · Zoe VOBO ✓ (10/10 edge cases: prototype-pollution ids inertes, z 40<60<65<90, bytes dist===public). Sweep reglas de oro: 0 violaciones en 19 tokens. Checkpoint 05-05 auto-aprobado ⚡ (12 pasos sensoriales en 05-05-UAT.md como pending-human-device-test). Verifier: human_needed 7/7 must-haves (fondos offline reales, wiggle/glitch/die-cut percibidos, móvil 375px, PWA offline → dispositivo). Los 2 requirement IDs v6 Complete (V6-BG-LOCAL, V6-STICK). Fase 5 = última del roadmap actual (is_last_phase).

## Current Position

Current Phase: Phase 5 (Fondos locales propios + stickers interactivos de personajes — idea v6) COMPLETA
Total Plans in Phase: 5
Current Plan: 5 (último — fase completa)
Status: Phase complete — verifier 7/7 must-haves (human_needed), sensorial en 05-05-UAT.md (pending-human-device-test)
Last activity: 2026-12-23

Progress: [██████████] 100%

## Performance Metrics

**Velocity:**
- Total plans completed: 16
- Average duration: 3 min
- Total execution time: 47 min

**By Phase:**

| Phase | Plans | Total | Avg/Plan |
|-------|-------|-------|----------|
| Phase 01 | 4/4 | 14 min | 4 min |
| Phase 02 | 3/3 | 7 min | 2 min |
| Phase 03 | 3/3 | 7 min | 2 min |
| Phase 04 | 3/3 | 9 min | 3 min |
| Phase 01 v2 | 5/5 | 16 min | 3 min |
| Phase 05 v6 | 5/5 | 27 min | 5 min |

**Recent Trend:**
- Last 5 plans: 04-03 (4 min), 01-01v2 (3 min), 01-02v2 (4 min), 01-03v2 (2 min), 01-04v2 (3 min)
- Trend: —

**Plan metrics:**

| Plan | Duration | Tasks | Files |
|------|----------|-------|-------|
| Phase 01 P03 | 2 min | 3 tasks | 7 files |
| Phase 01 P04 | 5 min | 3 tasks | 7 files |
| Phase 02 P01 | 3 min | 3 tasks | 3 files |
| Phase 02 P02 | 2 min | 2 tasks | 5 files |
| Phase 02 P03 | 2 min | 3 tasks | 4 files |
| Phase 03 P01 | 2 min | 2 tasks | 2 files |
| Phase 03 P02 | 3 min | 3 tasks | 5 files |
| Phase 03 P03 | 3 min | 2 tasks | 4 files |
| Phase 04 P01 | 2 min | 2 tasks | 1 file |
| Phase 04 P02 | 3 min | 2 tasks | 3 files |
| Phase 04 P03 | 4 min | 3 tasks | 3 files |
| Phase 01v2 P01 | 3 min | 2 tasks | 1 file |
| Phase 01v2 P02 | 4 min | 3 tasks | 10 files |
| Phase 01v2 P03 | 2 min | 3 tasks | 7 files |
| Phase 01v2 P04 | 3 min | 2 tasks | 2 files |
| Phase 01v2 P05 | 4 min | 3 tasks | 4 files |

*Updated after each plan completion*
| Phase 03 P01 | 4 min | 2 tasks | 2 files |
| Phase 05 P05-01 | 4 min | 2 tasks | 2 files |
| Phase 05 P05-02 | 6 min | 2 tasks | 4 files |
| Phase 05 P05-03 | 6 min | 2 tasks | 3 files |
| Phase 05 P05-04 | 4 min | 1 tasks | 2 files |
| Phase 05 P05-05 | 7 min | 3 tasks | 3 files |

## Accumulated Context

### Decisions

Decisions are logged in PROJECT.md Key Decisions table.
Recent decisions affecting current work:

- [Roadmap]: Research sugeria 6 fases; comprimidas a 4 (granularidad coarse): Shell+Audio+Gestor de playlists fusionadas en Phase 1 (el riesgo arquitectonico se valida primero); estetica base (tokens/fuentes/texturas) adelantada a Phase 1; pulido decorativo (EST-03 stickers) + entrega real al final (Phase 4).
- [Stack, de research]: Vanilla HTML/CSS/JS + Vite 8.4.5 (`base: './'` + vite-plugin-singlefile), SIN React. Spotify via iFrame API (un solo `createController`, nunca destroy/remount). Reglas R1-R3 de ARCHITECTURE.md estructuran el roadmap.
- [Persistencia]: localStorage con facade unica, claves namespaced/versionadas, trazos vectoriales JSON (nunca dataURLs).
- [Phase 01]: Check build:dist de validate.mjs anclado en el prefijo '<script type="module"' — Vite 8 emite crossorigin en el script inlineado del dist (fix Rule 1 durante 01-01)
- [Phase 01]: npm run validate = vite build && node scripts/validate.mjs (build PRIMERO para validar dist fresco); corrida rapida: node scripts/validate.mjs
- [Phase 01]: Directorios src/styles|player|playlists|views creados vacios sin .gitkeep en 01-01; git los trackea al sumar archivos en planes 02-04
- [Phase 01]: Captura temprana de la iFrame API como stub <script> en <head> del index.html (window.__punkIframeApi) — resuelve la race async-script vs ES-module; mus05 sigue contando exactamente 1 definicion de onSpotifyIframeApiReady en src/
- [Phase 01]: setup() del playerLayer recibe la URI via variable de modulo playlistUriActual (options.uri) sin cambiar la firma publica de initPlayerLayer
- [Phase 01]: Modulos importables desde Node/validate.mjs: top-level 100% libre de window/document/storage (acceso solo dentro de funciones); cambiar playlist SIEMPRE requestLoad(uri) → loadEntity, jamas recrear el iframe
- [Phase 01]: Colapso del player = SOLO clase .is-collapsed en .player-layer (translateX/opacity/pointer-events); jamas display:none ni reparenting (el iframe vive) — estado en punk:v1:player con coerce de tipos
- [Phase 01]: Welcome Gate en CADA carga (el gesto no persiste): click unico {once:true} → requestPlay con cola pendingPlay; gate sale con .is-leaving (opacity/transform) y remove() a 320ms (permitido: no es el iframe)
- [Phase 01]: Boot de fase fijado: storage → player → initCollapse (persistido bajo el gate, sin FOUC) → initViews → initGate AL FINAL; vistas placeholder = HTML estatico + toggle hidden, el JS nunca genera DOM
- [Phase 01]: tokens.css :root = unica fuente de verdad de color/fuente (EST-01/04/05/06); shell/player migrados 100% a var(--punk-*)/var(--font-*); el style critico inline de index.html conserva #0d0d0d por contrato mus07
- [Phase 01]: Texturas 100% CSS estaticas (.noise feTurbulence data-URI + .cardboard repeating-gradient + .paper radial-gradient); .noise agrega position:relative al host para el ::after; gate conserva fixed por especificidad de ID
- [Phase 01]: Fuentes display varian por vista (.view[data-view=N] h2) con rotacion zine estatica +-1deg; jerarquia por tamano/rotacion/color, todas weight 400
- [Phase 01]: Checkpoint 01-04 auto-aprobado en auto mode: verificacion manual (audio/doble click/persistencia visual) queda en 01-04-UAT.md como pending-human-device-test para el dispositivo del usuario
- [Phase 02]: TDD RED/GREEN con needsFiles: RED = check slidercore:unit anclado PENDING (suite verde), GREEN = modulo puro. 2 commits atomicos (test a7daec8, feat baffce4)
- [Phase 02]: NAV-02/03/04/07 NO marcados completos: Wave 0 fija el contrato (unit + 7 checks PENDING); features de usuario las entrega 02-02/02-03 y ahi se hace mark-complete
- [Phase 02]: DEFAULT_PHOTOS = 6 entradas exactas data-URI SVG punk (offline-proof, cero assets, est02 sigue en verde) con comentario PEGÁ ACÁ TUS FOTOS, patron DEFAULT_PLAYLIST_URL
- [Phase 02]: Swap views:placeholder→views:slider EN LA MISMA tarea que el HTML APG (suite jamas roja: 14/7→13/8→17/4); el check nuevo exige MAS (5 vistas + dots + wiring slider.js)
- [Phase 02]: revealPlayer replica el contrato del toggle (una clase .is-collapsed + save persistente), no-op sin write de storage si ya visible, jamas auto-colapsa al salir del slide 5
- [Phase 02]: NAV-01..07 SIN mark-complete aun: views:slider/nav02/nav03/aria ya en verde pero nav04/05/06/07 siguen pendiendo slides.css (02-03); mark-complete al cerrar ese plan
- [Phase 02]: Tachon glitch en ::BEFORE (.noise::after = textura) y selector #view-nav > button para no estilar los dots nietos; cascada por orden de import (slides.css despues de shell.css)
- [Phase 02]: NAV-01..07 marked-complete al cerrar 02-03 con suite 21 ok - 0 pendientes - 0 fallas (anti false-completion: se marcan solo con checks en verde)
- [Phase 02]: Checkpoint 02-03 auto-aprobado en auto mode: checklist manual de 11 pasos en 02-03-UAT.md como pending-human-device-test (glitch sensorial, swipe real, guard de foco, audio con navegacion real)
- [Phase 03]: Modelo de trazos fijado como codigo testeado en Wave 0 (requisito literal del ROADMAP, ANTES del draw loop): { v: 1, strokes: [{ mode: brush|spray|eraser, color, size, density?, points: [[nx,ny]…] }] } normalizado 0..1; spray persiste dots EMITIDOS (replay determinista); eraser es un stroke mas (undo = replay en orden, jamas reordenar el output de coerceStrokes)
- [Phase 03]: clampSize con guard nullish PRIMERO (null/undefined→8 ANTES de Number(), que convertiría null en 0 y daría clamp 1); density SOLO en spray (clamp 5..50, default 24)
- [Phase 03]: GRAF-03/06/07/08/10 + NOTE-02/03/04 SIN mark-complete tras 03-01: Wave 0 fija el contrato (unit GREEN + 13 checks estaticos ⏭ PENDING incl. negativos toDataURL/confirm()/alpha:false y guard reveal:spotify-view); mark-complete al cerrar 03-02/03-03 (anti false-completion, patron 02-01)
- [Phase 03]: Swap 5→6 atómico en UN commit con el HTML (f2cfcee): views:slider + nav02:dots + aria:carousel fortalecidos a 6 EXACTO — suite jamás roja (22·13 en el borde de Task 1, mismo conteo que al arrancar)
- [Phase 03]: Trigger del revealPlayer derivado del DOM (findIndex de #playlist-form, spotifyPos=0 si no existe) — entrar al TABLERO ya no puede revelar el player (riesgo #1 de la fase eliminado; guard reveal:spotify-view ✅)
- [Phase 03]: initNotas nace COMPLETO en la misma tarea que boards.js (regla needsFiles: los checks notes:*/reveal corren al existir el archivo) — 12 checks ✅ al primer corrida; graf:canvas única ⏭ esperando boards.css de 03-03
- [Phase 03]: boards.css VERBATIM del plan (los valores son contrato: touch-action none ×1 en #board-canvas, aspect 16/10, scrim rgba excepción documentada, tape en ::BEFORE) + import cascada tras slides.css — 35/35 al primer corrida sin auto-fixes; GRAF/NOTE 14/14 marked-complete con suite en verde (anti false-completion levantado al cierre 03-03)
- [Phase 03]: Checkpoint 03-03 auto-aprobado en auto mode: verificación automatizada real registrada (35/35 + build 38.13 kB + invariants grep) y 16 pasos sensoriales en 03-03-UAT.md como pending-human-device-test (mismo patrón que 01-04/02-03)
- [Phase 04]: Wave 0 (4ta vez): est03:stickers + readme:gift + delivery:readme-dist nacen PENDING needsFiles-gated — suite 35·3·0 sin rojo; el contrato Nyquist de la fase se declara ANTES del artefacto
- [Phase 04]: Gate de est03:stickers ES stickers.css (index.html ya existe): 04-02 agrega PRIMERO el HTML y DESPUES el CSS — suite jamas roja; guard drawImage===0 sobre TODO src/ entra como defensa permanente canvas-taint (auditoria Mia)
- [Phase 04]: 04-02 ejecutado sin auto-fixes: 13 stickers HTML como spans aria-hidden con clases .st-* propias (diff solo adiciones +17, conteos exactos intactos) y stickers.css VERBATIM del plan (9 var(--punk-, 0 hex, 0 z-index, wobble transform-only) — est03:stickers ✅ al primer corrida tras Task 2 (36·2·0)
- [Phase 04]: stickers.css = ultima capa de cascada (import DESPUES de boards.css en main.js); stickers 'bottom' a 70px flotan SOBRE #view-nav; TABLEROS solo esquina superior (zona del canvas intocable); la 1 ocurrencia textual de 'z-index' en el comentario de cabecera es del verbatim del plan — declaraciones z-index: = 0 (assert c del check en verde)
- [Phase 04]: EST-03 sigue SIN mark-complete tras 04-02 (est03:stickers ya ✅): el requisito se cierra formalmente en 04-03 con LEEME + checkpoint UAT de entrega — instruccion explicita del orquestador (anti false-completion hasta el cierre de fase)
- [Phase 04]: LEEME del regalo vive en public/ y VIAJA a dist/ en cada build (Vite copia public/ as-is; delivery:readme-dist audita dist fresco) — jamas escribir directo en dist/ (emptyOutDir lo borra)
- [Phase 04]: EST-03 marked-complete SOLO con la suite 38/0/0 verificada dos veces (anti false-completion) — milestone v1.0 cerrado en lo automatizable: 34/34 requisitos v1 Complete; sensorial queda en 04-03-UAT.md (14 pasos pending-human-device-test)
- [Phase 04]: Checkpoint 04-03 auto-aprobado en auto mode: suite 38/38 + build fresco con dist/LEEME.md verificados en vivo por el agente; doble click file://, persistencia localStorage file:// (implementation-defined) y playback con sesion real quedan para el dispositivo del receptor
- [Phase 01 v2]: Wave 0 (patron del proyecto): el contrato de verificacion de la fase v2 se declara ANTES de que exista cualquier artefacto — 10 checks nuevos nacen PENDING needsFiles-gated sobre archivos de planes 01-02..01-05 (anti false-completion: ningun requirement se marca completo con check PENDING)
- [Phase 01 v2]: Los cuerpos de los 10 checks nuevos son CONTRATO verbatim para los planes 01-02..01-05: esos planes implementan los artefactos EXACTAMENTE para pasar sus checks al primer corrida (patron v1: boards.css verbatim = 35/35 sin auto-fixes)
- [Phase 01 v2]: Extensiones count-NEUTRO que pasan HOY: mus02:config afirma el ID exacto 3ireYkOVjK08uKwmUKOo8p de la playlist default (V2-PLST verificable, unico requirement con check OK en este plan) y build:dist con allowlist PWA (dist/sw.js + workbox-*.js) — aritmetica de suite sin cambios en 01-01: 38 ok · 10 pendientes · 0 fallas
- [Phase 01 v2]: build:dist blindado contra Pitfall 1 del research ANTES de instalar vite-plugin-pwa: cuando 01-02 instale el plugin, el build emitira sw.js/workbox sin poner la suite roja
- [Phase 01]: injectRegister: null + registro manual SW bajo guard de protocolo https/localhost/127.0.0.1 (el auto-inject del plugin lanza TypeError bajo file://) — El registro manual garantiza que el doble click file:// corra sin errores de consola de serviceWorker — constraint bloqueado del PRD (V2-PWA).
- [Phase 01]: TAREA ATOMICA del plugin PWA: npm install + vite.config.js + swRegister.js + import en main.js en UN solo commit — la suite jamas vio estado intermedio — Regla de oro del proyecto: aritmetica de suite jamas roja (39·9·0 tras T1 → 43·5·0 tras T2/T3).
- [Phase 01]: workbox globPatterns SIN js/css (singlefile ya los inlinó) y SIN includeAssets — precache limpio de 10 entries sin duplicados — Pitfall 7 del research: includeAssets ∩ globPatterns duplica entradas del precache; js/css sueltos ya no existen en dist/ tras el inlineo.
- [Phase 01]: Iconos punk PWA como script commiteado (encoder PNG node:zlib + CRC32 manual) — cero deps, regenerable, arte desde tokens.css — PRD pide "assets simples coherentes con la estetica rojo/negro (no imagenes externas)"; el generador npm agregaria devDep + paso de build.
- [Phase 01]: [Phase 01 v2]: Superficie REAL de la IFrame API en el card: SOLO listeners playback_started/playback_update + metodos togglePlay/restart — sweep del check player:card hace count===0 de track_changed/play_state/.next(/.previous(/setVolume( sobre TODO src/ (la premise track_changed del PRD era falsa, research la corrigio)
- [Phase 01]: [Phase 01 v2]: V2-EMBED con clase ORTOGONAL .embed-hidden sobre .player-layer (hecho de NAVEGACION) separada de .is-collapsed (intencion persistida) — toggle SIMETRICO classList.toggle('embed-hidden', !esSpotify) dentro de show(); slot y card COMPARTEN celda de grid y el swap es transform/opacity/visibility/pointer-events; JAMAS display:none (0 ocurrencias en player.css, el iframe vive)
- [Phase 01]: [Phase 01 v2]: Metadata de track NO existe en la IFrame API → playingURI → oEmbed publico (Pitfall 5: URI bare devuelve vacio, se transforma a URL completa) con fallback CARATULA_PUNK data-URI (patron punkFoto); trackMeta.js es modulo PURO con fetch inyectable (unit en Node, patron slidercore:unit); card con dedupe por URI porque playback_update dispara ~1/seg
- [Phase 01]: [Phase 01 v2]: responsive.css VERBATIM del plan = overrides quirúrgicos SOLO de los anchors verificados (misma especificidad, cascada después) — resp:responsive ✅ al primer corrida; 0 ocurrencias de touch-action en TODO el archivo: el canvas #board-canvas queda INTOCABLE (Pitfall 8) y el swipe/grafiti no se pelea con el scroll; cascada queda tokens>textures>player>shell>slides>boards>stickers>responsive>swRegister (responsive = penúltima capa, uiux.css será la última en 01-05)
- [Phase 01]: [Phase 01 v2]: Móvil ≤768px: margen del shell 440px→0 (el 360px entra sin overflow), player-panel 380px→300px, embed de 352px fijo a width 100% + aspect-ratio 1/1 (fluido), .view h2 clamp(1.4rem, 6vw, 2rem), touch targets ≥44px en #view-nav>button/.player-btn/.player-toggle (WCAG 2.5.5); ≤480px stickers de esquina (bottom 70→60px, font 10px, pointer-events/aria-hidden intactos); ≥768px #note-list a 2 col; tablet ≥769px SIN override (440px de margen entra); diff de main.js = SOLO la línea de import (boot intacto)
- [Phase 01]: uiux.css VERBATIM del plan (los valores son contrato): focus punk en los 8 grupos sin foco, hovers SOLO transform/opacity, opt-out reduced-motion - uiux:polish OK al primer corrida sin auto-fixes (patron boards.css/responsive.css)
- [Phase 01]: uiux.css = ULTIMA capa de la cascada (import entre responsive.css y swRegister.js); NO re-declara foco/hover existentes (inventario research como frontera); hover de .note-card pisa rotate(1deg) de las pares con scale (snap 1grado imperceptible); el gate NO es focusable (su click ES el gesto - micro-detalle en el h1)
- [Phase 01]: Task 2 = verificacion PURA con files vacio: suite 2x en modos distintos (node directo + npm run validate con build fresco) + sweep reglas de oro con git grep -F y try/catch (exit 1 = PASS) - 0 violaciones en 12 tokens; frontera de fase 48-0-0 cerrada en lo automatizable
- [Phase 01]: Checkpoint 01-05 auto-aprobado en auto mode: 6 pasos sensoriales (file://, responsive 375/768, player+embed, focus punk, PWA instalable) en 01-05-UAT.md como pending-human-device-test (patron v1: 01-04/02-03/03-03/04-03-UAT.md) - fase v2: 48/48 checks, 7/7 requirement IDs Complete
- [Phase 04 v5]: Root cause V5-NOTE: el HOST .player-layer transformado por drag.js es CONTAINING BLOCK de los position:fixed descendientes (spec CSS Transforms) — pinear la ♪ dentro del aside sería anclarla AL HOST (flotaría). Solución estructural: ♪ HERMANA del aside por EDICIÓN del HTML estático (collapse.js la encuentra igual con querySelector global), pin en v5.css (última capa), V4-HIDE por selector hermano adyacente (.player-layer.is-boot-hidden + .player-toggle)
- [Phase 04 v5]: V5-BG con patrón de swap propio (5 paneles grid-area 1/1 en capa .banda-bg fixed z-index -1 — pinta sobre el fondo del body, bajo TODO el contenido); URLs hardcodeadas en CSS tras curl 200 EN VIVO por el executor (hi-res 404 prohibida); vista5→null (canvas neutro); overlay oscuro SIEMPRE activo (offline la página queda levemente más oscura — decidido, no roto); bgCore.js puro testado en Wave 0 (contrato ANTES del artefacto)
- [Phase 04 v5]: 2 lecciones de gates needsFiles para la retrospectiva: (1) la aserción de pureza debe contar código SIN comentarios (patrón v4size, no texto crudo); (2) NO gatear un check sobre el archivo que crea OTRO plan distinto del que aporta el contenido (v5bg:urls gated en v5.css dio frontera roja transitoria en 04-03 — corregido a gate bg.js)
- [Phase 05]: Registro stickerCore CONGELADO como unica fuente de verdad (5 stickers: billie=tr, kira=tl, chico-gafas=bl+diecut, chica-bate=mr, dallon=br; OCULTOS_EN_MOBILE=mr+tr; Z_CAPA_STKV=40) - el HTML, el CSS y el wiring cruzan contra el registro (Wave 0 v6: contrato antes del artefacto; checks exact-string de v5 viajan atomicos en 05-02, jamas en Wave 0)
- [Phase 05]: Los fondos de .banda-bg son archivos LOCALES de public/img/bg con rutas relativas peladas (img/bg/dookie.jpg) y globPatterns PWA con jpg+webp - includeAssets prohibido (Pitfall 7); vista6=in-rainbows (LOCKED idea v6, cambia vs Black Parade v5) — Beneficio offline REAL bajo file:// (verificado con build experimental en research); los checks exact-string v5bg:urls y pwa:manifest-config viajaron atomicos con cada artefacto (swap 05-02 T1, precache T2) - suite 82-2-0 en ambas fronteras, jamas roja
- [Phase 05]: Wiggle con rotate individual y glitch con translate individual (propiedades CSS que COMPONEN con el transform de posicion) - sin saltos visuales al animar stickers rotados; namespace stkv-* aislado del sistema decorativo est03 — El wiggle/glitch que anima transform pisaria la rotacion base de las posiciones (bl/mr/diecut); las propiedades individuales rotate/translate se suman al transform - patron verificado en vivo; leccion v4size aplicada: conteo de display:none sin comentarios en el check
- [Phase 05]: El click de stickers REUTILIZA dispararSfx del sistema v4 (LAZY post-gate + toggle punk:v1:sfx) - 0 AudioContext propio; limpieza de is-glitch en animationend + animationcancel (patron slider.js) — Idea v6 LOCKED: SFX WebAudio sistema existente; duplicar WebAudio violaria la superficie unica del SFX y el toggle compartido; el gate cubre la pantalla al boot asi que los clicks de stickers son siempre post-gate
- [Phase 05]: Cierre v6: sweep 0 violaciones en 19 tokens (conteos de declaraciones SIN comentarios - 1 falso positivo de comentario detectado y re-verificado), LEEME v6 con nota honesta en el bullet v5 desactualizado, checkpoint UAT auto-aprobado con 12 pasos pending-human-device-test — Patron de cierre 6ta vez: doble corrida 84-0-0 x2 (node + build fresco) como frontera final; los tokens del sweep que matchean palabras de comentarios necesitan strip de comentarios (leccion ya registrada en v4/v5, aplicada al check v6stkv:layer en 05-03)

### Roadmap Evolution

- Phase 1 added: Responsive + PWA + rejigue UI/UX (idea v2) — fase de apertura del milestone post-v1.0 con los 7 requerimientos de .planning/idea-v2.md (responsive, tooling ampliado, PWA con constraint file://, polish UI/UX bordes/hovers/focus, embed Spotify solo en su slider, reproductor personalizado vertical izquierdo, playlist default ya conectada)
- Phase 2 added: Rejigue P5 + ventanas XP + player flotante (idea v3) — fase con los 5 requerimientos de .planning/idea-v3.md (inspiración UI/UX P5 de .planning/references/p5-portfolio/, sliders como ventanas Windows XP vía XP.css/98.css de .planning/references/calzonie/, player flotante en ventana XP arrastrable con posición persistida, mejoras del player: track actual + seek + shuffle con constraints IFrame API verificadas, slider banda sonora con playlist activa + guardadas bajo el embed)
- Phase 3 added: Layout full-screen + player chico con track real + navegacion flechas SFX + stickers sin overlap (idea v4) — fase con los 8 requerimientos de .planning/idea-v4.md (sliders a full viewport, fix drag Y del player flotante, pulido UI/UX, player compacto, player SIEMPRE con track actual vía oEmbed por track: boot=track[0] de playlist-tracks.json y shuffle=track conocido; si el bridge real trae metadata de track, usarla; navegación nueva: flechas punk fijas left/right + SFX WebAudio post-gate + botón "continuar →" al final de cada texto; player oculto hasta post-gate; stickers sin overlap con texto) — reglas de oro INTOCABLES: mus05, player capa raíz sin desmontar/reparentar, toBlob only, sin confirm(), suite jamás roja, est02:textures 0 archivos de imagen en src/
- Phase 4 added: Player proporcionado + nota musical fija + backgrounds de banda por slider (idea v5) — fase con los 4 items de .planning/idea-v5.md (V5-PROP geometría del panel del player mal proporcionada — rehacer su geometría; V5-NOTE botón nota musical pineado FIJO en esquina inferior izquierda, no flota con el drag; V5-BG background con crossfade entre sliders usando carátulas de banda con DATOS VERIFICADOS EN VIVO — Dookie URL exacta 300px confirmada 200, PERSONA5 OST vía oEmbed del álbum 4pJT0WKggr4xk149X8A6KC, OK Computer vía track 10nyNJ6zNy2YVYLrcwLccB, extras de la playlist propia del usuario; constraint CDN: solo URLs exactas 300px de image-cdn-ak.spotifycdn.com, la variante hi-res da 404 — overlay oscuro + grain es la estética decidida, fallback offline a texturas punk; V5-STICK es FUTURO anotado NO en esta fase) — reglas de oro INTOCABLES: mus05, player capa raíz nunca desmonta/reparenta, transform-only sin display:none del host, toBlob only, sin confirm(), suite nunca roja, est02 0 archivos imagen/audio en src/ (covers como URLs remotas, NO archivos)
- Phase 5 added: Fondos locales propios + stickers interactivos de personajes (idea v6) — fase con los 2 requerimientos de .planning/idea-v6.md (assets YA PREPARADOS commit 3858ab3 en public/img/: 7 fondos 1600px optimizados 1.17MB — dookie 234KB, persona5 116KB key art rojo/negro, ok-computer 303KB, the-bends 103KB, in-rainbows 263KB, american-idiot 119KB, mcr 30KB; 5 stickers — billie.png 281KB 71% alpha real flood-fill, chica-bate.png 319KB transp, chico-gafas.png 98KB 326x420 FONDO BLANCO OPAQUE necesita die-cut, kira.png 27KB, dallon.webp 18KB transp; V6-BG-LOCAL reemplaza las URLs remotas de Spotify CDN de la capa .banda-bg por los archivos LOCALES de public/img/bg/ — mapeo vista1=dookie, vista2=persona5, vista3=ok-computer, vista4 fotos=the-bends, vista5 tableros=SIN imagen canvas neutro vigente, vista6 banda=in-rainbows; alternates american-idiot y mcr; beneficio offline bajo file:// que los CDN remotos no dan; PWA incluir public/img en el precache includeAssets/globPatterns para offline completo; constraint est02:textures cuenta src/ — los archivos viven en public/, el invariant sigue en 0, rutas relativas img/bg/dookie.jpg funcionan bajo file:// dist/; V6-STICK stickers INTERACTIVOS alrededor de los bordes de la pantalla en capa fija — posiciones esquinas/bordes bottom-left bottom-right top-left top-right mid-right NUNCA sobre texto legible lección v4, hover wiggle transform-only, click SFX WebAudio sistema existente + glitch/jump, decorativos aria-hidden pointer-events auto tabindex -1, die-cut CSS para chico-gafas.png opaco blanco con borde blanco 3px border-radius sombra leve rotación, transparentes flotan libres, z-index ~40 debajo del player z-65 encima del contenido, responsive <768px reduce tamaños o esconde 1-2 stickers, reduced-motion sin wiggle/animaciones vigente, los 5 assets en 4-5 posiciones uno puede quedar de reserva o rotar) — reglas de oro INTOCABLES: mus05, player capa raíz nunca desmonta/reparenta, transform-only sin display:none del host, toBlob only, sin confirm(), suite nunca roja en ninguna frontera, est02 0 archivos imagen/audio en src/

### Pending Todos

None yet.

### Blockers/Concerns

- [Usuario]: Playlist default de Spotify aun no provista → DOCUMENTADA en public/LEEME.md (checklist de entrega + UAT paso 12): reemplazar `DEFAULT_PLAYLIST_URL` en src/config.js línea 6 (comentario PEGÁ ACÁ intacto) + rebuild.
- [Phase 1→4]: Validar politica de previews (~30s sin sesion logueada) con la playlist/cuenta real del receptor — la verificación es el paso 9 de 04-03-UAT.md (pending-human-device-test); verificar que la playlist sea publica/embebible.
- [v2 only]: oEmbed para playlists no garantizado por docs — irrelevante en v1 (el embed nativo muestra portada/titulo); relevante para NOWP-01.

## Session Continuity

Last session: 2026-12-23T17:04:39.704Z
Stopped at: Completed 05-05-PLAN.md (cierre, 84·0·0 x2, checkpoint auto-aprobado)
Resume file: None
