# Resumen de Investigación del Proyecto

**Project:** Pagina Web Punk 2000s — Regalo de Navidad
**Domain:** Sitio estático interactivo de una sola página (SPA): audio persistente, sliders de contenido, tablero de notas/grafiti, persistencia 100% local (localStorage), sin backend
**Researched:** 2026-12-21
**Confidence:** ALTA

## Executive Summary

Este proyecto es un **regalo digital personal de un solo receptor**: un sitio estático tipo zine punk 2000s (rojo/negro/gris, collage, stickers) con sliders navegables, música de Spotify que **sigue sonando mientras se navega**, y un tablero de notas/grafiti interactivo. La investigación converge en que estos sitios se construyen como **SPA de un solo HTML con el reproductor como capa raíz persistente**: la exigencia "la música no se corta al cambiar de slider" no se resuelve con trucos de código sino con **estructura del DOM** — el iframe de Spotify vive FUERA del ciclo de vida de las vistas y solo se manipula con CSS. La integración correcta es la **Spotify iFrame API (Embeds)**, verificada en docs oficiales: pública, sin OAuth, sin Premium, con `createController` una sola vez y `loadEntity()` para cambiar playlist sin recrear el iframe. El Web Playback SDK quedó **descartado definitivamente** (requiere Premium + OAuth + registro de app).

**Stack recomendado (decisión prescriptiva de STACK.md): Vanilla HTML/CSS/JS + Vite 8.4.5, SIN React.** Se reconcilia así el desacuerdo entre researchers: ARCHITECTURE.md inclinaba por Vite+React, pero su propia nota §4.0 reconoce que las reglas R1–R3 y el patrón de capa de audio persistente son **agnósticos al stack** y que en vanilla el iframe sobrevive *trivialmente* (el reproductor vive como hermano estático del contenedor de vistas; nunca hay un framework que lo re-monte). STACK.md resuelve la elección con criterio de riesgo y deadline: React añade ~140 KB de runtime y el riesgo exacto (desmontaje del iframe por re-render) que el proyecto necesita eliminar; los 4 widgets no justifican un runtime de UI. La decisión queda: **vanilla + Vite**, y los patrones de ARCHITECTURE.md se aplican tal cual en módulos ES (`player.js`, `sliders.js`, `board.js`, `storage.js`).

Los riesgos clave son cinco y todos tienen prevención estructural verificada: (1) **el iframe de Spotify muere al desmontarse Y al reparentarse** (moverlo en el DOM lo recarga — comportamiento del estándar HTML); se previene montándolo una vez en la raíz, colapsándolo solo con CSS y validando con un test de humo desde el día 1; (2) **autoplay bloqueado** por Safari/Chrome — se convierte en feature con el **Welcome Gate** ("PULSÁ PARA ABRIR TU REGALO", el primer click desbloquea audio); (3) **el build de Vite no abre por doble click bajo `file://`** (los ES modules fallan por CORS) — se previene con `vite-plugin-singlefile` o sirviendo `dist/`, probando el flujo real de entrega desde temprano; (4) **localStorage rompe el arranque** con JSON corrupto o cuota explotada — se previene con una facade única, claves versionadas y **trazos vectoriales (KB) en vez de bitmaps (MB)**; (5) **formatos de URI de playlist** — se previene con un normalizador único a ID canónico.

## Key Findings

### Stack Recomendado (STACK.md — decisión prescriptiva)

**Vanilla HTML/CSS/JS (ES modules) + Vite 8.4.5** con `base: './'` obligatorio en `vite.config.js`. Sin React, sin Tailwind, sin librerías de estado. Node ≥ 20.19 / ≥ 22.12.

