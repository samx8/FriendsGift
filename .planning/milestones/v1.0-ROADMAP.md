# Roadmap: Pagina Web Punk 2000s — Regalo de Navidad

## Overview

De cero a regalo entregable: una SPA de un solo HTML que abre por doble click con estetica punk 2000s (rojo/negro/gris, zine/DIY), donde la musica de Spotify suena y **SIGUE sonando** mientras se navegan sliders de contenido, y el receptor deja su marca en un tablero de grafiti y notas con persistencia 100% local. El camino prioriza primero el riesgo arquitectonico (shell + reproductor persistente + estetica base: la Fase 1 valida la promesa central del regalo), luego el contenido navegable, luego los tableros interactivos, y cierra con pulido zine y validacion del flujo real de entrega (copiar carpeta → doble click → todo funciona).

## Phases

**Phase Numbering:**
- Integer phases (1, 2, 3): Planned milestone work
- Decimal phases (2.1, 2.2): Urgent insertions (marked with INSERTED)

- [x] **Phase 1: Fundaciones Punk — Shell SPA + Audio Persistente** - Shell de un solo HTML que abre por doble click con estetica base (paleta/texturas/tipografias) y el reproductor de Spotify persistente: suena, se colapsa, cambia de playlist y nunca se corta al navegar. (completed 2026-12-21)
- [x] **Phase 2: Sliders de Contenido Punk** - Navegacion completa (botones punk, indicador, teclado, swipe, transiciones glitch) sobre los 3 sliders de texto y el carrusel de imagenes. (completed 2026-12-21)
- [x] **Phase 3: Tableros — Grafiti + Notas** - Tablero de grafiti con efecto spray (color, grosor, borrador, undo, export PNG, persistencia vectorial) y tablero de notas con auto-guardado, lista y export a imagen. (completed 2026-12-22)
- [x] **Phase 4: Pulido Punk + Entrega** - Stickers/collage zine, verificacion del flujo real de entrega (doble click en el dispositivo final) y README del regalo. (completed 2026-12-22)

## Phase Details

### Phase 1: Fundaciones Punk — Shell SPA + Audio Persistente
**Goal**: El regalo existe y suena: SPA de un solo HTML que abre por doble click con identidad punk base, y musica de Spotify persistente que no se corta al navegar, con playlist default editable y selector de playlists con persistencia.
**Depends on**: Nothing (first phase)
**Requirements**: MUS-01, MUS-02, MUS-03, MUS-04, MUS-05, MUS-06, MUS-07, EST-01, EST-02, EST-04, EST-05, EST-06
**Success Criteria** (what must be TRUE):
  1. El build abre por doble click (`file://`) sin flash blanco, mostrando el shell punk: paleta rojo/negro/gris via variables CSS, texturas de fondo papel/carton/ruido livianas, y las tipografias display estilo Green Day y Persona 5 + cuerpo typewriter cargadas.
  2. Tras el primer gesto del usuario ("toca para escuchar"), la playlist default definida en la constante `DEFAULT_PLAYLIST_URL` (claramente editable, con comentario prominente) suena en el embed de Spotify, que muestra portada de album, nombre de cancion/artista y controles.
  3. Cambiando entre vistas/slides placeholder 5+ veces con la musica sonando, el audio NO se interrumpe: un solo `createController`, el iframe vive en la raiz de la app y nunca se desmonta, recrea ni reparenta.
  4. El reproductor se colapsa a una barra vertical, compacta y transparente a la izquierda y se reabre con su boton en cualquier momento; el estado colapsado persiste tras recargar la pagina.
  5. Pegando la URL de otra playlist publica se valida y normaliza el ID antes de cargarla; queda GUARDADA en localStorage junto a la default (sobrevive recarga), con fallback automatico a la default si la guardada es invalida y boton "volver a la default".
**Plans**: 4 planes en 4 waves (0→3)

