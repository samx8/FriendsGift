# Phase 4: Pulido Punk + Entrega — Research

**Researched:** 2026-12-22
**Domain:** Stickers/collage zine 100% CSS/SVG-data-URI (EST-03) + verificación del flujo de entrega file:// real (copiar carpeta → doble click) + README del regalo + checklist de entrega, sobre la suite Nyquist existente de 35 checks
**Confidence:** ALTA (todo el dominio es plataforma estable + código real del proyecto leído completo HOY; único punto implementation-defined — localStorage bajo file:// — queda marcado y su verificación ES el criterio de éxito 2)

## Summary

Phase 4 cierra el milestone v1.0 con dos mitades: (1) **EST-03** — la capa decorativa zine (stickers, collage, tape) que hace que el regalo *se sienta* terminado — y (2) la **verificación del modo de entrega real**, que no agrega código sino evidencia: copiar la carpeta del build a otra ubicación, doble click, y confirmar que música/sliders/tableros/persistencia funcionan en el dispositivo del receptor, documentado en un README del regalo que viaja con la entrega.

La decisión técnica central de EST-03 ya está determinada por el propio validador: **el check `est02:textures` exige `walk('src', ['.png','.jpg',...]) === 0`** — los stickers NO pueden ser archivos de imagen en `src/`. La recomendación es mantener esa victoria: **stickers 100% CSS** (elementos HTML estáticos con `transform: rotate()` estático, `clip-path` para bordes rasgados, pseudo-elementos para tape — patrón ya probado en `.note-card::before` y `.photo-card::before`) + **SVG data-URI inline** si algún sticker necesita ilustración (mismo patrón que `DEFAULT_PHOTOS` de Phase 2). Cero assets nuevos, cero librerías, `est02` en verde sin tocarlo. La alternativa (PNGs en `public/`, que el walk de est02 no mira) es viable pero degrada la promesa "un solo archivo" del regalo y diluye el ethos CSS-DIY del proyecto — se descarta salvo decisión consciente del usuario.

La segunda mitad es un hecho documental: el build singlefile ya abre por doble click (Phase 1), pero **localStorage bajo `file://` es implementation-defined según la spec WHATWG** (fetch hoy: el esquema `file` produce origen opaco definido por implementación). Funciona en Chrome/Edge/Firefox/Safari mainstream (conocimiento estable + la facade `storageAvailable()` de Phase 1 ya degrada con gracia si no), pero NO está garantizado por spec — por eso el criterio de éxito 2 exige exactamente lo correcto: **probarlo en el dispositivo real y registrarlo en UAT**. El README del regalo (`public/LEEME.md`, copiado as-is al `dist/` por Vite — verificado HOY contra la doc oficial de Vite 8.4.2) documenta las expectativas (previews ~30s de Spotify sin sesión Premium logueada, internet necesario para música/fuentes, los datos viven en el navegador no en la carpeta) y las dos formas de cambiar playlist/fotos (in-app con persistencia localStorage, o editar `src/config.js` + rebuild).

**Primary recommendation:** Stickers como elementos HTML estáticos (`<span class="sticker ...">` con `aria-hidden="true"`) dentro de cada `.view`, estilados en un `src/styles/stickers.css` nuevo (importado tras boards.css): rotaciones estáticas + tape via pseudo-elementos propios + clip-path estático para bordes rasgados, `pointer-events: none` SIEMPRE, sin z-index (o ≤ 40), animación opcional wobble solo-transform con opt-out `prefers-reduced-motion`. README del regalo en `public/LEEME.md` (viaja al dist en cada build). Wave 0 agrega 3 checks needsFiles-gated PENDING (`est03:stickers`, `readme:gift`, `delivery:readme-dist`); el checkpoint final es la UAT del flujo de entrega real en dispositivo, mismo formato pending-human-device-test de 01-04/02-03/03-03.

## Restricciones de la Fase (contratos vigentes que el planner DEBE honrar)

> No existe CONTEXT.md para esta fase (init: `has_context: false`). Estas restricciones vienen del orquestador, del ROADMAP, de STATE.md (decisiones acumuladas) y del código real leído hoy — son vinculantes:

1. **validate.mjs es el contrato (35 checks en verde hoy, corrida en vivo).** Los checks nuevos entran needsFiles-gated PENDING; **jamás debilitar los existentes**. En particular `est02:textures` (0 imágenes en `src/`) y `build:dist` (dist sin `.js`/`.css` sueltos) quedan intactos.
2. **Stickers sin archivos de imagen en `src/`** (guard est02): CSS puro y/o SVG data-URI inline en el CSS/HTML. Si el usuario quisiera PNGs reales, habría que actualizar `est02` conscientemente en la misma tarea — la research lo recomienda EN CONTRA (ver Alternativas).
3. **No introducir `drawImage` con URLs externas** (canvas taint — advertencia de auditoría). Los stickers son CSS de fondo: cero interacción con el canvas de grafiti; verificar que la suite siga sin ningún `drawImage` en `src/`.
4. **HTML estático + toggle: el JS nunca genera DOM** (mus05 prohíbe `innerHTML`/`appendChild`/`removeChild`/`import()`/`.destroy(` en todo `src/**/*.js`). Los stickers van hard-codeados en index.html; Phase 4 no debería necesitar NADA de JS nuevo para stickers (salvo el `import` del CSS en main.js).
5. **Pseudo-elementos de `.view` OCUPADOS:** `.noise::after` es la textura (textures.css) y `.view.enter-*::before` es el tachón glitch (slides.css). Los stickers son elementos REALES con sus propios `::before`/`::after` (tape, pliegues).
6. **Conteos exactos del HTML que no pueden moverse:** 6 `<section class="view` (views:slider), 6 `.nav-dot`, 6 `aria-roledescription="slide"` + `aria-label="N de 6"` (aria:carousel), 6 `.photo-card` (nav07), 8 `.note-card` (notes:list). Los stickers son hijos nuevos con clases propias — JAMÁS reutilizar `class="view"` ni `<section>` para un sticker (un `<section class="view">` extra rompería views:slider).
7. **Presupuesto de performance de Phase 1 (criterio 1 de esta fase):** solo se animan transform/opacity; texturas livianas. Rotaciones de stickers = transform estático (costo cero tras paint). Sin `backdrop-filter`, sin filtros por-sticker masivos, sin animar background/width/height/clip-path.
8. **Colores/fuentes SOLO via tokens:** `var(--punk-*)` y `var(--font-*)` — cero hex en stickers.css (política de slides.css/boards.css), cero fuentes nuevas (5 familias ya cargadas).
9. **Jerarquía z ocupada:** gate=100, overlay=90, player=50 → stickers sin z-index (orden de DOM dentro de la vista) o ≤ 40. `pointer-events: none` en TODOS los stickers decorativos (que nunca bloqueen botones/dots/swipe/textarea).
10. **Playlist y fotos siguen pendientes del usuario** (constraint de PROJECT.md): `DEFAULT_PLAYLIST_URL` hoy = `'https://open.spotify.com/playlist/37i9dQZF1DXcBWIGoYBM5M'` (Today's Top Hits, pública, comentario REEMPLAZAR — verificado en src/config.js) y `DEFAULT_PHOTOS` = 6 entradas SVG data-URI con "PEGÁ ACÁ TUS FOTOS". El criterio 4 NO pide llenarlos: pide que estén **documentados e identificados para reemplazo** (los checks mus02/nav07 ya grep-ean los comentarios PEGÁ ACÁ).
11. **El lorem ipsum ES el contenido decidido** para los 3 sliders de texto (constraint explícita de PROJECT.md: "Contenido: lorem ipsum en sliders de texto") — no es "placeholder sin decidir"; el checklist de entrega debe documentar esa distinción.
12. **Entrega = carpeta del build:** el criterio 2 dice "copiar la carpeta del build a otra ubicación → doble click". `dist/` es gitignored y `vite build` la vacía en cada corrida (emptyOutDir) → todo lo que deba VIAJAR con la entrega debe vivir en `public/` (copiado as-is por Vite, doc oficial v8.4.2 fetch hoy). El check `build:dist` solo prohíbe `.js`/`.css` sueltos en dist → un `.md` copiado por public/ está permitido por la letra Y el espíritu del check.
13. **Cierre de milestone:** al completar esta fase, EST-03 es el último requisito pendiente → mark-complete SOLO con la suite en verde (anti false-completion, patrón 02-03/03-03) y 34/34 requisitos v1 Complete.

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| EST-03 | Stickers/collage decorativos con rotaciones y "tape" en esquinas estilo zine, sin degradar performance (solo transform/opacity animados; texturas livianas) | Stickers = elementos HTML estáticos + stickers.css (rotaciones estáticas, tape ::before, clip-path rasgado estático); wobble opcional transform-only + reduced-motion opt-out; guard est02 obliga CSS/SVG-data-URI (sin imágenes en src/); check nuevo `est03:stickers` needsFiles-gated |
| (Criterio 2 — derivado de constraints) | Flujo real de entrega: copiar carpeta → doble click → sin flash blanco, música, sliders, persistencia bajo file:// | Build singlefile ya verificado (build:dist ✅); localStorage file:// = implementation-defined (WHATWG fetch hoy) → la VERIFICACIÓN es la UAT manual en dispositivo (checklist pending-human-device-test); facade storageAvailable() ya degrada con gracia |
| (Criterio 3 — derivado de constraints) | Playback verificado con la playlist actual en el dispositivo real + README que documente previews/login de Spotify y cómo cambiar la playlist default | `public/LEEME.md` (Vite lo copia as-is a dist/, doc oficial fetch hoy) + check `readme:gift` (grep: DEFAULT_PLAYLIST_URL, previews ~30s, doble click, DEFAULT_PHOTOS, npm run build); playback con playlist real = manual en dispositivo (blocker conocido desde Phase 1) |
| (Criterio 4 — derivado de constraints) | Checklist de entrega: DEFAULT_PLAYLIST_URL lista para el valor definitivo, sin placeholder sin decidir, fotos identificadas para reemplazo | Checks existentes mus02/nav07 ya exigen comentarios PEGÁ ACÁ (en verde); checklist de entrega como sección de LEEME.md + UAT que inventaría: playlist (pendiente usuario, documentada), fotos (pendientes, identificadas ×6), lorem (contenido DECIDIDO por constraint, no placeholder) |
</phase_requirements>

## Standard Stack

### Core — 100% APIs de plataforma y código propio existente, CERO dependencias nuevas

| Tecnología | Versión | Propósito | Por qué es estándar aquí |
|------------|---------|-----------|--------------------------|
| CSS transform estático (`rotate()`) | Plataforma estable | Rotaciones zine de stickers (EST-03) | Costo cero tras paint (sin animación); patrón ya usado en todo el proyecto (`.note-card`, tabs, h2 por-vista) |
| CSS `::before`/`::after` | Estable | Tape en esquinas, pliegues, marcos | El patrón tape YA existe ×2 (`.note-card::before` boards.css, `.photo-card::before` slides.css) — se reutiliza el enfoque, no se inventa nada |
| CSS `clip-path: polygon()` ESTÁTICO | Estable (Baseline) | Bordes rasgados/bordes de sello en stickers | Estático = sin costo; prohibido ANIMARLO (presupuesto perf); soporte universal |
| SVG data-URI inline | Patrón del proyecto (Phase 2) | Stickers-ilustración sin assets | Mismo mecanismo que `punkFoto()` en config.js y la textura feTurbulence; offline-proof; est02 en verde |
| `public/` dir de Vite | 8.4.x (doc oficial fetch hoy) | README del regalo que viaja al dist | "Assets in this directory will be... copied to the root of the dist directory as-is" — verbatim de vite.dev/guide/assets (v8.4.2) |
| `prefers-reduced-motion` | Media Queries L5 (universal) | Opt-out del wobble (política ya vigente en slides.css y boards.css) | Accesibilidad de movimiento; el proyecto ya la aplica en las 2 hojas previas |
| Markdown plano | — | README/checklist de entrega | Documento humano; Vite NO procesa `.md` (lo copia raw) — perfecto |

### Supporting (ya existe — NO instalar nada)

| Tecnología | Versión | Propósito | Cuándo usar |
|------------|---------|-----------|-------------|
| Vite + vite-plugin-singlefile | 8.4.5 / 2.3.4 (instalados) | Build single-file file:// | Intacto; `npm run build` regenera dist y copia public/ |
| `scripts/validate.mjs` | existente (35 checks) | Checks nuevos needsFiles-gated | Mismo patrón `check(name, [needsFiles], fn)` de las 4 fases previas |
| Tokens `--punk-*` / `--font-*` | existentes | Paleta/fuentes de stickers | Única fuente de verdad (política EST-01, invariant vigente) |
| Facade `src/storage.js` | existente | Degrade con gracia si localStorage no opera | Ya probado por mus04 (mock quota/corrupto); Phase 4 NO toca storage |

### Alternativas Consideradas

| En vez de | Podría ser | Tradeoff |
|-----------|-----------|----------|
| **Stickers CSS puro + SVG data-URI inline (RECOMENDADA)** | PNGs reales en `public/` (el walk de est02 solo mira `src/`) | PNGs: viable a la letra (build:dist solo prohíbe .js/.css sueltos; file:// carga imágenes relativas), PERO rompe la promesa "un solo archivo" (el regalo deja de poder mandarse como un index.html por chat), agrega los únicos assets raster del proyecto contradiciendo el ethos "texturas 100% CSS", y el peso visual por sticker es mayor. CSS/data-URI: cero bytes extra de red, offline-proof, consistente con DEFAULT_PHOTOS. Descartada salvo decisión consciente del usuario |
| Rotaciones estáticas + wobble opcional | Librería de animación (GSAP/Animate.css) o Lottie | 60KB+ de librería para lo que 10 líneas de CSS hacen; pelea con el presupuesto transform/opacity y con file://; el proyecto ya decidió sin-librerías en Phases 2-3 |
| Stickers dentro de cada `.view` (RECOMENDADA) | Capa decorativa global body-level (fixed) | Global: riesgo de tapar player colapsado/nav/overlay + position:fixed dentro de vistas animadas con transform se comporta mal (lección documentada en index.html con #clear-overlay). Per-vista: el collage pertenece al contenido, glitch-ENTRA con la vista (energía zine gratis), cero riesgos de capa |
| `public/LEEME.md` (RECOMENDADA) | README.md solo en la raíz del repo | Raíz: no viaja con la carpeta copiada (criterio 2-3 piden que el README acompañe la entrega). public/: viaja a dist en cada build automáticamente. Ambas pueden coexistir (raíz = doc dev, public/LEEME = doc regalo) |
| Tape via pseudo-elementos del sticker | Imagen de cinta adhesiva (PNG/textura) | Imagen = asset (contradice est02 ethos); pseudo-elemento semitransparente rotado YA es el look del proyecto (note-cards/photo-cards) |

**Instalación:**

```bash
# NADA nuevo. Stack intacto desde Phase 1 (vite 8.4.5 + vite-plugin-singlefile 2.3.4 en devDependencies).
npm install   # solo si node_modules no existe (restaurar lockfile)
```

**Verificación de versiones:** no hay paquetes nuevos. Vite documentado hoy en v8.4.2 (el proyecto tiene ^8.4.5 — misma major, doc oficial aplicable). Las APIs de plataforma (transform estático, clip-path, pseudo-elementos, public dir, prefers-reduced-motion) son Baseline/universales en 2026.

## Architecture Patterns

### Estructura recomendada (delta sobre la existente)

```
index.html                    # MODIFICAR: hijos .sticker estáticos (aria-hidden="true") dentro de
                              #   cada .view (2-4 por vista) y opcionalmente 1-2 en #welcome-gate.
                              #   JAMÁS tocar los conteos (6 views/dots/aria-slide, 6 photo-card, 8 note-card)
src/
├── main.js                   # MODIFICAR 1 línea: import './styles/stickers.css' DESPUÉS de boards.css (cascada)
├── styles/
│   └── stickers.css          # NUEVO: rotaciones estáticas, tape propio de cada sticker, clip-path
│                             #   estático, pointer-events:none, (opcional) wobble transform-only
│                             #   + @media prefers-reduced-motion. Cero hex, solo var(--punk-*)
└── config.js                 # SIN CAMBIOS (los comentarios PEGÁ ACÁ ya son contrato mus02/nav07)
public/
└── LEEME.md                  # NUEVO: README del regalo — viaja a dist/LEEME.md en cada build
scripts/
└── validate.mjs              # MODIFICAR: +3 checks needsFiles-gated (est03:stickers, readme:gift,
                              #   delivery:readme-dist) — ver Validation Architecture
.planning/phases/04-.../
└── 04-0X-UAT.md              # CHECKPOINT final: flujo de entrega real en dispositivo (formato 03-03-UAT.md)
```

### Patrón 1: Anatomía de un sticker zine (elemento real, tape propio)

**Qué:** Cada sticker es un elemento HTML estático con clases modificadoras (mismo estilo declarativo que las texturas `.noise/.cardboard/.paper`). El sticker base define la disciplina (pointer-events, posición absoluta) y las variantes definen forma/rotación/contenido.

```html
<!-- Dentro de .view[data-view="1"], al final (los hijos posicionados no afectan el flujo) -->
<span class="sticker st-rot-l st-tape" aria-hidden="true">100% CASA</span>
<span class="sticker st-rot-r st-star" aria-hidden="true"></span>
```

```css
/* src/styles/stickers.css — esqueleto */
.sticker {
  position: absolute;            /* .view ya es position:relative vía .noise */
  pointer-events: none;          /* DISCIPLINA: jamás bloquear botones/dots/swipe/textarea */
  font-family: var(--font-gd);
  color: var(--punk-white);
  background: var(--punk-red);
  padding: 4px 10px;
  transform: rotate(-6deg);
  user-select: none;
}
.st-rot-l { transform: rotate(-8deg); }
.st-rot-r { transform: rotate(5deg); }

/* Tape en esquina: pseudo-elemento PROPIO del sticker (los de .view están ocupados) */
.st-tape::before {
  content: ''; position: absolute; top: -8px; left: 12px; width: 46px; height: 12px;
  background: var(--punk-paper); opacity: .75; transform: rotate(-3deg);
}

/* Borde rasgado ESTÁTICO (nunca animado) */
.st-star {
  width: 64px; height: 64px; padding: 0;
  background: var(--punk-paper);
  clip-path: polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%);
}

/* Sticker-ilustración: SVG data-URI inline (mismo mecanismo que la textura feTurbulence) */
.st-ray {
  width: 90px; height: 90px;
  background: url("data:image/svg+xml,...") center/contain no-repeat;
}

/* Wobble OPCIONAL: solo transform, lento, con opt-out (política de slides/boards) */
@keyframes sticker-wobble {
  0%, 100% { transform: rotate(-6deg) translateY(0); }
  50%      { transform: rotate(-4deg) translateY(-3px); }
}
.sticker.st-wobble { animation: sticker-wobble 7s ease-in-out infinite; }

@media (prefers-reduced-motion: reduce) {
  .sticker, .sticker::before { animation: none; transform: rotate(-4deg); }
}
```

**Reglas que el planner debe convertir en must-haves:**
- `pointer-events: none` y `aria-hidden="true"` en TODOS los stickers (decoración pura: fuera del árbol de accesibilidad y del hit-testing).
- Sin `z-index` (orden de DOM basta dentro de la vista) o como máximo ≤ 40 — jamás pisar player (50) / overlay (90) / gate (100).
- Rotación base = transform estático. Si hay wobble, SOLO transform en los keyframes, duración larga (≥ 6s, imperceptible como carga), y opt-out reduced-motion.
- Colores/fuentes exclusivamente `var(--punk-*)`/`var(--font-*)`.

### Patrón 2: ubicación de los stickers (per-vista, collage que glitch-ENTRA con el slide)

- **2-4 stickers por vista**, posicionados absolutos en las esquinas/márgenes de `.view` (que ya es `position: relative` por `.noise` — verificado en textures.css). No sobre el centro del contenido ni sobre los h2.
- Al estar DENTRO de `.view`, los stickers entran con la animación glitch de la vista (transform del ancestro) — collage con energía zine, costo cero adicional.
- Los stickers de la vista 6 (TABLEROS) deben evitar el área del canvas y del toolbar (no tapar herramientas; con `pointer-events:none` no bloquean el dibujo, pero visualmente sí pueden ensuciar).
- Gate (`#welcome-gate`): opcional 1-2 stickers fijos alrededor del "TOCÁ PARA ABRIR TU REGALO" (el gate es grid place-items:center; los stickers van absolute y mueren con el remove() del gate a 320ms — permitido, no es el iframe).
- **NO colocar stickers entre `</main>` y `<aside class="player-layer">`** ni después del aside: el check mus05 solo exige el ORDEN relativo main→cierre→aside (indexOf), así que técnicamente no lo rompería, pero ensuciaría la estructura R1/R2 sin necesidad.

### Patrón 3: README del regalo (`public/LEEME.md`)

**Qué:** El documento que viaja con la entrega (dist/LEEME.md tras cada build) y satisface los criterios 3 y 4. Secciones mínimas (cada una grep-eable por el check `readme:gift`):

```markdown
# LEEME — tu regalo punk 🎸

## Cómo abrirlo
Doble click en `index.html` (no hace falta servidor ni instalación).
Tu navegador recuerda tus dibujos y notas (localStorage): no borres los datos
del sitio si querés conservarlos. Exportá PNG como backup.

## Música (Spotify)
- Necesitás internet para la música y las fuentes.
- Sin sesión de Spotify Premium logueada en este navegador, el embed reproduce
  PREVIEWS de ~30 segundos por tema. Con sesión Premium logueada: temas completos.
- La playlist debe ser PÚBLICA para embeberse.

## Cambiar la playlist (2 formas)
1. Rápida (solo este navegador): slide "LA BANDA SONORA" → pegá la URL de una
   playlist pública → "cargar". Queda guardada en este navegador.
2. Permanente (para todas): abrí `src/config.js`, reemplazá la URL en
   `DEFAULT_PLAYLIST_URL` (comentario PEGÁ ACÁ) y corré `npm install` +
   `npm run build` → la carpeta `dist/` queda regenerada.

## Cambiar las fotos
`src/config.js` → `DEFAULT_PHOTOS` (comentario PEGÁ ACÁ TUS FOTOS): 6 entradas
con { src, caption, alt }. `src` acepta data-URI, ruta relativa o URL. Rebuild igual que arriba.

## Checklist de entrega (lo verificado y lo pendiente)
- ✅ Verificado en dispositivo: [completar según 04-UAT]
- ⏳ Pendiente del creador: playlist definitiva (DEFAULT_PLAYLIST_URL), fotos reales (×6)
```

**Por qué `public/` y no `dist/` directo:** `vite build` vacía `dist/` en cada corrida (emptyOutDir) — un README puesto a mano en dist se pierde en el próximo build. `public/` es tracked, sobrevive rebuilds, y Vite lo copia as-is (doc oficial v8.4.2 fetch hoy). El check `build:dist` sigue en verde: solo prohíbe `.js`/`.css` sueltos (validate.mjs línea 648).

### Patrón 4: checklist de entrega (criterio 4) — inventario de placeholders DECIDIDO

Estado real verificado hoy en el código:

| Artefacto | Estado | Dónde se documenta |
|-----------|--------|--------------------|
| `DEFAULT_PLAYLIST_URL` | Placeholder dev consciente (Today's Top Hits, pública) + comentario REEMPLAZAR — check mus02 exige el comentario PEGÁ ACÁ | LEEME.md sección "Cambiar la playlist" + UAT criterio 4 |
| `DEFAULT_PHOTOS` ×6 | SVG data-URI con captions zine ya escritos + "PEGÁ ACÁ TUS FOTOS" — check nav07 | LEEME.md sección "Cambiar las fotos" + UAT criterio 4 |
| Lorem ipsum (3 sliders) | **CONTENIDO DECIDIDO por constraint de PROJECT.md** ("Contenido: lorem ipsum en sliders de texto") — NO es placeholder sin decidir | UAT criterio 4 (dejar la distinción explícita para evitar re-litigio) |
| Textos de UI (gate, captions, botones) | Finales (escritos en Phases 1-3) | — |

### Anti-Patterns to Avoid

- **Sticker como `<section class="view">` o reutilizando clases del sistema** (`.noise`, `.view`, `.photo-card`, `.note-card`) → rompe conteos exactos (views:slider/aria:carousel/nav07/notes:list). Clases propias `.sticker/.st-*`.
- **Sticker con pointer-events por default (auto)** → tapa invisible que roba clicks/swipe a botones, dots y canvas. SIEMPRE `pointer-events: none`.
- **z-index de sticker ≥ 50** → pisa el player colapsado o compite con overlay/gate. Máximo 40, ideal sin z-index.
- **Pseudo-elementos de `.view` para stickers** (`::before`/`::after` de la vista) → están OCUPADOS (tachón glitch y textura noise). Tape/pliegues van en los pseudo-elementos DEL PROPIO sticker.
- **PNG/JPG en `src/` para stickers** → est02:textures EN ROJO (suite bloqueada). CSS/SVG data-URI únicamente.
- **README escrito directo en `dist/`** → el próximo `npm run build` lo borra (emptyOutDir). Vive en `public/`.
- **Animar clip-path/background/width/height** (p. ej. un "rasgado que se dibuja") → viola el presupuesto transform/opacity (criterio 1). Todo estático salvo wobble transform-only opcional.
- **`backdrop-filter` o filtros pesados por sticker** → repaint costoso en el dispositivo de entrega (probablemente modesto). Sin filtros; opacidad y transparencias simples.
- **Wobble infinito sin `prefers-reduced-motion`** → política de accesibilidad ya vigente en slides.css y boards.css; stickers.css no puede ser la excepción.
- **Check nuevo sin needsFiles** → `readme:gift` correría HOY y FALLARÍA (LEEME.md no existe). Gate `['public/LEEME.md']` → PENDING hasta la wave del README (patrón notes:board de Phase 3).
- **Aprovechar para "mejorar" player/vistas/nav** → Phase 4 es pulido decorativo + entrega; cualquier retoque de feature re-abre riesgos cerrados (R1-R3, reveal, guard). Las suites y contratos quedan intactos.

## Don't Hand-Roll

| Problema | No construir | Usar en su lugar | Por qué |
|----------|--------------|------------------|---------|
| Tape adhesivo | Imagen/textura de cinta (asset) o JS que la posicione | Pseudo-elemento semitransparente rotado (patrón note-card/photo-card YA en producción) | 3 líneas de CSS, look ya validado en el proyecto, cero assets |
| Bordes rasgados | SVGs recortados como archivos | `clip-path: polygon()` estático en el propio elemento | Baseline universal; estático = costo cero; el polígono vive en el CSS |
| Stickers ilustrados | PNGs/JPGs en src/ o public/ | SVG data-URI inline en el CSS | est02 exige 0 imágenes en src/; data-URI es offline-proof y el patrón del proyecto (punkFoto, feTurbulence) |
| Documento de entrega | Generador de docs, sitio de docs, PDF | Un `public/LEEME.md` plano | Vite lo copia as-is; markdown se lee en cualquier editor/GitHub; cero toolchain |
| Verificación de entrega | Test framework E2E (Playwright/etc.) | UAT manual estructurada (formato 03-03-UAT.md) | El flujo real (copiar carpeta → doble click en OTRO dispositivo → Spotify con cuenta real) es inherentemente humano+dispositivo; un E2E no reproduce la cuenta ni el hardware; el proyecto ya estandarizó pending-human-device-test en las 3 fases previas |
| Detección de localStorage roto | Nuevo código defensivo | La facade existente (`storageAvailable()`, degrade a false) | Ya probada por mus04 con mock de quota/corrupto; Phase 4 no toca storage |

**Key insight:** Phase 4 es la fase menos "librería" de todas: el pulido es CSS artesanal sobre patrones que el proyecto yavalidó 3 veces (tape, data-URI, rotación estática) y la entrega es disciplina documental (README + UAT), no código. El único trabajo "nuevo" real son ~80-120 líneas de stickers.css, ~15 elementos HTML y 3 checks en validate.mjs.

## Common Pitfalls

### Pitfall 1: Romper est02 con assets de sticker (EL riesgo de regresión de la fase)
**Qué pasa:** Alguien agrega `sticker-estrella.png` a `src/styles/` → `est02:textures` FALLA (`walk('src', imágenes) === 0`) y la suite completa queda roja.
**Por qué:** el check cuenta TODAS las extensiones de imagen bajo `src/` (png/jpg/jpeg/gif/webp/avif/bmp/ico).
**Cómo evitarlo:** stickers = CSS puro + SVG data-URI inline. La única vía para PNGs sería `public/` (el walk no mira public/) — descastada en Alternativas y recomienda­da EN CONTRA.
**Señales:** `❌ est02:textures: texturas 100% CSS: hay imágenes en src/ → ...`

### Pitfall 2: Stickers que secuestran la interacción
**Qué pasa:** Un sticker grande sobre el área de dots/canvas/form hace que clicks y swipes "no respondan" a veces.
**Por qué:** los elementos HTML reciben pointer events por default; un `position:absolute` sin `pointer-events:none` es una tapa invisible.
**Cómo evitarlo:** `pointer-events: none` en la clase base `.sticker` (no opcional, no por-variante). Verificación manual del UAT: clickear TODOS los botones/dots con stickers visibles.
**Señales:** clicks fantasma cerca de esquinas; swipe no dispara desde ciertas zonas.

### Pitfall 3: Conteos exactos del HTML movidos por los stickers
**Qué pasa:** `❌ views:slider` (6≠7) o `❌ aria:carousel` o `❌ nav07:photos` tras editar index.html.
**Por qué:** un sticker envuelto en `<section class="view">`, o un sticker que reutiliza `class="photo-card"`/`class="nav-dot"`, o un copy-paste que duplica `aria-roledescription="slide"`.
**Cómo evitarlo:** stickers exclusivamente como `<span class="sticker ...">` (o `<div>`), hijos de las vistas existentes, con clases `.st-*` nuevas. Correr `node scripts/validate.mjs` tras CADA edición de index.html.
**Señales:** cualquier check con conteo en rojo.

### Pitfall 4: README perdido en el pipeline de build
**Qué pasa:** El README del regalo no está en la carpeta que se copia (criterio 3 falla), o desaparece en el siguiente build.
**Por qué:** escrito en la raíz (no viaja) o directamente en `dist/` (borrado por emptyOutDir).
**Cómo evitarlo:** `public/LEEME.md` — Vite lo copia as-is a la raíz de dist en cada build (doc oficial). Check `delivery:readme-dist` lo verifica sobre el dist fresco.
**Señales:** `dist/LEEME.md` ausente tras `npm run validate`.

### Pitfall 5: Wobble que degrada la performance o la accesibilidad
**Qué pasa:** 15 stickers con animaciones infinitas cortas, o con keyframes que animan propiedades no-compositadas → jank en el dispositivo de entrega / criterio 1 comprometido; o wobble sin opt-out → problema de movimiento para el receptor.
**Cómo evitarlo:** wobble SOLO transform, duración ≥ 6s, aplicado a pocas piezas (2-4), con `@media (prefers-reduced-motion: reduce)` que lo apague. Todo lo demás estático.
**Señales:** DevTools Performance muestra repaints continuos; animación molesta tras 1 minuto de uso.

### Pitfall 6: Asumir que localStorage "viaja" con la carpeta (o que está garantizado por spec)
**Qué pasa:** Sorpresa en el dispositivo: los dibujos de prueba del creador no aparecen (correcto), o se asume que file://+localStorage está garantizado y no se prueba.
**Por qué:** localStorage es partición POR ORIGEN del navegador (MDN fetch hoy); bajo `file:` el origen es implementation-defined (WHATWG fetch hoy). Los datos viven en el navegador, no en la carpeta.
**Cómo evitarlo:** UAT explícita: en la carpeta copiada → dibujar → F5 → persiste; cerrar navegador → reabrir → persiste (misma máquina/navegador). Documentar en LEEME que los datos son del navegador (y que PNG export es el backup).
**Señales:** expectativa errónea en el checklist; UAT sin paso de persistencia post-copia.

### Pitfall 7: El receptor ve solo previews de 30s y cree que el regalo "está roto"
**Qué pasa:** Primera impresión arruinada por una expectativa no documentada.
**Por qué:** el embed de Spotify reproduce previews ~30s sin sesión Premium logueada en ESE navegador (blocker conocido desde Phase 1, pendiente de validar con la cuenta real del receptor).
**Cómo evitarlo:** LEEME.md lo documenta ARIBA de todo lo demás (sección Música); la UAT de dispositivo verifica el playback con la playlist actual y registra qué se escuchó (preview vs completo) según el login del receptor.
**Señales:** UAT sin registro del estado de sesión del receptor.

### Pitfall 8 (menor): Sticker-ilustración con SVG data-URI mal escapado
**Qué pasa:** El sticker no se ve (background 404-interno) o el CSS se rompe.
**Por qué:** data-URI sin `encodeURIComponent`-equivalente manual (los `#` de colores hex SIN URL-encode cortan la URI).
**Cómo evitarlo:** en data-URIs escritos a mano en CSS, URL-encodear `%23` para cada `#` (el proyecto ya lo hace en textures.css: `url(%23n)`) y usar comillas simples dentro de `url("...")`. Copiar el patrón existente, no inventar escaping.
**Señales:** sticker invisible; consola con error de URI.

## Code Examples

Verificados contra el código real del proyecto (leído completo hoy) y docs oficiales. Los esqueletos completos están en Architecture Patterns (Patrones 1-3). Los 3 más críticos:

### Sticker base con disciplina completa (fuente: patrón consolidado del proyecto)

```css
/* La clase base concentra TODA la disciplina; las variantes solo decoran */
.sticker {
  position: absolute;
  pointer-events: none;      /* jamás bloquear UI */
  user-select: none;
  font-family: var(--font-gd);
  color: var(--punk-white);
  background: var(--punk-red);
  transform: rotate(-6deg);  /* estático: costo cero tras paint */
}
```

### Tape propio del sticker (fuente: boards.css .note-card::before, en producción desde Phase 3)

```css
.st-tape::before {
  content: ''; position: absolute; top: -8px; left: 12px; width: 46px; height: 12px;
  background: var(--punk-paper); opacity: .75; transform: rotate(-3deg);
}
```

### SVG data-URI en CSS con escaping correcto (fuente: textures.css .noise, en producción desde Phase 1)

```css
.st-ray {
  width: 90px; height: 90px;
  background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Cpath d='M10 80 L50 15 L90 80 Z' fill='none' stroke='%23e01e1e' stroke-width='6'/%3E%3C/svg%3E") center/contain no-repeat;
}
/* OJO: %23 para cada # de color hex; comillas simples dentro de url("...") */
```

## State of the Art

| Enfoque viejo | Enfoque actual | Cuándo cambió | Impacto |
|--------------|----------------|---------------|---------|
| Stickers/collage con imágenes PNG | CSS puro (transform/clip-path/pseudo-elementos) + SVG inline | Práctica estable 2020s (estética zine CSS) | Este proyecto ya vive en CSS-only desde Phase 1; EST-03 lo extiende |
| Documentación de entrega en PDF/sitio | Markdown plano que viaja con el artefacto | Estable | public/LEEME.md viaja en cada build |
| localStorage bajo file:// "debería funcionar" | Spec: origen file = implementation-defined → se PRUEBA en el dispositivo objetivo | Siempre fue así; la spec WHATWG vigente (fetch hoy) lo mantiene | La UAT del dispositivo ES la verificación (criterio 2 bien diseñado) |
| E2E automatizado para flujos de entrega | UAT manual estructurada pending-human-device-test | Decisión de proyecto (Phases 1-3) | Consistencia: 4ta UAT con el mismo formato |

**Deprecated/outdated:** nada relevante entra a esta fase. Sin librerías nuevas, sin APIs nuevas.

## Open Questions

1. **¿Cuántos stickers y qué composición exacta por vista?**
   - Qué sabemos: 2-4 por vista es el rango sano (collage sin ruido); clases .st-* reutilizables; el look es sensorial.
   - Qué falta: decisión visual concreta (cuáles textos/frases llevan los stickers — p. ej. "100% CASA", "SIDE A", fechas, símbolos).
   - Recomendación: planner define un set base (4-6 variantes CSS) y las distribuye; el copy de stickers en minúsculas/zine, consistente con captions existentes. Checkpoint visual en la UAT.

2. **¿Wobble idle o todo estático?**
   - Qué sabemos: el criterio 1 exige "sin degradar performance (solo transform/opacity)" — un wobble transform-only largo cumple; estático puro es aún más seguro.
   - Qué falta: preferencia estética del planner/usuario.
   - Recomendación: todo estático por default + wobble opcional en 2-3 piezas estrella, siempre con opt-out reduced-motion. Si se duda: estático (el regalo ya tiene glitch en cada navegación — suficiente movimiento).

3. **¿Stickers también en el welcome gate?**
   - Qué sabemos: el gate se remove() a 320ms tras el click (permitido — no es el iframe); es la primera impresión.
   - Qué falta: decisión estética.
   - Recomendación: sí, 1-2 stickers absolutos alrededor del título (primera impresión zine). Riesgo cero (pointer-events:none).

4. **¿Check `delivery:readme-dist` (dist/LEEME.md existe tras build) o basta `readme:gift` sobre public/?**
   - Qué sabemos: readme:gift valida CONTENIDO; no valida que el copy public→dist ocurrió de verdad en esta versión de Vite.
   - Qué falta: nada técnico — es disciplina de verificación.
   - Recomendación: agregar ambos (el de dist es 3 líneas y convierte el criterio "el README viaja con la entrega" en automatizado sobre el build fresco; needsFiles ['dist/LEEME.md'] → PENDING hasta el primer build con public/LEEME.md).

5. **¿Root README.md adicional para desarrolladores?**
   - Qué sabemos: el repo no tiene ningún README hoy (verificado); LEEME.md es recipient-facing.
   - Qué falta: si el creador quiere doc dev (comandos, estructura).
   - Recomendación: opcional y barato (10 líneas: dev/build/validate + estructura); el planner decide. NO es requisito de ningún criterio.

## Validation Architecture

> Nyquist habilitada (`workflow.nyquist_validation: true` en config.json). Se EXTIENDE la infraestructura existente (`scripts/validate.mjs` + `vite build`) — cero frameworks nuevos. Lo sensorial (look zine, fluidez, doble click real, audio con playlist real en el dispositivo del receptor) es inherentemente manual-browser/dispositivo → UAT pending-human-device-test.

### Test Framework

| Property | Value |
|----------|-------|
| Framework | Script propio `scripts/validate.mjs` (Node ≥ 20, `node:assert`) + `vite build` — SIN dependencias nuevas |
| Config file | ninguno (script plano, igual que Phases 1-3) |
| Quick run command | `node scripts/validate.mjs` (checks estáticos + units, < 5s) |
| Full suite command | `npm run validate` (= `vite build` + script sobre dist fresco, < 30s) |
| Estado hoy (verificado en vivo) | 35 ok · 0 pendientes · 0 fallas |

### Phase Requirements → Test Map

| Req | Comportamiento | Test Type | Comando automatizado / método | ¿Existe? |
|-----|----------------|-----------|-------------------------------|----------|
| EST-03 (estática) | Stickers presentes, decorativos, con rotación y tape, sin bloquear UI | static-grep | check `est03:stickers` (needsFiles: `['src/styles/stickers.css', 'index.html']`): (a) index.html contiene ≥ 6 elementos `class="sticker` todos con `aria-hidden="true"`; (b) stickers.css contiene `pointer-events: none`, `position: absolute`, `rotate(`, y `::before` de tape; (c) `z-index` en stickers.css: 0 ocurrencias o todas ≤ 40 (assert numérico simple: si aparece `z-index:` su valor ≤ 40); (d) keyframes del archivo SOLO transform/opacity — 0 `background-position`, 0 `width:`/`height:`/`clip-path` DENTRO de bloques @keyframes; (e) 0 `transition: all`; (f) 0 hex `#[0-9a-fA-F]{3,6}` (todo via var(--punk-*)); (g) `prefers-reduced-motion` presente si hay `animation:` | ❌ Wave 0 (PENDING hasta stickers.css) |
| EST-03 (guard est02) | Stickers SIN imágenes en src/ | heredado | `est02:textures` SIGUE en verde SIN modificaciones (walk src/ === 0 imágenes) — LA GARANTÍA YA ESTÁ AUTOMATIZADA | ✅ existe |
| EST-03 (canvas taint) | Ningún drawImage nuevo | heredado | graf:eraser/graf:persist siguen en verde; adicional: la suite ya no tiene check de drawImage — el check `est03:stickers` puede sumar assert `count(joint, 'drawImage') === 0` sobre todo src/ (defensa de la advertencia de auditoría) | ❌ Wave 0 (incluido en est03:stickers) |
| EST-03 (performance) | Fluidez visual sin jank | manual-browser | UAT: navegación de 6 vistas con stickers + DevTools Performance sin repaints continuos; feel punk intacto (sensorial — criterio 1) | manual |
| (Criterio 2) | Flujo real: copiar carpeta → doble click → todo funciona bajo file:// | manual-dispositivo + build proxy | UAT del dispositivo real (checklist pending-human-device-test): copiar dist/ a otra carpeta → doble click → sin flash blanco → gate → música → 6 vistas → dibujo/nota → F5 → persiste. Proxy automatizado: `build:dist` en verde (singlefile integrity) | manual + ✅ build:dist |
| (Criterio 2, persistencia) | localStorage operativa bajo file:// en el navegador del receptor | manual-dispositivo | UAT: dibujar → F5 → reaparece; cerrar y reabrir el navegador → reaparece; DevTools Application → claves `punk:v1:*` presentes (justificación manual-only: el origen file:// es implementation-defined — WHATWG fetch hoy — solo el dispositivo real la verifica) | manual |
| (Criterio 3) | README documenta previews/login + cómo cambiar playlist | static-grep | check `readme:gift` (needsFiles: `['public/LEEME.md']`): el archivo contiene `DEFAULT_PLAYLIST_URL`, `30 seg` (o "30 segundos"/"previews"), `doble click`, `PEGÁ ACÁ` (playlist y fotos), `DEFAULT_PHOTOS`, `npm run build`, `localStorage` | ❌ Wave 0 (PENDING hasta LEEME.md) |
| (Criterio 3) | README viaja con la entrega | build + static | check `delivery:readme-dist` (needsFiles: `['dist/LEEME.md']`): dist/LEEME.md existe tras el build (verifica el copy public→as-is de Vite 8 en la práctica) | ❌ Wave 0 (PENDING hasta primer build con public/) |
| (Criterio 3) | Playback con la playlist actual en el dispositivo real | manual-dispositivo | UAT: abrir en el navegador del receptor, tocar para escuchar, registrar qué suena (preview ~30s vs completo, según login Premium) + que la playlist sea pública/embebible (blocker conocido desde Phase 1) | manual |
| (Criterio 4) | Checklist de entrega: placeholders decididos/identificados | static + manual | existentes: mus02 (PEGÁ ACÁ + DEFAULT_PLAYLIST_URL), nav07 (PEGÁ ACÁ TUS FOTOS + DEFAULT_PHOTOS) ✅; manual: UAT criterio 4 inventaría los 3 items (playlist pendiente/documentada, fotos ×6 identificadas, lorem = decidido por constraint) | ✅ parcial + manual UAT |
| (Regresión global) | Nada de Phases 1-3 se rompe con el pulido | heredado | LOS 35 checks existentes quedan INTACTOS y en verde en cada tarea (conteos exactos, mus05 prohibiciones, reveal guard, etc.) | ✅ existe |

### Sampling Rate

- **Per task commit:** `node scripts/validate.mjs` (< 5s — invariantes + conteos + checks nuevos en verde/PENDING)
- **Per wave merge:** `npm run validate` (build + todos los checks sobre dist fresco, incluido delivery:readme-dist cuando exista, < 30s)
- **Phase gate:** suite completa verde (38 checks esperados: 35 + 3 nuevos) + **UAT del dispositivo real** — los 4 criterios de éxito uno a uno, con el flujo de entrega real (copiar → doble click) como paso central — + mark-complete de EST-03 (34/34 v1) para el cierre del milestone

### Wave 0 Gaps

- [ ] `scripts/validate.mjs` — sumar `est03:stickers` (con assert drawImage===0 y disciplina de z-index/pointer-events/keyframes), `readme:gift`, `delivery:readme-dist` — TODOS needsFiles-gated → PENDING hoy, sin romper los 35 existentes
- [ ] `src/styles/stickers.css` — no existe (se crea en Wave 1; el check queda PENDING hasta entonces)
- [ ] `public/LEEME.md` — no existe (se crea en Wave 2; readme:gift PENDING hasta entonces); el directorio `public/` tampoco existe todavía (Vite lo detecta solo al existir)
- [ ] Framework install: NINGUNO — la infraestructura ya existe (Node + validate.mjs + vite); solo se extiende

*(Los stickers HTML/CSS y el LEEME son Wave 1+; la infraestructura de validación es lo único que Wave 0 deja listo — mismo patrón de las 3 fases previas.)*

**Lo que SOLO puede verificarse manual/browser/dispositivo (checklist de fase — se formaliza en 04-0X-UAT.md):**
1. El look zine SE SIENTE terminado (stickers/tape/collage sensorial — criterio 1) y no tapa contenido ni controles.
2. Performance fluida con stickers (navegación glitch + dibujo en canvas sin jank — criterio 1).
3. **Flujo de entrega real:** copiar la carpeta dist/ a otra ubicación → doble click → sin flash blanco → gate → música → sliders → dibujo/nota → F5 → persiste (criterio 2 — el paso central de la fase).
4. Playback en el navegador/dispositivo de entrega con la playlist actual, registrando preview (~30s) vs completo según login Premium del receptor (criterio 3).
5. LEEME.md leído "con ojos de receptor": ¿entende cómo abrir, qué esperar de Spotify, cómo cambiar playlist/fotos? (criterio 3).
6. Checklist de entrega: inventario de placeholders completo y sin sorpresas (criterio 4).
7. (Heredado, sigue pendiente de dispositivo): los 3 UATs previos (01-04, 02-03, 03-03) pueden recorrerse completos en la misma sesión del dispositivo — la entrega final es EL momento de cerrarlos.

## Sources

### Primary (ALTA — verificadas en vivo HOY, 2026-12-22)

- Código real del proyecto leído completo HOY: index.html (6 vistas + gate + player-layer + overlay, conteos exactos, estilo crítico inline), src/config.js (DEFAULT_PLAYLIST_URL placeholder dev + DEFAULT_PHOTOS ×6 con PEGÁ ACÁ), src/styles/tokens.css (8 tokens de color + 5 de fuente), src/styles/textures.css (.noise/.cardboard/.paper + data-URI feTurbulence con escaping %23), src/styles/slides.css (tachón ::before + reduced-motion + tape photo-card), src/styles/boards.css (tape note-card + overlay fixed z-90 + canvas touch-action), src/main.js (orden de boot + cascada de imports), scripts/validate.mjs (35 checks línea por línea: est02 walk de imágenes, mus05 prohibiciones DOM, conteos exactos, build:dist walk dist .js/.css)
- Suite ejecutada en vivo HOY: `node scripts/validate.mjs` → **35 ok · 0 pendientes · 0 fallas**; dist/index.html 38.1 KB fresco
- Vite oficial — [Static Asset Handling / The public Directory](https://vite.dev/guide/assets.html#the-public-directory) (fetch hoy, doc v8.4.2): "Assets in this directory will be served at root path `/` during dev, and **copied to the root of the dist directory as-is**" — base del patrón public/LEEME.md
- WHATWG HTML Standard — [Origins](https://html.spec.whatwg.org/multipage/origin.html) (fetch hoy, Living Standard 21-dic-2026) + MDN [Origin header](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Origin) (fetch hoy, act. ago-2026): los orígenes de esquemas fuera de http/https/ftp/ws/wss (incluido `file`) son **opaque/null / implementation-defined** → localStorage bajo file:// NO está garantizado por spec → la verificación es el dispositivo real (criterio 2)

### Secondary (MEDIA-ALTA — patrones de plataforma estables, consistentes con fuentes oficiales)

- MDN [Web Storage API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Storage_API) (fetch hoy, act. feb-2025): localStorage particionado por origen, persiste entre reinicios del navegador; modo privado/incógnito lo trata como sessionStorage (se borra al cerrar) → notas para LEEME y UAT
- CSS transform estático, clip-path estático, pseudo-elementos, prefers-reduced-motion — Baseline universal 2026, ya en producción en este proyecto (slides.css/boards.css)

### Tertiary (MEDIA — conocimiento estable de entrenamiento, marcado para confirmar en el UAT del dispositivo)

- Comportamiento concreto de localStorage bajo file:// por navegador (Chrome/Edge/Firefox/Safari lo soportan; Chrome históricamente lo particiona compartido entre páginas file://) — implementation-defined por spec: NO se afirma como garantía, SE PRUEBA en el dispositivo (paso central del UAT)
- Política de previews del embed de Spotify (~30s sin sesión Premium logueada, playlist pública requerida) — heredada del blocker de Phase 1 (STATE.md); se confirma con la playlist/cuenta real del receptor en el UAT

## Metadata

**Confidence breakdown:**
- Standard stack: ALTA — cero dependencias nuevas; todo es plataforma Baseline o patrón ya en producción en este mismo repo (tape/data-URI/rotación/validate.mjs); public-dir verificada contra doc oficial de Vite hoy
- Architecture: ALTA — los stickers se apoyan en 3 patrones ya validados en producción (note-card tape, photo-card tape, glitch transform); el README viaja por un mecanismo documentado por Vite oficialmente hoy
- Pitfalls: ALTA — los 3 críticos (est02 assets, pointer-events/conteos, README en dist) tienen prevención estructural verificada contra el validador real línea por línea
- localStorage-file:// y previews Spotify: MEDIA — implementation-defined/heredado; su verificación ES el UAT en dispositivo (diseño correcto del criterio, no un hueco)

**Research date:** 2026-12-22
**Valid until:** cierre de la fase (días) — el proyecto es de timeline Navidad; ningún hallazgo depende de librerías que evolucionen (cero deps nuevas)