**Tecnologías core:**
- **HTML5/CSS3 vanilla** — control total de collage/texturas/rotaciones; las utility classes pelean contra la estética zine
- **Vite 8.4.5** — dev server con recarga instantánea (se iterará mucho sobre estética), módulos ES sin configurar, build minificado; `base: './'` para rutas relativas
- **Spotify iFrame API (Embeds)** — reproductor persistente sin OAuth ni Premium; `createController` UNA vez, `loadEntity(uri|url)` para cambiar playlist, eventos `playback_started`/`playback_update` sin auth; no tocar `allow="encrypted-media"`
- **Spotify oEmbed** — `title` + `thumbnail_url` sin token; CORS `Access-Control-Allow-Origin: *` **verificado en vivo** para tracks y playlists
- **Canvas 2D nativo + Pointer Events** — el efecto spray son ~30 líneas custom; cero dependencias para lo más custom del sitio
- **localStorage via facade única** — claves namespaced + versionadas, JSON, try/catch de cuota, `storageAvailable()` de MDN
- **Google Fonts OFL verificadas** — P5: `Rubik Glitch Pop` / `Metal Mania`; Green Day: `Permanent Marker` / `Rock Salt`; cuerpo: `Courier Prime`; spray: `Rubik Spray Paint`; stencil: `Stardos Stencil`. Máximo 5 fuentes
- **Descartados con verificación:** Web Playback SDK (Premium obligatorio — cita oficial), React/Vue/Svelte, Swiper (solo si se exigen gestos táctiles), IndexedDB, p5.js, Tailwind

### Features Esperadas (FEATURES.md)

**Must have (table stakes — sin esto el regalo se siente roto):**
- Sliders con botones prev/next estilo punk + indicador de posición + teclado ←/→ + swipe táctil + transición (corte seco/glitch, NO fade corporativo)
- 3 sliders de texto con 3 fuentes distintas + slider de imágenes con lazy loading
- Embed Spotify con portada + nombre de canción; `DEFAULT_PLAYLIST` como constante editable con comentario gigante; selector de playlist pegando URL; playlist elegida guardada junto a la default
- **Música sigue sonando al cambiar de slider** (el momento "wow" — decisión arquitectónica, no feature de código)
- Reproductor colapsable vertical compacto + botón reabrir (solo CSS); indicación de click inicial para audio
- Tablero de notas con auto-guardado (debounce) + lista con fecha + export imagen; tablero de grafiti con trazo suave, colores, grosor, borrador, limpiar con confirmación, undo (≥10 pasos), efecto spray, export PNG, escalado por devicePixelRatio, **persistencia de trazos vectoriales**
- Estética transversal: paleta rojo/negro/gris (`#CC0000`–`#E01E1E`), texturas ligeras, stickers, tape

**Should have (diferenciadores, ordenados por impacto/esfuerzo):**
- **Splash/intro punk** — único diferenciador en el MVP (es el primer segundo del regalo y dobla como Welcome Gate de autoplay)
- Now-playing custom fuera del iframe (`playback_started` → URI → oEmbed); stickers arrastrables; 3 pinceles (spray/marcador/goteo); export con marco zine; hover reactivos; marquee 2000s; konami code; contador de tags

**Defer/Nunca (anti-features decididas):**
- **Nunca:** Web Playback SDK, autoplay al cargar, auto-rotación de sliders, backend/login, editor de imagen completo, subida de fotos, compartir en redes/analytics, `confirm()`/`alert()` nativos, sonidos UI (la música es la única banda sonora)

### Arquitectura (ARCHITECTURE.md — patrón agnóstico al stack, adoptado en vanilla)

SPA de un solo HTML con navegación por estado JS. **Tres reglas de oro** que estructuran todo el roadmap:
- **R1:** Un solo HTML, navegación por estado — toda recarga de página destruye el iframe y corta el audio
- **R2:** El reproductor es **capa raíz persistente**, hermano de la vista activa, nunca hijo de una vista; se oculta/colapsa SOLO con CSS (transform/opacity), nunca con renderizado condicional ni `destroy()`
- **R3:** Cambiar de playlist = `controller.loadEntity(uri)`, jamás recrear el iframe