Plans:
- [ ] 01-01-PLAN.md — Wave 0: scaffold Vite 8 + singlefile, validate.mjs (13 checks Nyquist con skip PENDING), esqueleto index.html R1/R2, config DEFAULT_PLAYLIST_URL (MUS-02)
- [ ] 01-02-PLAN.md — Wave 1: normalizador de playlists (MUS-03), playerLayer raíz con createController único (MUS-05), storage facade punk:v1:* + PlaylistService con fallback (MUS-04)
- [ ] 01-03-PLAN.md — Wave 2: Welcome Gate con pendingPlay (MUS-07), colapso vertical solo-CSS persistente (MUS-06), 4 vistas placeholder para el test de humo
- [ ] 01-04-PLAN.md — Wave 3: tokens/texturas/tipografías punk (EST-01/02/04/05/06), build file:// verificado, CHECKPOINT de los 5 criterios de éxito + MUS-01 (embed)

**Notas de compresion**: fusiona las fases 1+2+4 sugeridas por research (Shell/Setup, Audio core ⭐, Gestor de playlists). El gestor de playlists depende unicamente del controlador vivo y de la storage facade — misma capacidad coherente ("la musica"). La UI del selector puede ser provisional dentro de la capa del reproductor; el slider Spotify definitivo (Fase 2) REVELA este mismo reproductor persistente, nunca monta el suyo (reglas R1-R3). Incluye el test de humo desde el primer commit: "play → cambiar 5 sliders → sigue sonando". Estetica base (tokens, fuentes, texturas) va aqui para que el regalo se vea punk desde el dia 1 — solo el pulido decorativo queda para el final.

### Phase 2: Sliders de Contenido Punk
**Goal**: El usuario recorre los tres sliders de texto (lorem, fuentes Green Day/P5) y el carrusel de imagenes con navegacion completa y transiciones con caracter — y la musica jamas se corta (contrato del reproductor re-validado con navegacion real).
**Depends on**: Phase 1
**Requirements**: NAV-01, NAV-02, NAV-03, NAV-04, NAV-05, NAV-06, NAV-07
**Success Criteria** (what must be TRUE):
  1. Botones prev/next con estilo punk (flechas/tachones) navegan entre slides, y el indicador de posicion (puntos/contador "3/5") salta directo al slide clicado.
  2. Las flechas ←/→ del teclado cambian de slide, sin interferir cuando el foco esta en un textarea o en el canvas de dibujo.
  3. Un swipe horizontal con umbral ~50px cambia de slide con gesto tactil (Pointer Events).
  4. La transicion entre slides tiene estilo punk (corte seco/glitch/tachon), visiblemente NO un fade corporativo.
  5. Se ven los 3 sliders de texto con lorem ipsum en 3 fuentes distintas (familia Green Day / Persona 5) y el carrusel de imagenes placeholder con lazy loading y captions estilo zine; navegando todo, la musica sigue sonando.
**Plans**: 3 planes en 3 waves (0→2)

Plans:
- [ ] 02-01-PLAN.md — Wave 0: núcleo puro sliderCore (nextIndex/classifySwipe/isTypingTarget) + check unit + 7 checks estáticos nuevos en validate.mjs (needsFiles → PENDING) + DEFAULT_PHOTOS en config.js (NAV-02/03/04/07)
- [ ] 02-02-PLAN.md — Wave 1: HTML de 5 vistas APG + dots + form a la vista 5 con swap views:placeholder→views:slider EN LA MISMA TAREA, revealPlayer en collapse.js, slider.js toggle-only (nav/dots/teclado/swipe/fotos/reveal), boot (NAV-01/02/03/04/06/07)
- [ ] 02-03-PLAN.md — Wave 2: slides.css punk (glitch steps + tachón ::before + tipografía por-slide + scroll-snap + captions zine + touch-action), migración shell.css + nav punk, CHECKPOINT de los 5 criterios + humo MUS-05 con navegación real (NAV-01/02/05/06/07)

