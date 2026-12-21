# Requirements: Pagina Web Punk 2000s — Regalo de Navidad

**Defined:** 2026-12-21
**Core Value:** Que al abrir la pagina se sienta un regalo punk autentico: sliders navegables con estetica rojo/negro/gris, musica de Spotify que sigue sonando mientras se navega, y un tablero donde escribir y dibujar.

## v1 Requirements

Requirements for initial release. Each maps to roadmap phases.

### Navegacion y Sliders

- [x] **NAV-01**: Usuario puede navegar entre sliders con botones prev/next visibles con estilo punk (flechas/tachones)
- [x] **NAV-02**: Usuario ve un indicador de posicion (puntos/contador "3/5") y puede saltar directo a un slide clicando los puntos
- [x] **NAV-03**: Usuario puede navegar con teclado (flechas ← →), sin interferir cuando el foco esta en textarea/canvas
- [x] **NAV-04**: Usuario puede cambiar de slide con swipe/gesto tactil (Pointer Events, umbral ~50px)
- [x] **NAV-05**: La transicion entre slides tiene estilo punk (corte seco/glitch/tachon), no fade corporativo
- [x] **NAV-06**: Usuario ve tres sliders de contenido con lorem ipsum, cada uno con una fuente distinta (familia Green Day / Persona 5)
- [x] **NAV-07**: Usuario ve un slider de imagenes (carrusel de fotos placeholder) con lazy loading y captions estilo zine

### Spotify / Musica

- [x] **MUS-01**: Usuario ve el embed de Spotify con portada del album, nombre de la cancion/artista y controles (embed 352px con lista de tracks en el slider)
- [x] **MUS-02**: La playlist default esta definida como constante claramente editable en un archivo de config (`DEFAULT_PLAYLIST_URL`), pendiente de que el usuario la provea
- [x] **MUS-03**: Usuario puede pegar la URL de otra playlist de Spotify y el sitio extrae/valida el ID antes de cargarla
- [x] **MUS-04**: La playlist elegida queda GUARDADA en localStorage junto a la default, con fallback automatico a la default si la guardada es invalida, y boton "volver a la default"
- [x] **MUS-05**: La musica SIGUE sonando cuando el usuario cambia de slider (reproductor fuera del ciclo de vida del DOM de los sliders; un solo `createController`, nunca remount del iframe)
- [x] **MUS-06**: El reproductor se colapsa a la izquierda de forma vertical, compacta y transparente, con un boton para reabrirlo en cualquier momento; el estado colapsado persiste en localStorage
- [x] **MUS-07**: Al cargar, el reproductor muestra una indicacion clara de "toca para escuchar" (autoplay bloqueado por navegador; primer play = gesto)

### Tablero de Grafiti

- [x] **GRAF-01**: Usuario puede dibujar con el mouse/touch con trazo suave (Canvas 2D + Pointer Events + suavizado por curvas cuadraticas)
- [x] **GRAF-02**: Usuario puede elegir color del dibujo (swatches punk predefinidos rojo/negro/blanco/gris + `<input type="color">` libre)
- [x] **GRAF-03**: Usuario puede ajustar el grosor del pincel (1-30px)
- [x] **GRAF-04**: Usuario puede borrar partes del dibujo (borrador via `destination-out`)
- [x] **GRAF-05**: Usuario puede limpiar todo el dibujo tras confirmar en un overlay punk (sin `confirm()` nativo)
- [x] **GRAF-06**: Usuario puede deshacer al menos 10 pasos (pila de strokes vectoriales, redibujado)
- [x] **GRAF-07**: El trazo tiene efecto graffiti/spray (N puntos aleatorios en radio por frame; densidad ajustable)
- [x] **GRAF-08**: Usuario puede exportar/descargar su dibujo como PNG con fondo compuesto (`toBlob` + `<a download>`)
- [x] **GRAF-09**: El canvas escala por devicePixelRatio (trazo nitido en retina)
- [x] **GRAF-10**: El dibujo persiste en localStorage como strokes vectoriales JSON (no dataURLs) y se recarga al volver

### Tablero de Notas

- [x] **NOTE-01**: Usuario puede escribir texto libre en notas
- [x] **NOTE-02**: Las notas se auto-guardan en localStorage con debounce (~500ms)
- [x] **NOTE-03**: Usuario puede gestionar una lista de notas (agregar/eliminar) con fecha
- [x] **NOTE-04**: Usuario puede guardar una nota como imagen descargable (composicion canvas con fondo antes de exportar)

### Estetica Punk 2000s

- [x] **EST-01**: Paleta rojo/negro/gris aplicada via variables CSS en todo el sitio
- [x] **EST-02**: Fondos con textura de papel/carton/ruido liviana (CSS layers + blend modes, sin assets pesados)
- [ ] **EST-03**: Stickers/collage decorativos con rotaciones y "tape" en esquinas (estilo zine)
- [x] **EST-04**: Tipografia display estilo Green Day (hand-drawn: `Permanent Marker` / `Sedgwick Ave Display` de Google Fonts)
- [x] **EST-05**: Tipografia display estilo Persona 5 (jagged/agresiva: `Rubik Glitch` / `Rubik Distressed` / `Nosifer` de Google Fonts)
- [x] **EST-06**: Tipografia de cuerpo legible para contenido (`Special Elite` typewriter zine)