**Componentes principales:**
1. **App Shell + Navigation + ViewContainer** — documento único, tokens de diseño, switching de vistas (solo una montada a la vez)
2. **PlayerLayer ⭐ (persistente, nunca se desmonta)** — iframe + controlador único + colapso CSS + Welcome Gate + fallback offline
3. **PlaylistService + Storage Facade** — constante `DEFAULT_PLAYLIST`, CRUD de playlists, única puerta a localStorage con claves namespaced/versionadas
4. **NotesBoard + GraffitiCanvas** — hoja independiente; trazos vectoriales, dpr, export `toBlob()` con fondo compuesto
5. **Welcome Gate** — overlay inicial que convierte el primer gesto en habilitador de autoplay

**Contrato testeable del reproductor:** el host del iframe existe en el DOM del primer al último render; `createController` se llama exactamente 1 vez; ninguna ruta llama `destroy()` ni remueve el host; el colapso solo cambia clases CSS. Respetar ancho mínimo 280px del embed en estado expandido.

### Pitfalls Críticos (PITFALLS.md — top 5)

1. **El reproductor muere al desmontarse Y al reparentarse el iframe** — mover un iframe dentro del árbol DOM lo recarga desde cero (estándar HTML), aunque el código "no lo toque"; en pruebas estáticas funciona y en entrega falla. *Prevención:* player en raíz de app, colapso solo-CSS, key estable, guard contra doble `createController`; **test de humo desde el primer commit: "pongo play → cambio 5 sliders → ¿sigue sonando?"**
2. **Autoplay bloqueado sin gesto** (Safari más agresivo que Chrome — verificado en docs oficiales). *Prevención:* Welcome Gate "PULSÁ PARA ABRIR TU REGALO"; el mismo click hace `play()` + entrada animada. Limitación de navegador convertida en parte de la experiencia
3. **Entrega via `file://`: build de Vite abre en blanco** — ES modules fallan por CORS; el modo de entrega POR DEFECTO del proyecto es doble click. *Prevención:* `vite-plugin-singlefile` (bajo `file://` funcionan: localStorage ✅, assets relativos ✅, fuentes/imágenes ✅; NO funcionan: History API, `import()` dinámico) o servir `dist/` con cualquier servidor estático; probar el flujo real de entrega (copiar carpeta → doble click), no confiar en `npm run dev`
4. **localStorage rompe el arranque** — JSON corrupto tumba el boot con excepción no capturada; dataURL de canvas (base64 +33%) explota la cuota ~5MB; cambios de schema crashean. *Prevención:* facade única con try/catch en read/write, validación de shape con fallback a estado vacío, **claves versionadas desde el día 1** (`punk-gift:v1` / `punk:v1:*`), **trazos vectoriales `[{color, size, puntos}]` (KB), NUNCA dataURL (MB)**, debounce 300–500ms. Test: escribir basura en localStorage y recargar → ¿sobrevive?
5. **Formato de URI de playlist** — URL con `?si=`, URI `spotify:playlist:` o ID desnudo; mezclar formatos = embed vacío o duplicados en storage. *Prevención:* normalizador único: cualquier input → ID canónico de 22 chars → `spotify:playlist:{id}` para la API, guardar SOLO el ID; la playlist debe ser **pública**