**Notas**: sliders hand-rolled (~60 lineas, W3C APG Carousel Pattern). El slider Spotify de esta fase no monta embed propio: revela el reproductor persistente de la Fase 1 y sirve de marco definitivo para el selector de playlists. Sin auto-rotacion (decision de alcance en REQUIREMENTS.md).

### Phase 3: Tableros — Grafiti + Notas
**Goal**: El receptor deja su marca: dibuja con efecto graffiti real (color, grosor, borrador, undo, export PNG) y escribe notas que se guardan solas y se exportan como imagen — todo persistente y a prueba de localStorage corrupto.
**Depends on**: Phase 1 (shell + storage facade). No depende de Phase 2 (hoja independiente, paralelizable).
**Requirements**: GRAF-01, GRAF-02, GRAF-03, GRAF-04, GRAF-05, GRAF-06, GRAF-07, GRAF-08, GRAF-09, GRAF-10, NOTE-01, NOTE-02, NOTE-03, NOTE-04
**Success Criteria** (what must be TRUE):
  1. El usuario dibuja con mouse/touch con trazo suave (curvas cuadraticas) y efecto graffiti/spray visible; elige color (swatches punk rojo/negro/blanco/gris + selector libre) y grosor de 1-30px.
  2. Borra partes del dibujo, limpia todo tras confirmar en un overlay punk (sin `confirm()` nativo) y deshace al menos 10 pasos.
  3. Descarga su dibujo como PNG con fondo compuesto (`toBlob`), y el trazo se ve nitido en pantallas retina (escala por devicePixelRatio).
  4. Cierra y reabre el sitio: el dibujo reaparece (trazos vectoriales JSON en localStorage, nunca dataURLs) y el arranque sobrevive a JSON corrupto o cuota llena sin romperse.
  5. Escribe notas de texto libre que se auto-guardan (~500ms de debounce), gestiona la lista (agregar/eliminar con fecha) y descarga una nota como imagen con fondo compuesto.
**Plans**: 3 planes en 3 waves (0→2)

Plans:
- [ ] 03-01-PLAN.md — Wave 0: núcleo puro boardsCore (modelo de trazos normalizados ANTES del draw loop: sprayDots seeded/coerceStrokes/debounce/compose) + check boardscore:unit + 13 checks estáticos needsFiles-gated en validate.mjs incl. negativos (toDataURL/confirm()/alpha:false) y guard reveal:spotify-view (GRAF-03/06/07/08/10 + NOTE-02/03/04)
- [ ] 03-02-PLAN.md — Wave 1: HTML sexta vista TABLEROS + overlay punk a nivel body + swap ATÓMICO 5→6 (views:slider + nav02:dots + aria:carousel) + fix revealPlayer (vista Spotify derivada del DOM) + boards.js wiring grafiti y notas + boot (GRAF-01..10 + NOTE-01..04)
- [ ] 03-03-PLAN.md — Wave 2: boards.css punk (touch-action none SOLO en canvas + aspect-ratio 16/10 + toolbar/notas/overlay zine) + CHECKPOINT de los 5 criterios + humo MUS-05 extendido con 6 vistas (GRAF-01/04/09)

**Notas**: el modelo de datos de trazos vectoriales `[{color, size, puntos}]` se decide ANTES del draw loop (no como parche). `touch-action: none` + `setPointerCapture` para que el touch dibuje. En resize del canvas, re-dibujar trazos.