## v2 Requirements

Deferred to future release. Tracked but not in current roadmap.

### Pulido y Delicias

- **SPLH-01**: Splash/intro de carga punk tipo P5 ("ANARCHY IN PROGRESS"), skippable, max 2s
- **NOWP-01**: Barra de progreso + "now playing" custom fuera del iframe (iFrame API events + oEmbed sin auth)
- **STCK-01**: Stickers arrastrables (drag & drop) con posicion persistida
- **BRSH-01**: Pinceles con estilos variados (spray denso / marcador / goteo)
- **EXPT-01**: Export del tablero con marco zine (borde rasgado + fecha/firma)
- **HVR-01**: Hover effects reactivos (stickers que se inclinan, links que tachan, cursor custom)
- **MRQE-01**: Marquee/ticker de texto estilo web 2000s
- **EGG-01**: Easter egg tipo Konami code (lluvia de stickers/confeti rojo)
- **TAGS-01**: Contador de "tags" ("X firmas en la pared") desde localStorage

## Out of Scope

Explicitly excluded. Documented to prevent scope creep.

| Feature | Reason |
|---------|--------|
| Web Playback SDK de Spotify | Requiere OAuth + Premium + callback; overkill — la iFrame API del embed cubre todo sin auth (verificado en investigacion) |
| Autoplay de musica al cargar | Bloqueado por Safari/Chrome sin gesto; ademas invasivo |
| Rotacion automatica de sliders (auto-carousel) | Problema de accesibilidad documentado (W3C APG); el requisito es navegacion con botones |
| Backend / login / sync entre dispositivos | Sitio estatico para 1 usuario en 1 dispositivo; localStorage + export PNG como backup |
| Subida de fotos por el usuario | Las fotos las aporta el creador como constantes/placeholder, igual que la playlist |
| Compartir en redes / QR / analytics | Regalo intimo y local; sin telemetria ni dependencias |
| `confirm()` / `alert()` nativos | Rompen la estetica; se usan overlays punk propios |
| Sonidos UI (clicks, spray) | Pelean con la musica de Spotify por el espacio sonoro |
| Editor de imagen completo (capas, filtros, formas) | Scope creep; 3 herramientas con caracter > 20 genericas |

## Traceability

Which phases cover which requirements. Updated during roadmap creation.

| Requirement | Phase | Status |
|-------------|-------|--------|
| MUS-01 | Phase 1 | Complete |
| MUS-02 | Phase 1 | Complete |
| MUS-03 | Phase 1 | Complete |
| MUS-04 | Phase 1 | Complete |
| MUS-05 | Phase 1 | Complete |
| MUS-06 | Phase 1 | Complete |
| MUS-07 | Phase 1 | Complete |
| EST-01 | Phase 1 | Complete |
| EST-02 | Phase 1 | Complete |
| EST-04 | Phase 1 | Complete |
| EST-05 | Phase 1 | Complete |
| EST-06 | Phase 1 | Complete |
| NAV-01 | Phase 2 | Complete |
| NAV-02 | Phase 2 | Complete |
| NAV-03 | Phase 2 | Complete |
| NAV-04 | Phase 2 | Complete |
| NAV-05 | Phase 2 | Complete |
| NAV-06 | Phase 2 | Complete |
| NAV-07 | Phase 2 | Complete |
| GRAF-01 | Phase 3 | Complete |
| GRAF-02 | Phase 3 | Complete |
| GRAF-03 | Phase 3 | Complete |
| GRAF-04 | Phase 3 | Complete |
| GRAF-05 | Phase 3 | Complete |
| GRAF-06 | Phase 3 | Complete |
| GRAF-07 | Phase 3 | Complete |
| GRAF-08 | Phase 3 | Complete |
| GRAF-09 | Phase 3 | Complete |
| GRAF-10 | Phase 3 | Complete |
| NOTE-01 | Phase 3 | Complete |
| NOTE-02 | Phase 3 | Complete |
| NOTE-03 | Phase 3 | Complete |
| NOTE-04 | Phase 3 | Complete |
| EST-03 | Phase 4 | Pending |

**Coverage:**
- v1 requirements: 34 total *(conteo corregido: decia 33, hay 34 IDs — 7 NAV + 7 MUS + 10 GRAF + 4 NOTE + 6 EST)*
- Mapped to phases: 34 ✓
- Unmapped: 0 ✓

---
*Requirements defined: 2026-12-21*
*Last updated: 2026-12-21 — Phase 1 completa: MUS-01..07 + EST-01/02/04/05/06 Complete (MUS-01 via checkpoint 01-04 auto-aprobado; verificación visual pendiente en dispositivo según 01-04-UAT.md)*