**Moderados clave:** canvas borroso sin dpr (y resize limpia el canvas → re-dibujar trazos); touch no dibuja sin `touch-action: none` + `setPointerCapture`; export transparente/tainteado/enorme (pintar fondo dentro del canvas, `toBlob`, stickers inlineados); FOUT y texto de canvas con fuente fallback (`document.fonts.load` antes de dibujar); presupuesto de performance (animar solo transform/opacity, texturas WebP ≤512px, medir en el dispositivo final); flash blanco (estilos críticos inline); expectativa de playback (sin sesión logueada = previews ~30s — documentar en el README del regalo); un solo iframe por app (variante del #1 que sobrevive a las pruebas).

## Implications for Roadmap

Basado en la investigación, estructura de fases sugerida (6 fases). La decisión de stack (Fase 0 de PITFALLS.md) ya está resuelta por la investigación — se absorbe en la Fase 1.

### Fase 1: Setup + Shell SPA + Navegación
**Rationale:** R1 (un solo HTML) debe quedar estructurado desde el día 1; el modo de entrega (`file://`) es imposible de parchear tarde, así que se configura y se prueba en el primer commit.
**Delivers:** Scaffold Vite 8.4.5 (`base: './'` + `vite-plugin-singlefile` configurado y probado con doble click), tokens de diseño rojo/negro/gris, fuentes cargadas, ViewContainer con switching de vistas por botones (contenido lorem placeholder), build que abre por doble click.
**Addresses:** Navegación de sliders (botones + indicador base), estética base.
**Avoids:** Pitfall #3 (file://) desde el día 1; establece R1.
**Stack:** Vite, vanilla ES modules, Google Fonts.

### Fase 2: Capa de Audio Persistente (Spotify core) ⭐ — LA FASE MÁS IMPORTANTE
**Rationale:** Inmediatamente después del shell es la decisión más importante del roadmap: es la fase que valida la promesa central del regalo y el único punto donde un error temprano fuerza re-escritura. Se descubre cualquier fallo con todo el tiempo por delante.
**Delivers:** PlayerLayer en raíz (iFrame API, `createController` 1 vez), Welcome Gate ("PULSÁ PARA ENTRAR" → `play()`), colapso vertical solo-CSS con botón reabrir, normalizador de URI/URL/ID, playlist default como constante editable, **test de humo formal: "play → cambiar 5 sliders → sigue sonando"** (con sliders placeholder).
**Addresses:** Reproductor persistente, colapsable, indicación de click inicial, playlist default.
**Avoids:** Pitfalls #1, #2, #5, #14; reglas R2/R3.
**Stack:** Spotify iFrame API, oEmbed (opcional aquí).

### Fase 3: Sliders de Contenido
**Rationale:** Depende solo del shell y del audio (para el slider que revela el reproductor); trabajo seguro y rellenable.
**Delivers:** 3 sliders de texto (Rubik Glitch Pop / Permanent Marker / Rock Salt + transforms por-letra para el look P5), slider de imágenes con lazy loading, vista Spotify que **revela al mismo reproductor persistente** (no monta su propio embed), transiciones punk, teclado ←/→, swipe táctil.
**Addresses:** Table stakes de sliders; fuentes Green Day/P5.
**Avoids:** Pitfall #14 (un iframe por slide), #9 (FOUT), #19; re-valida el contrato del reproductor con navegación real.
**Stack:** Vanilla sliders hand-rolled (~60 líneas), CSS transforms.

### Fase 4: Gestor de Playlists
**Rationale:** Requiere el controlador vivo de la Fase 2 (`loadEntity`). Deja todo listo para cuando el usuario provea la playlist definitiva.
**Delivers:** PlaylistService (picker en el slider Spotify, lista de guardadas, botón "volver a la default"), persistencia localStorage de elegida + default, fallback a default si storage vacío/inválido, now-playing custom opcional (`playback_started` → oEmbed → portada/título fuera del iframe), comentario visible `// ⚠ PEGÁ ACÁ LA PLAYLIST`.
**Addresses:** Selector de playlist + guardado, portada/nombre de canción custom.
**Avoids:** Pitfall #4-parcial (persistir solo IDs), #13 (playlist pública, expectativa de login).
**Stack:** oEmbed, Storage Facade.

### Fase 5: Tablero (Notas + Grafiti)
**Rationale:** Hoja totalmente independiente (solo depende del shell) — paralelizable. El modelo de datos de trazos vectoriales se decide ANTES de escribir el draw loop, no como parche.
**Delivers:** NotesBoard (texto libre, lista con fecha, auto-guardado con debounce, export imagen con fondo compuesto); GraffitiCanvas (Pointer Events + `touch-action:none`, trazos suavizados, spray de puntos aleatorios con alpha, colores, grosor, borrador, undo por pila de strokes, export `toBlob()`, **dpr scaling con re-render de trazos en resize**, persistencia vectorial versionada).
**Addresses:** Tableros de notas y grafiti completos (table stakes).
**Avoids:** Pitfalls #6, #7, #8, #4 (trazos KB, claves versionadas, facade); test de datos corruptos.
**Stack:** Canvas 2D nativo, Pointer Events, localStorage.

### Fase 6: Pulido Punk + Entrega
**Rationale:** Pulir antes de tener features = retrabajo; el regalo se valida en EL dispositivo y EL modo de entrega final.
**Delivers:** Splash de entrada pulido, texturas/stickers/tape/marquee, hover reactivos, presupuesto de performance (solo transform/opacity, WebP, `will-change` quirúrgico), estilos críticos inline contra flash blanco, `prefers-reduced-motion`, **test del flujo real de entrega** (copiar carpeta a otra máquina → doble click → música → tableros → persistencia), profiling en el dispositivo final, README del regalo (requiere sesión de Spotify logueada; cómo cambiar la playlist), checklist de entrega (grep de "lorem", constante de playlist, fotos placeholder → reales).
**Addresses:** Diferenciador splash; entrega del regalo.
**Avoids:** Pitfalls #3, #11, #12, #8 (download en iOS), #17, #18.
**Stack:** vite-plugin-singlefile (build final), todo el bundle.

### Phase Ordering Rationale

- **Riesgo primero:** la exigencia de audio persistente (Fase 2) es lo único que puede forzar re-escritura — se valida inmediatamente después del shell, con test de humo explícito
- **Dependencias:** F2 requiere F1 (R1 estructurado); F4 requiere F2 (controlador vivo); F3 y F5 dependen solo de F1 y son intercambiables/paralelizables; F6 siempre última
- **Agrupación por arquitectura:** la capa persistente (F2) se construye junta; las vistas efímeras (F3, F5) son hojas independientes del árbol; la capa transversal de estética se reparte entre F1 (tokens/fuentes) y F6 (pulido)
- **Anti-pitfalls:** cada fase resuelve sus pitfalls por diseño (mapa pitfall→fase de PITFALLS.md §Mapa), no como parches posteriores

### Research Flags

Fases que probablemente necesiten validación adicional durante planificación (ligera, no `/gsd-research-phase` completo — la investigación de dominio ya es profunda):
- **Fase 2:** validar con la playlist real del receptor — política de previews ~30s sin sesión logueada (MEDIA, no verificable en esta sesión), y que la playlist sea pública/embebible
- **Fase 4:** **oEmbed con URLs de playlist** — la referencia oficial lista track/album/artist/show/episode explícitamente; playlist NO está garantizada → verificación en vivo antes de construir el now-playing custom
- **Fase 6:** comportamiento del embed de Spotify bajo build singlefile `file://` (probablemente OK por ser iframe externo); atributo `download` errático en iOS Safari; profiling en el dispositivo de entrega real

Fases con patrones estándar (skip research-phase):
- **Fase 3:** patrones de carrusel/slider bien documentados (W3C APG Carousel Pattern)
- **Fase 5:** canvas/Pointer Events/localStorage son patrones de plataforma estables (~década, MDN)

## Confidence Assessment

| Area | Confidence | Notes |
|------|------------|-------|
| Stack | ALTA | Versiones verificadas en vivo vs registro npm hoy (Vite 8.4.5); APIs de Spotify verificadas contra docs oficiales hoy; elección de fuentes específicas = MEDIA (analogías de comunidad — la P5 real es fuente propietaria) |
| Features | ALTA | Docs oficiales Spotify + W3C APG + MDN; tamaños de embed y eventos verificados |
| Architecture | ALTA | Integración Spotify ALTA (docs oficiales); patrones canvas/localStorage MEDIA (conocimiento estable de plataforma, sin re-verificación externa — WebSearch caída, HTTP 402 en las sesiones de research) |
| Pitfalls | ALTA | Los 5 críticos verificados contra fuentes oficiales (iFrame API, Web Playback SDK, vite-plugin-singlefile README); política de previews MEDIA |

**Overall confidence:** ALTA

### Gaps to Address

- **oEmbed para playlists**: no garantizado en la referencia oficial → verificar en vivo en Fase 4 antes de construir el now-playing custom; el embed mismo ya muestra portada/título, así que el custom es diferenciador opcional (degradable)
- **Política de previews (~30s) sin login y playlists privadas**: MEDIA, no verificable esta sesión → validar con la cuenta/playlist REAL del receptor en Fase 2 y documentar la expectativa en el README del regalo
- **Embed de Spotify bajo `file://` con singlefile**: probar en el flujo real de entrega (Fase 6)
- **Convención de claves localStorage**: STACK.md propone una key única (`punk-gift:v1` con payload versionado); ARCHITECTURE.md propone varias keys namespaced (`punk:v1:*`). Lo innegociable ya está claro: namespacing + versionado + facade única + validación de shape. Unificar la convención exacta al planificar la Fase 1 (decisión menor, no bloquea)
- **Persistencia del grafiti**: reconciliado — ARCHITECTURE.md decía "no persistir bitmap por defecto"; STACK.md resolvió el cómo: **trazos vectoriales JSON (KB) sí se persisten**; lo que queda prohibido es el dataURL del bitmap (MB). En resize del canvas, re-dibujar trazos
- **Playlist default aún no provista por el usuario**: constante + comentario gigante + ítem en el checklist de entrega; probar playback completo con la playlist final antes de entregar
- **Elección tipográfica final**: las candidatas están verificadas en Google Fonts, pero el mapeo estilístico (Permanent Marker ≈ Green Day, Rubik Glitch Pop ≈ P5) es analogía de comunidad → decisión visual durante Fase 3/F6
- **Búsqueda web no disponible en las sesiones de research** (HTTP 402): toda la verificación se hizo vía WebFetch a fuentes oficiales; los puntos MEDIA están marcados con su fase de validación asignada

## Sources

### Primary (HIGH confidence)
- Spotify Developers — iFrame API Reference + tutorial "Using the iFrame API": `createController`/`loadEntity`/`togglePlay`/`destroy`, eventos `ready`/`playback_started` (`playingURI`)/`playback_update`, ancho mínimo 280px, nota oficial de autoplay (consultadas 2026-12-21)
- Spotify Developers — Web Playback SDK: "requires a Spotify Premium subscription" → descarte confirmado
- Spotify Developers — oEmbed Reference: sin auth, `title` + `thumbnail_url`; CORS `*` probado EN VIVO para tracks y playlists
- Spotify Developers — Embeds Overview + Troubleshooting: tamaños 152/280/352px, `allow="encrypted-media"`, previews <30s
- vite-plugin-singlefile README (GitHub, fetch 2026-12-21): qué funciona bajo `file://` y qué no
- Registro npm (live): vite 8.4.5, react 19.3.1, swiper 14.5.0, perfect-freehand 1.2.3
- MDN — Web Storage API (act. 2026-05) y Canvas API Tutorial (act. nov 2026)
- W3C WAI ARIA APG — Carousel Pattern (table stakes de sliders, anti-auto-rotación)
- fonts.google.com (catálogo + CSS API verificados): 20+ fuentes punk disponibles con subset latin

### Secondary (MEDIUM confidence)
- Mapeos estilísticos de fuentes (Permanent Marker ≈ Green Day, Rubik Glitch ≈ P5) — analogías de comunidad; la fuente real de P5 es propietaria
- Cuota localStorage ~5 MB por origen — comportamiento consistente en browsers, sin cifra en el estándar
- Políticas de embed sin login (previews 30s, playlists privadas) — conocimiento de ecosistema 2023+, validar con cuenta real
- Ocultar iframe con CSS no corta audio — razonamiento de arquitectura; la recomendación segura (transform/offscreen, nodo siempre en DOM) no depende del matiz

### Tertiary (LOW confidence)
- `perfect-freehand` 1.2.3 — estado 2026 no verificable (WebSearch caída); opcional, el suavizado manual con curvas cuadráticas cubre el MVP
- Descarga de archivos en iOS Safari (atributo `download` errático) — probar en el dispositivo final

---
*Research completed: 2026-12-21*
*Ready for roadmap: yes*