### Phase 4: Pulido Punk + Entrega
**Goal**: El regalo se ve y se siente zine terminado (stickers/collage/tape) y queda verificado en el modo de entrega real: carpeta copiada → doble click → musica, sliders y tableros funcionando en el dispositivo del receptor.
**Depends on**: Phase 3 (todas las features existen; el pulido llega al final, nunca antes)
**Requirements**: EST-03
**Success Criteria** (what must be TRUE):
  1. El sitio muestra stickers/collage decorativos con rotaciones y "tape" en esquinas estilo zine, sin degradar la performance (solo se animan transform/opacity; texturas livianas).
  2. El flujo real de entrega funciona: copiar la carpeta del build a otra ubicacion → doble click → abre sin flash blanco, suena musica, navegan los sliders y persisten dibujos/notas (localStorage operativa bajo `file://`).
  3. En el navegador/dispositivo de entrega real: playback verificado con la playlist actual, y el README del regalo documenta la expectativa de previews/login de Spotify y como cambiar la playlist default.
  4. Checklist de entrega verificada: la constante `DEFAULT_PLAYLIST_URL` lista para el valor definitivo del usuario, sin contenido placeholder sin decidir, y las fotos placeholder identificadas para reemplazo.
**Plans**: 3 planes en 3 waves (0→2)

Plans:
- [ ] 04-01-PLAN.md — Wave 0: 3 checks nuevos needsFiles-gated PENDING en validate.mjs (est03:stickers con guard drawImage + readme:gift + delivery:readme-dist) — suite 35 ok · 3 ⏭ · 0 fallas (EST-03)
- [ ] 04-02-PLAN.md — Wave 1: stickers.css (100% CSS/SVG data-URI: tape ::before propio, clip-path estático, pin, rayo, wobble transform-only + reduced-motion) + 13 stickers HTML (gate + 6 vistas, conteos exactos intactos) + import cascada (EST-03)
- [ ] 04-03-PLAN.md — Wave 2: public/LEEME.md (README del regalo que viaja a dist/) + mark-complete EST-03 (34/34 v1 con suite 38/38) + CHECKPOINT UAT del flujo de entrega real (copiar carpeta → doble click → música/sliders/tableros/persistencia) — criterios 1-4

**Nota de cobertura**: los criterios 2-4 derivan de las Constraints de PROJECT.md (modo de entrega file://, playlist pendiente del usuario, timeline Navidad) — no existe requisito numerado para "entrega"; el capability "regalo entregado y verificado en el dispositivo real" es el objetivo de cierre del milestone. EST-03 (stickers) es el unico requisito pendiente y se entrega aqui junto a esa verificacion.

## Coverage

Validacion de cobertura: cada requisito v1 mapea a exactamente una fase.

| Categoria | Requisitos | Fase |
|-----------|-----------|------|
| MUS (Spotify/Musica) | MUS-01..07 (7) | Phase 1 |
| EST base (paleta, texturas, tipografias) | EST-01, EST-02, EST-04, EST-05, EST-06 (5) | Phase 1 |
| NAV (Navegacion y Sliders) | NAV-01..07 (7) | Phase 2 |
| GRAF (Tablero de Grafiti) | GRAF-01..10 (10) | Phase 3 |
| NOTE (Tablero de Notas) | NOTE-01..04 (4) | Phase 3 |
| EST pulido (stickers/collage) | EST-03 (1) | Phase 4 |

**Total: 34/34 mapeados, 0 huerfanos, 0 duplicados.**

⚠️ Nota de conteo: REQUIREMENTS.md decia "33 total" pero el conteo real de IDs v1 es **34** (7+7+10+4+6). Corregido en su seccion Traceability.

## Progress

**Execution Order:**
Phases execute in numeric order: 1 → 2 → 3 → 4 (Phase 3 es paralelizable con Phase 2 si se desea, ambas solo dependen de Phase 1)

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Fundaciones Punk — Shell SPA + Audio Persistente | 4/4 | Complete    | 2026-12-21 |
| 2. Sliders de Contenido Punk | 3/3 | Complete    | 2026-12-21 |
| 3. Tableros - Grafiti + Notas | 3/3 | Complete    | 2026-12-22 |
| 4. Pulido Punk + Entrega | 3/3 | Complete    | 2026-12-22 |

---
*Roadmap created: 2026-12-21 — 4 fases (granularidad coarse, comprime las 6 sugeridas por research)*
