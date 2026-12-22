# Phase 2: Sliders de Contenido Punk — Research

**Researched:** 2026-12-21
**Domain:** Sistema de navegación de sliders vanilla (W3C APG Carousel Pattern + Pointer Events + CSS steps/glitch) sobre el shell SPA de Phase 1, con re-validación del contrato del reproductor persistente
**Confidence:** ALTA (W3C APG Carousel re-fetch HOY; MDN lazy-loading re-fetch HOY — act. nov 2026; resto = patrones de plataforma estables + código real de Phase 1 leído completo)

## Summary

Phase 2 convierte el test de humo de Phase 1 (4 vistas placeholder alternando `hidden`) en el sistema de navegación real: **5 vistas estáticas** (3 sliders de texto con fuentes distintas, 1 carrusel de fotos, 1 vista Spotify que REVELA el reproductor persistente), navegadas por botones prev/next punk, dots clicables + contador "3/5", teclado ←/→ con guard de foco, swipe Pointer Events con umbral ~50px, y transición glitch con carácter (NO fade corporativo). Todo el dominio son **features de plataforma estables** (Pointer Events, `loading="lazy"`, scroll-snap, CSS `steps()`/keyframes, ARIA roles): **cero dependencias nuevas** — el stack de Phase 1 (Vite 8.4.5 + singlefile + vanilla ES modules) queda intacto.

La decisión estructural más importante: **seguir el contrato de Phase 1 de "HTML estático + toggle de clases, el JS nunca genera DOM"**. Las 5 vistas, los dots y los captions van HARD-CODEADOS en `index.html`; el JS solo alterna `hidden`/clases/atributos y actualiza `textContent`. Esto no es solo estética: el validador `mus05` de Phase 1 **prohíbe en TODO `src/**/*.js`** `innerHTML`, `appendChild`, `removeChild`, `import()` dinámico y `.destroy(` — cualquier slider que genere marcado por JS rompe la suite. La música-que-no-se-corta se re-valida gratis: si las vistas nunca tocan el subárbol del player (y no lo tocan: son secciones hermanas), el iframe ni se entera de la navegación.

El único cambio estructural delicado es el **contrato del validador**: el check `views:placeholder` aserte EXACTAMENTE 4 secciones `.view` y exige que `src/views/placeholder.js` cablee la nav. Phase 2 pasa a 5 vistas y a un módulo real → el check debe actualizarse **en la misma tarea** que cambia el HTML (nunca dejar la suite roja, jamás debilitarlo: el nuevo check debe exigir MÁS — 5 vistas + ARIA del APG + dots — no menos).

**Primary recommendation:** Slider hand-rolled en dos módulos — `src/views/sliderCore.js` (puro, testeable en Node: matemática circular de índice, clasificador de swipe con umbral 50px, predicado de guard de foco) + `src/views/slider.js` (DOM wiring: hidden/clases, keydown con guard, pointer events, dots) — siguiendo exactamente el patrón que Phase 1 usó con `normalize.js`/`service.js`. Carrusel interno de fotos: **CSS scroll-snap nativo** (cero JS). Placeholder de fotos: **SVG data-URI como constantes** (offline-proof, sin assets, reemplazables como la playlist). Transición: salida instantánea (corte seco) + entrada glitch `steps()` 250-350ms solo transform/opacity.

## Restricciones de la Fase (heredadas de Phase 1 + orquestador)

> No existe CONTEXT.md para esta fase (no hubo `/gsd-discuss-phase`). Estas restricciones vienen del orquestador, de STATE.md (decisiones de Phase 1) y del código real — el planner DEBE honrarlas:

1. **R1-R3 intocables:** el player vive en `.player-layer` FUERA de `#view-container`, hermano posterior, nunca reparentado. El slider Spotify **REVELA** el reproductor persistente (auto-expandir si está colapsado); **NUNCA monta su propio embed** (un solo `createController`, guard existente).
2. **Prohibiciones del validador mus05** (grep sobre todo `src/**/*.js`): `innerHTML`, `appendChild(`, `removeChild(`, `.destroy(`, `import(` dinámico → el JS de sliders solo alterna clases/atributos/`hidden`/`textContent` sobre HTML estático.
3. **El check `views:placeholder` es el contrato:** cuenta `<section class="view` === 4 y exige `nav-prev`/`nav-next`/`nav-counter` + wiring en `placeholder.js`. Phase 2 (5 vistas + módulo nuevo) debe actualizar ese check ATÓMICAMENTE con el cambio de HTML, fortaleciéndolo (5 vistas + ARIA + dots), jamás debilitándolo (prohibido `>= 4`).
4. **W3C APG Carousel Pattern** (fetch hoy): navegación 100% manual — **sin auto-rotación** (decisión de alcance en REQUIREMENTS.md Out of Scope; teclados/lectores de pantalla + compite con la música).
5. **Fuentes ya cargadas** en index.html (5 familias Google Fonts, todas weight 400, `display=swap`); tokens ya definidos en `tokens.css`: `--font-gd`, `--font-gd-alt`, `--font-p5`, `--font-p5-alt`, `--font-body` (verificado en el archivo real). NO agregar fuentes nuevas.
6. **Presupuesto de performance de Phase 1:** solo se animan `transform`/`opacity` (texturas estáticas, jamás animar background-position). Los colores/fuentes SOLO vía `var(--punk-*)`/`var(--font-*)` (grep de 0 hex en CSS fuera de tokens es invariant vigente de hecho).
7. **Sin `confirm()`/`alert()` nativos**, sin sonidos UI, sin librerías (Swiper descartado en research de proyecto — el gesto es ~50 líneas vanilla).
8. **Entrega `file://`:** solo imports estáticos (los chunks de `import()` dinámico no se inlinean bajo singlefile — ya prohibido por mus05); `loading="lazy"` y data-URIs funcionan bajo `file://` (README del plugin verificado en Phase 1: requests externos ✅, assets relativos ✅).
9. **Las fotos placeholder serán reemplazadas por el usuario** → definir como CONSTANTES editables (patrón idéntico a `DEFAULT_PLAYLIST_URL` en `src/config.js`, con comentario prominente).
10. **El selector de playlists puede mudarse** al slider Spotify (ROADMAP: "sirve de marco definitivo para el selector") — mover el `#playlist-form` del panel del player a la vista 5 es SEGURO (es un form HTML plano, no el iframe; los IDs no cambian → el wiring de `main.js` sigue funcionando; ningún check referencia `playlist-form`; `#embed-iframe` queda en `.player-layer` → mus05 sigue en verde). Decisión del planner.

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| NAV-01 | Botones prev/next visibles con estilo punk navegan entre slides | `<button>` nativos existentes (`#nav-prev`/`#nav-next`) re-estilizados punk en shell.css/slides.css; APG: botones nativos recomendados; la activación NO mueve el foco (comportamiento default de botones) |
| NAV-02 | Indicador de posición (puntos/contador "3/5") con salto directo al clickear | Dots = botones nativos agrupados (APG "Grouped carousel": grupo con aria-label "Elegir slide", botón actual con `aria-disabled="true"` — NO `disabled` HTML para mantenerlo en el tab); contador `#nav-counter` ya existe; índice circular en `sliderCore.js` (puro, testeado) |
| NAV-03 | Teclado ←/→ cambia slide sin interferir con textarea/canvas | `keydown` en `document` con guard: `isTypingTarget(tagName)` (INPUT/TEXTAREA/SELECT/CANVAS/isContentEditable → ignorar) — predicado PURO testeable en Node; escrito ya para Phase 3 (el canvas no existe todavía pero el guard sí) |
| NAV-04 | Swipe táctil con umbral ~50px (Pointer Events) | `pointerdown`/`pointerup` sobre `#view-container`; clasificador puro `classifySwipe({dx, dy, threshold: 50})` → 'next'/'prev'/null con dominancia horizontal (|dx|>|dy|); `touch-action: pan-y` en el contenedor; ignorar pointerdown sobre elementos interactivos |
| NAV-05 | Transición punk (corte seco/glitch/tachon), NO fade corporativo | CSS puro: salida instantánea (`hidden` = corte seco, gramática de cine punk) + entrada con `@keyframes` glitch `steps(3-5)` 250-350ms (jitter de translateX + skew + flicker de opacity con pasos discretos); solo transform/opacity; clases direccionales `.enter-right`/`.enter-left` removidas en `animationend` |
| NAV-06 | 3 sliders de texto lorem en 3 fuentes distintas (GD / P5) | Extender el patrón existente de shell.css (`.view[data-view=N] h2` ya varía la fuente) a tipografía por-slide completa vía tokens: `--font-gd`, `--font-gd-alt`, `--font-p5`, `--font-p5-alt` (+ `--font-body` para párrafos); cero fuentes nuevas |
| NAV-07 | Carrusel de imágenes placeholder con lazy loading y captions zine | Fotos = CONSTANTES data-URI SVG (offline-proof, sin assets, estilo punk determinista) en `<img loading="lazy" width height>`; carrusel interno = **CSS scroll-snap** (cero JS); captions `figcaption` estilo zine (Special Elite + rotación + tape CSS); el usuario reemplaza las constantes después |
| (MUS-05 re-validación) | La música jamás se corta con navegación real | Garantizado por estructura: las vistas son hermanas estáticas del player y el JS no genera DOM (mus05 vigente); test de humo manual: play → navegar las 5 vistas → DevTools: mismo nodo iframe |
</phase_requirements>

## Standard Stack

### Core — 100% APIs de plataforma, CERO dependencias nuevas

| Tecnología | Versión | Propósito | Por qué es estándar aquí |
|------------|---------|-----------|--------------------------|
| Pointer Events | Level 2 (universal en browsers 2026) | Swipe unificado mouse+touch (NAV-04) | Una sola API para ambos; el proyecto ya la usa en Phase 3 para el canvas; MDN/W3C estable |
| `loading="lazy"` | HTML spec (html.spec.whatwg.org #lazy-loading-attributes) | Lazy loading de fotos (NAV-07) | Soporte universal desde 2022-2023 (Chrome/FF 2020, Safari 16.4); MDN act. nov-2026 re-fetch hoy |
| CSS scroll-snap | CSS Scroll Snap Module (estable) | Carrusel interno de fotos (NAV-07) | Nativo, cero JS, touch-swipe gratis, funciona bajo `file://` |
| CSS `@keyframes` + `steps()` | CSS Animations Level 1 | Transición glitch (NAV-05) | `steps()` = movimiento DISCRETO (anti-fade corporativo por diseño); solo propiedades compositadas |
| W3C ARIA APG Carousel | APG (fetch hoy 2026-12-21) | Estructura accesible: roles/estados/labels | La referencia normativa que REQUIREMENTS.md cita; versión "Grouped" (dots como botones) |
| `keydown` + `document.activeElement` | DOM UI Events (estable) | Navegación por teclado con guard (NAV-03) | API de plataforma de ~décadas; el guard es un predicado de tagName |
| SVG data-URI | URL-encoding estándar (`encodeURIComponent`) | Placeholders de fotos sin assets | Cero bytes de red, determinista, punk-estilizable, sobrevive el build singlefile, funciona offline |

### Supporting (ya existe de Phase 1 — NO reinstalar nada)

| Tecnología | Versión | Propósito | Cuándo usar |
|------------|---------|-----------|-------------|
| Vite + vite-plugin-singlefile | 8.4.5 / 2.3.4 (instalados) | Build single-file file:// | Intacto; `npm install` NO agrega nada |
| `node:assert` en `scripts/validate.mjs` | existente | Unit del sliderCore puro + nuevos checks estáticos NAV | Mismo patrón que mus03/mus04 |
| Tokens `--punk-*` / `--font-*` | existentes | Paleta y tipografías por slide | Única fuente de verdad (EST-01/04/05/06) |
| Google Fonts (5 familias ya cargadas) | existentes | Fuentes de los 3 sliders de texto | No tocar el link de fonts en index.html |

### Alternativas Consideradas

| En vez de | Podría ser | Tradeoff |
|-----------|-----------|----------|
| Slider hand-rolled (~150 líneas en 2 módulos) | Swiper 14 (lib popular) | Swiper = ~60KB + DOM generado por JS (rompe mus05: usa clones/appendChild) + pelea con la estética; research de proyecto ya lo descartó ("solo si se exigen gestos complejos") |
| Scroll-snap para el carrusel de fotos | Mini-carrusel JS con dots propios | Duplicaría la maquinaria de nav dentro de una vista; scroll-snap es nativo, touch gratis y cero mantenimiento |
| SVG data-URI placeholders | picsum.photos (URLs externas) | picsum: necesita red (el regalo igual la necesita por Spotify, PERO: fotos aleatorias no controladas — pueden mostrar rostros/temas que chocan con el zine) + servicio externo que puede cambiar. Data-URI: offline-proof, determinista, estilizado punk, instructivo ("pegá tu foto acá"). El usuario reemplaza la constante igual en ambos casos |
| Salida instantánea + entrada glitch | Cross-fade simultáneo de 2 vistas | El cross-fade requiere overlap con position:absolute + z-index (complejidad de layout) y ES el fade corporativo prohibido; el corte seco de salida es MÁS punk y trivial |
| `setTimeout` en JS para limpiar clase de animación | `animationend` event | `animationend` es más robusto (no depende de sincronizar duración en 2 lugares); usar event, con fallback de timeout si el evento no llega (pestaña en background) |

**Instalación:**

```bash
# NADA nuevo. El stack es el de Phase 1 (verificado instalado: node_modules/vite presente).
npm install   # solo si node_modules no existe (restaurar lockfile)
```

**Verificación de versiones:** No hay paquetes nuevos que verificar en el registro. Las APIs de plataforma usadas (Pointer Events, loading=lazy, scroll-snap, steps(), aria-roledescription) son Baseline/universales en 2026 — verificadas contra MDN (lazy, fetch hoy) y W3C APG (fetch hoy).

## Architecture Patterns

### Estructura recomendada (delta sobre la existente)

```
index.html                    # MODIFICAR: 5 secciones .view estáticas (slide ARIA completo)
                              #   + dots en #view-nav + #playlist-form MUDO a la vista 5 (opción planner)
                              #   + #embed-iframe SIGUE en .player-layer (intocable)
src/
├── main.js                   # MODIFICAR mínimo: initViews() → initSlider() (mismo slot del boot,
│                             #   mismo orden: después de initCollapse, antes de initGate)
├── styles/
│   ├── shell.css             # MODIFICAR: quitar reglas placeholder de vistas (migran a slides.css)
│   └── slides.css            # NUEVO: layout de vistas, tipografía por-slide, glitch keyframes,
│                             #   dots punk, captions zine, scroll-snap strip
├── views/
│   ├── sliderCore.js         # NUEVO PURO (importable en Node): nextIndex(), classifySwipe(),
│   │                         #   isTypingTarget() — cero DOM
│   └── slider.js             # NUEVO DOM: wiring nav/teclado/swipe/dots + toggle hidden/clases
│                             #   (REEMPLAZA a placeholder.js — borrarlo y actualizar el check)
├── config.js                 # MODIFICAR: sumar DEFAULT_PHOTOS (constantes data-URI SVG + captions)
└── player/
    └── collapse.js           # MODIFICAR mínimo: exportar revealPlayer() (quita .is-collapsed + save)
scripts/
└── validate.mjs              # MODIFICAR: views:placeholder → views:slider (5 vistas + ARIA + dots)
                              #   + nuevos checks nav03/nav04/nav05/nav07/aria (ver Validation Architecture)
```

### Patrón 1: Estructura APG del carrusel (Grouped — fetch hoy de w3.org)

**Qué:** El APG define 3 estilos (Basic/Tabbed/Grouped). Este proyecto usa **Grouped**: dots como botones nativos dentro de un grupo con aria-label. Manual → sin rotation control, y `aria-live="polite"` (el APG lo exige así SOLO cuando NO rota automático — caso exacto de este proyecto).

**Mapeo APG → HTML estático de este proyecto:**

```html
<!-- Source: https://www.w3.org/WAI/ARIA/apg/patterns/carousel/ (fetch 2026-12-21) -->
<main id="view-container" role="region" aria-roledescription="carousel"
      aria-label="Contenido del regalo" aria-live="polite" aria-atomic="false">
  <!-- ojo: el aria-label NO debe contener la palabra "carousel" (regla APG) -->
  <section class="view" data-view="1" role="group" aria-roledescription="slide" aria-label="1 de 5">
    <h2>...</h2> ... </section>
  <section class="view" data-view="2" role="group" aria-roledescription="slide"
           aria-label="2 de 5" hidden> ... </section>
  <!-- ... vistas 3 (texto), 4 (carrusel fotos), 5 (spotify) ... -->
</main>
<nav id="view-nav">
  <button id="nav-prev" aria-label="Slide anterior">← PREV</button>
  <div id="nav-dots" role="group" aria-label="Elegir slide">
    <button class="nav-dot" aria-label="Ir al slide 1" aria-disabled="true"></button>
    <button class="nav-dot" aria-label="Ir al slide 2"></button>
    <!-- ... exactamente 5, el actual SIEMPRE con aria-disabled="true" ... -->
  </div>
  <span id="nav-counter" aria-hidden="true">1/5</span> <!-- los dots ya anuncian posición -->
  <button id="nav-next" aria-label="Slide siguiente">NEXT →</button>
</nav>
```

**Reglas APG que el planner debe convertir en must-haves:**
- Container: `role="region"` (o group) + `aria-roledescription="carousel"` + label SIN la palabra "carousel".
- Cada slide: `role="group"` + `aria-roledescription="slide"` + accessible name — sin nombre único de contenido, usar "N de 5" (el APG lo endosa explícitamente para este caso).
- Dots: grupo con `aria-label` ("Elegir slide"); cada dot botón nativo cuyo nombre matches el slide (aria-label "Ir al slide N" sirve); dot actual → `aria-disabled="true"` (NO `disabled` HTML — el APG prefiere aria-disabled para que quede en el tab sequence).
- `aria-live="polite"` + `aria-atomic="false"` en el wrapper de slides **porque es manual** (auto-rotación exigiría "off"; no aplica).
- Activar prev/next/dots NO mueve el foco (no llamar `.focus()` tras navegar).

**Desviación consciente del APG:** el teclado ←/→ de NAV-03 es GLOBAL (document-level), mientras el APG scopea el teclado a los controles. Es exactamente lo que pide el requisito (sitio de regalo, 1 usuario) y convive con el APG: los botones siguen siendo operables por tab para AT. Documentarlo como decisión, no como descuido.

### Patrón 2: sliderCore.js — el núcleo puro (testeable en Node, patrón normalize.js)

**Qué:** Toda la lógica de decisión del slider en funciones puras sin DOM, para unit-test en validate.mjs (mismo patrón que `mus03:normalize` con 10 asserts).

```js
// src/views/sliderCore.js — puro: importable en Node, top-level libre de DOM/storage
export function nextIndex(current, total, delta) {
  // circular 1..total (mantiene el comportamiento del placeholder de Phase 1)
  return ((current - 1 + delta % total + total) % total) + 1;
}

export function classifySwipe({ dx, dy, threshold = 50 }) {
  if (Math.abs(dx) < threshold) return null;      // umbral ~50px (NAV-04)
  if (Math.abs(dx) <= Math.abs(dy)) return null;  // dominancia horizontal
  return dx < 0 ? 'next' : 'prev';                // swipe izquierda → avanzar
}

export function isTypingTarget(tagName, isContentEditable = false) {
  // NAV-03: no robar las flechas al input del playlist (hoy) ni al
  // textarea/canvas del tablero (Phase 3 — el guard se escribe YA)
  return isContentEditable ||
    ['INPUT', 'TEXTAREA', 'SELECT', 'CANVAS'].includes(String(tagName).toUpperCase());
}
```

**Casos de test obligatorios** (van en validate.mjs): `nextIndex` circular adelante/atrás con delta>total; swipe dx=49→null, dx=50→'prev', dx=-50→'next', dx=120 dy=200→null, dy dominante→null; guard: 'INPUT'→true, 'TEXTAREA'→true, 'CANVAS'→true, 'BUTTON'→false, contentEditable→true.

### Patrón 3: slider.js — wiring DOM (toggle-only, contrato mus05)

**Qué:** Un único módulo que cablea botones/dots/teclado/swipe y SOLO alterna `hidden`, clases y `textContent`. Prohibido (grep mus05): `innerHTML`, `appendChild`, `removeChild` — los dots van hard-codeados (5 botones estáticos).

```js
// src/views/slider.js — esqueleto (completa el planner)
import { nextIndex, classifySwipe, isTypingTarget } from './sliderCore.js';
import { revealPlayer } from '../player/collapse.js';

export function initSlider() {
  const views = Array.from(document.querySelectorAll('.view'));
  const dots = Array.from(document.querySelectorAll('.nav-dot'));
  const total = views.length;                    // derivado del DOM: 5, sin constante que olvidar
  let current = 1;

  const show = (n, dir) => {
    const prev = current;
    current = nextIndex(n, total, 0);            // normaliza
    views.forEach((v, i) => {
      const activo = i === current - 1;
      if (activo && v.hidden) {                  // solo la ENTRANTE anima
        v.hidden = false;
        v.classList.remove('enter-right', 'enter-left');
        void v.offsetWidth;                      // reflow: garantiza reinicio de la animación
        v.classList.add(dir === 'prev' ? 'enter-right' : 'enter-left');
      } else if (!activo) v.hidden = true;       // salida = corte seco instantáneo
    });
    dots.forEach((d, i) =>
      d.setAttribute('aria-disabled', i === current - 1 ? 'true' : 'false'));
    document.getElementById('nav-counter').textContent = `${current}/${total}`;
    if (current === 5 && prev !== 5) revealPlayer(); // el slide Spotify REVELA el player (R2-safe)
  };
  // ... listeners: prev/next (click), dots (click → show(i+1)), keydown (guard), pointer swipe ...
}
```

### Patrón 4: swipe Pointer Events (NAV-04)

```js
// Dentro de initSlider() — sobre #view-container
const cont = document.getElementById('view-container');
let swipe = null;
cont.addEventListener('pointerdown', (e) => {
  if (e.target.closest('button, a, input, textarea, select, canvas')) return; // no robar gestos
  swipe = { id: e.pointerId, x: e.clientX, y: e.clientY };
});
cont.addEventListener('pointerup', (e) => {
  if (!swipe || e.pointerId !== swipe.id) { swipe = null; return; }  // ignorar multi-touch
  const dir = classifySwipe({ dx: e.clientX - swipe.x, dy: e.clientY - swipe.y, threshold: 50 });
  swipe = null;
  if (dir === 'next') show(nextIndex(current, total, 1), 'next');
  if (dir === 'prev') show(nextIndex(current, total, -1), 'prev');
});
cont.addEventListener('pointercancel', () => { swipe = null; });
```

```css
/* slides.css — el contenedor cede SOLO el eje horizontal al slider;
   el scroll vertical de página sigue funcionando en touch */
#view-container { touch-action: pan-y; }
```

**No se necesita `setPointerCapture`** (eso es para drag continuo tipo canvas de Phase 3): el swipe aquí es down→up con clasificación al final. `pointercancel` (scroll del SO o penalización del browser) limpia el estado.

### Patrón 5: transición glitch punk (NAV-05) — CSS puro, steps() anti-fade

**Filosofía:** corte seco de SALIDA (la vista que sale desaparece al instante — gramática de edición punk, además evita overlap/z-index) + entrada GLITCH de ~300ms con `steps()` = movimiento telegráfico DISCRETO, imposible de confundir con un fade corporativo. Solo transform/opacity (presupuesto perf de Phase 1).

```css
/* src/styles/slides.css */
.view.enter-left  { animation: glitch-in-left  .30s steps(5, end) both; }
.view.enter-right { animation: glitch-in-right .30s steps(5, end) both; }

@keyframes glitch-in-left {
  0%   { transform: translateX(24px)  skewX(-6deg); opacity: 0; }
  20%  { transform: translateX(-14px) skewX(4deg);  opacity: .9; }   /* jitter de ida y vuelta */
  40%  { transform: translateX(9px)   skewX(-2deg); opacity: 1; }
  60%  { transform: translateX(-5px)  skewX(1deg); }
  100% { transform: none; opacity: 1; }
}
@keyframes glitch-in-right { /* espejo para dirección prev */ }

/* Tachón: pseudo-elemento con slash rojo estático que flickerea DURANTE la entrada
   (solo opacity — barato), usando clip-path ESTÁTICO por frame (no animado) */
.view.enter-left::after, .view.enter-right::after {
  content: ''; position: absolute; inset: 20% -4% auto -4%; height: 10%;
  background: var(--punk-red); transform: rotate(-3deg); pointer-events: none;
  animation: tachon-flicker .30s steps(2, end) both;
}
@keyframes tachon-flicker { 0% { opacity: 0; } 30% { opacity: .85; } 60% { opacity: 0; } 80% { opacity: .6; } 100% { opacity: 0; } }
```

- La animación REINICIA sola cada vez que la vista pasa de `hidden`→visible (cambio de display re-dispara la animación — comportamiento estándar); el `void v.offsetWidth` del Patrón 3 garantiza reinicio también al re-navegar rápido a la misma dirección.
- Limpiar la clase en `animationend` (+ timeout de seguridad 500ms si el evento no llega con pestaña en background).
- Duración ≤ 350ms: la navegación debe sentirse instantánea-punk, no teatral.
- **Opcional (3 líneas, decisión del planner):** `@media (prefers-reduced-motion: reduce) { .view { animation: none; } }` — el roadmap lo deja para el pulido de Phase 4; es barato incluirlo ya.

### Patrón 6: carrusel de fotos — scroll-snap + data-URI SVG + captions zine (NAV-07)

```html
<!-- Vista 4: carrusel interno 100% CSS — cero JS -->
<section class="view" data-view="4" role="group" aria-roledescription="slide" aria-label="4 de 5" hidden>
  <h2>FOTOS DEL DESASTRE</h2>
  <div class="photo-strip">
    <figure><img src="..." alt="..." loading="lazy" width="480" height="360"><figcaption>…</figcaption></figure>
    <!-- 6-8 figures; el planner puede generarlas al editar index.html desde las constantes -->
  </div>
</section>
```

```css
.photo-strip {
  display: flex; gap: 16px; overflow-x: auto;
  scroll-snap-type: x mandatory; padding-bottom: 8px;
}
.photo-strip figure { scroll-snap-align: center; flex: 0 0 auto; }
.photo-strip img { border: 3px solid var(--punk-white); }
.photo-strip figcaption { /* zine: Special Elite, rotación, tape CSS */ }
```

**Placeholders como constantes editables (patrón DEFAULT_PLAYLIST_URL):**

```js
// src/config.js — suma junto a DEFAULT_PLAYLIST_URL
// ═══ ⚠⚠⚠ PEGÁ ACÁ TUS FOTOS (src o URL real) + CAPTIONS ⚠⚠⚠ ═══
const punkFoto = (label) => 'data:image/svg+xml,' + encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="360">
     <rect width="480" height="360" fill="#1a1a1a"/>
     <rect x="8" y="8" width="464" height="344" fill="none" stroke="#e01e1e" stroke-width="6"/>
     <text x="240" y="180" text-anchor="middle" fill="#f2efe9" font-size="28"
           font-family="monospace" transform="rotate(-3 240 180)">${label}</text>
   </svg>`);
export const DEFAULT_PHOTOS = [
  { src: punkFoto('FOTO 1 — pegá tu foto acá'), caption: 'la primera vez que...', alt: 'Foto 1 pendiente' },
  // ... 6-8 entradas; el usuario reemplaza src/caption/alt como con la playlist
];
```

- data-URI + `loading="lazy"` + `width/height` explícitos (evita layout-shift al aparecer).
- Bajo `file://` y sin red: los placeholders SIEMPRE se ven (los picsum no).
- Si el planner prefiere poblar el strip desde JS... NO puede con `innerHTML` (mus05). Dos opciones válidas: (a) hard-codear los 6-8 `<figure>` en index.html con los data-URI inline (duplica el dato), o (b) generarlos con `img.setAttribute('src', ...)` / `figcaption.textContent = ...` sobre `<figure>` vacíos estáticos (setAttribute/textContent NO están prohibidos). **Recomendación: (b)** — constante única de verdad, HTML estático, JS solo setea atributos.

### Patrón 7: vista Spotify que REVELA el player (R2-safe)

- El slide 5 es contenido estático ("la banda sonora del regalo 🎸") + **el `#playlist-form` puede mudarse acá** (opción del planner, ver Restricciones #10: IDs intactos → `main.js` no cambia; `player.css` del form viaja con él o se duplica la regla).
- Al ENTRAR al slide 5 con el player colapsado → `revealPlayer()` (nueva export mínima de `collapse.js`: `classList.remove('is-collapsed')` + `save('player', { collapsed: false })` — persistencia coherente). Al SALIR, NUNCA auto-colapsar (pelea con la intención del usuario).
- El iframe JAMÁS se toca: es fixed-position en su propia capa; "revelar" = una clase CSS.

### Anti-Patterns to Avoid

- **Generar DOM de vistas/dots por JS** (innerHTML/appendChild) → rompe el check mus05 EN ROJO y con él la suite entera. HTML estático + toggles.
- **Cross-fade entre vistas** (overlap absoluto + opacity de ambas) → ES el fade corporativo prohibido (NAV-05 dice "visiblemente NO fade") y añade z-index/overlap que no hace falta.
- **Un embed de Spotify dentro del slide 5** (Pitfall #14 de la research de proyecto: un iframe por slide) → mata MUS-05. El slide REVELA; nunca monta.
- **Auto-rotación con `setInterval`** → prohibida por alcance (REQUIREMENTS Out of Scope) y anti-APG. El validador debe cazarla (0 `setInterval(` en src/).
- **`disabled` HTML en el dot actual** → el APG pide `aria-disabled="true"` para que el dot actual siga en el tab sequence.
- **Keydown sin guard de foco** → escribir en el input del selector de playlist (¡está en la UI!) movería slides con las flechas del cursor; en Phase 3 rompería el canvas (undo con teclas es de tableros, no de sliders).
- **Swipe que arranca sobre un botón/input** → drag horizontal desde el input del form dispararía cambio de slide; guard con `closest()` en pointerdown.
- **Animar clip-path/background/width/height** → presupuesto perf de Phase 1: solo transform/opacity (el tachón usa clip-path ESTÁTICO si hace falta, nunca animado).
- **Dejar el check views:placeholder en 4 mientras el HTML tiene 5** → suite roja a mitad de wave = el error de proceso más caro; actualizar el check EN LA MISMA tarea.
- **`touch-action: none` global** → mataría el scroll vertical; solo `pan-y` sobre el contenedor de vistas.

## Don't Hand-Roll

| Problema | No construir | Usar en su lugar | Por qué |
|----------|--------------|------------------|---------|
| Carrusel interno de fotos | Mini-slider JS con dots/lógica propia | CSS scroll-snap nativo | Nativo = touch/swipe/teclado-free-scroll gratis, cero bugs de estado, cero JS que mantener |
| Lazy loading | IntersectionObserver custom | `<img loading="lazy">` | Atributo de plataforma (spec HTML), soporte universal 2026; IO sería reinventar el atributo |
| Swipe/gestos | touchstart/touchmove + mouse separados, o librería | Pointer Events nativos | Una API para mouse+touch+pen; la misma que usa Phase 3 |
| Accesibilidad de carrusel | Roles inventados | W3C APG Carousel (Grouped) | Es LA referencia normativa que el propio REQUIREMENTS.md cita; el patrón está escrito y verificado hoy |
| Transición con carácter | Librería de animación (GSAP/Animate.css) o JS-driven | CSS keyframes + `steps()` | steps() ES el anti-fade; 15 líneas de CSS vs 60KB de librería que además pelea con el presupuesto transform/opacity |
| Placeholders de imagen | Binarios PNG en src/ o servicio externo | SVG data-URI en constantes | Cero assets (el check est02 cuenta 0 imágenes en src/ — mantener esa victoria), offline-proof, editable como la playlist |
| Detección de foco en campos | Trails de eventos focusin/focusout con estado global | `document.activeElement` leído EN el keydown | Estado derivado del DOM en el momento exacto: sin sincronización, sin bugs de foco perdido |

**Key insight:** Phase 2 no necesita NINGUNA librería: es el proyecto demostrando que el ethos sin-dependencias funciona también en el dominio de interacción. Lo único genuinamente propio es ~40 líneas de lógica pura (índice/swipe/guard) + ~100 de wiring + ~120 de CSS. Todo lo demás es plataforma.

## Common Pitfalls

### Pitfall 1: Romper mus05/mus06 por descuido (EL riesgo de regresión)
**Qué pasa:** La suite de 13 checks queda en rojo a mitad de fase y el build se bloquea.
**Por qué:** (a) el HTML pasa a 5 secciones pero el check cuenta 4; (b) el nuevo módulo usa `innerHTML`/`appendChild` para generar dots; (c) se borra `placeholder.js` sin actualizar `needsFiles` del check; (d) se mueve el `#playlist-form` y por accidente se lleva también el `#embed-iframe` dentro de `#view-container`.
**Cómo evitarlo:** Actualizar `views:placeholder` → `views:slider` EN LA MISMA tarea que cambia el HTML (fortalecer: 5 vistas + ARIA + dots + wiring del módulo nuevo). Antes de cerrar cada tarea: `node scripts/validate.mjs` en verde. Regla de oro: el `#embed-iframe` (y solo él + toggle) vive en `.player-layer`.
**Señales:** `❌ views:placeholder` o `❌ mus05:player-static` en la salida del validador.

### Pitfall 2: Keydown global sin guard roba las flechas a los inputs (hoy) y al canvas (Phase 3)
**Qué pasa:** El usuario escribe una URL en el selector de playlist, aprieta ← para corregir el cursor… y cambia de slide. En Phase 3, dibujar en el canvas con flechas navegaría sliders.
**Por qué:** Listener en `document` sin preguntar dónde está el foco.
**Cómo evitarlo:** Guard `isTypingTarget(document.activeElement)` al inicio del handler (INPUT/TEXTAREA/SELECT/CANVAS/contentEditable → return). Nota: cuando el foco está DENTRO del iframe de Spotify, el keydown ni llega al documento (el iframe consume sus eventos) — comportamiento correcto gratis.
**Señales:** cambiar de slide mientras se escribe en `#playlist-input`.

### Pitfall 3: La animación glitch no se re-dispara (o queda la clase zombi)
**Qué pasa:** La segunda vez que se visita un slide no hay glitch, o el pseudo-elemento del tachón queda visible.
**Por qué:** Re-agregar la MISMA clase sobre el mismo render no reinicia la animación; y si nadie limpia la clase, el estado queda sucio para la próxima entrada.
**Cómo evitarlo:** Forzar reinicio (remover ambas clases + `void el.offsetWidth` + agregar la direccional) y limpiar en `animationend` con timeout de seguridad. La vista que sale SIEMPRE `hidden` → su animación se cancela limpia.
**Señales:** glitch solo en la primera visita; ::after rojo permanente tras navegar rápido.

### Pitfall 4: Swipe que secuestra scroll vertical o dispara clicks fantasma
**Qué pasa:** En móvil no se puede scrollear la página (si `touch-action: none`), o un intento de scroll vertical termina cambiando de slide (si no hay dominancia horizontal), o arrastrar desde el form navega.
**Cómo evitarlo:** `touch-action: pan-y` SOLO en `#view-container`; clasificador con dominancia horizontal (|dx|>|dy|); ignorar pointerdown cuyo target esté dentro de `button, a, input, textarea, select, canvas`; trackear `pointerId` (multi-touch) + `pointercancel`.
**Señales:** scroll vertical "tembloroso" en móvil; slides cambiando al scrollear.

### Pitfall 5: Lazy loading "no funciona" o las fotos salta el layout
**Qué pasa:** Las imágenes cargan todas de golpe, o al mostrarse el slide el strip "salta".
**Por qué:** Sin `width`/`height` explícitos el navegador no reserva espacio (layout shift al cargar); y data-URIs cargan instantáneo (el atributo lazy es inerte con ellas — está bien: importa que el MECANISMO esté, para cuando el usuario meta fotos reales por URL).
**Cómo evitarlo:** `loading="lazy"` + `width` + `height` + `alt` SIEMPRE en las `<img>` del strip. Verificar en DevTools (Network) con fotos reales de prueba una vez el usuario provea las suyas (Phase 4).
**Señales:** reflow del strip al entrar al slide 4.

### Pitfall 6: ARIA a medias (dots con `disabled`, live region equivocada, label que dice "carousel")
**Qué pasa:** La estructura "parece accesible" pero viola el APG que el requisito cita.
**Por qué:** Copiar el patrón de memoria en vez de la referencia.
**Cómo evitarlo:** Seguir el Patrón 1 verbatim: `aria-disabled` (no `disabled`), `aria-live="polite"` por ser manual, labels sin la palabra "carousel"/"slide" (regla APG: aria-roledescription ya la aporta), contador con `aria-hidden="true"` para no duplicar el anuncio de los dots.
**Señales:** grep de `aria-roledescription` vacío en index.html.

### Pitfall 7 (moderado): revealPlayer pelea con la persistencia del colapso
**Qué pasa:** Se entra al slide 5, se expande el player… y tras recargar sigue expandido aunque el usuario lo había colapsado (o viceversa).
**Por qué:** revealPlayer que no persiste, o que persiste y encima el boot re-aplica el viejo estado.
**Cómo evitarlo:** `revealPlayer()` = mismo contrato que el toggle: `classList.remove` + `save(KEY, {collapsed:false})`. Nunca auto-colapsar al salir del slide 5.
**Señales:** estado colapsado inconsistente entre lo visible y `punk:v1:player`.

### Pitfall 8 (moderado): rate-limit innecesario que rompe la sensación punk
**Qué pasa:** Se agrega un cooldown entre navegaciones y el spam de NEXT (comportamiento que el APG explícitamente permite: "users may repetitively activate them") se siente frenado.
**Cómo evitarlo:** NAVEGACIÓN SIEMPRE INSTANTÁNEA; la animación se reinicia (Pitfall 3). El corte seco tolera el spam por diseño.
**Señales:** clicks de NEXT ignorados.

## Code Examples

Verificados contra fuentes oficiales (APG fetch hoy; MDN fetch hoy) y contra el código real de Phase 1. Los ejemplos completos están en los Patrones 1-7 de Architecture Patterns. Resumen de los 3 más críticos:

### Estructura APG mínima (fuente: w3.org/WAI/ARIA/apg/patterns/carousel/, fetch 2026-12-21)

```html
<!-- container: region + aria-roledescription + live polite SOLO por ser manual -->
<div role="region" aria-roledescription="carousel" aria-label="Contenido del regalo"
     aria-live="polite" aria-atomic="false">
  <section role="group" aria-roledescription="slide" aria-label="3 de 5">…</section>
</div>
<!-- dots grouped-style: botones nativos, actual con aria-disabled="true" -->
<div role="group" aria-label="Elegir slide">
  <button aria-label="Ir al slide 3" aria-disabled="true"></button>
</div>
```

### Swipe mínimo (fuente: MDN Pointer Events, patrón estable)

```js
let start = null;
el.addEventListener('pointerdown', e => { start = { id: e.pointerId, x: e.clientX, y: e.clientY }; });
el.addEventListener('pointerup', e => {
  if (!start || e.pointerId !== start.id) return;
  const dx = e.clientX - start.x, dy = e.clientY - start.y; start = null;
  if (Math.abs(dx) >= 50 && Math.abs(dx) > Math.abs(dy)) dx < 0 ? next() : prev();
});
el.addEventListener('pointercancel', () => { start = null; });
/* CSS: #view-container { touch-action: pan-y; } */
```

### Glitch steps() (fuente: CSS Animations, patrón estable — anti-fade por construcción)

```css
.view.enter-left { animation: glitch-in-left .30s steps(5, end) both; }
@keyframes glitch-in-left {
  0% { transform: translateX(24px) skewX(-6deg); opacity: 0; }
  40% { transform: translateX(9px) skewX(-2deg); opacity: 1; }
  70% { transform: translateX(-5px) skewX(1deg); }
  100% { transform: none; opacity: 1; }
}
```

## State of the Art

| Enfoque viejo | Enfoque actual | Cuándo cambió | Impacto |
|--------------|----------------|---------------|---------|
| Librerías de carrusel (Slick/Swiper) | Sliders hand-rolled con APG + platform APIs | 2020s (apps de contenido simple) | Este proyecto ya lo decidió (research de proyecto descartó Swiper); APG da el blueprint accesible |
| touchstart/touchmove + fallback mouse | Pointer Events unificados | Estable desde ~2019 | Un solo código de gesto para mouse+touch |
| IntersectionObserver para lazy | `loading="lazy"` nativo | Chrome/FF 2020, Safari 16.4 (2023) | Atributo HTML, cero JS |
| Scroll manual de caruseles horizontales | CSS scroll-snap | Estable desde ~2019 | El carrusel interno de fotos sale gratis |
| Easing suaves (ease/cubic) para transiciones | `steps()` para estéticas discretas/glitch | Estable | Es la herramienta CSS que HACE el anti-fade |
| ARIA roles improvisados en caruseles | APG Carousel Pattern con aria-roledescription | APG actual (fetch hoy) | Estructura normativa verificada hoy; versión Grouped para dots |

**Deprecated/outdated:** `<marquee>` y auto-rotación sin control (anti-APG, fuera de alcance). `disabled` HTML en controles de posición (APG prefiere `aria-disabled`). Detectar touch por `ontouchstart` (usar Pointer Events / `matchMedia('(pointer: coarse)')` si hiciera falta — no hace falta aquí).

## Open Questions

1. **¿Dónde vive definitivamente el `#playlist-form`?**
   - Qué sabemos: ROADMAP dice que el slider Spotify "sirve de marco definitivo para el selector"; hoy está en el panel del player. Moverlo es seguro (IDs intactos, ningún check lo referencia, el form no es el iframe).
   - Qué falta: decisión de diseño (¿form dentro del slide 5 con estética propia, o queda en el panel?).
   - Recomendación: moverlo al slide 5 (cumple la nota del ROADMAP literal); el panel del player queda minimal (iframe + toggle). Ambas opciones son R2-safe; el planner decide.

2. **¿Revele automático del player al entrar al slide 5?**
   - Qué sabemos: el requisito dice que el slider Spotify "REVELA" el player; con el player expandido el slide no necesita hacer nada (ya se ve).
   - Qué falta: confirmar el matiz UX (auto-expandir si estaba colapsado = interpretación recomendada; nada = interpretación mínima).
   - Recomendación: auto-expandir solo si colapsado + persistir (`revealPlayer()`); jamás auto-colapsar al salir.

3. **¿Cuáles 3 fuentes exactas para los 3 sliders de texto?**
   - Qué sabemos: 5 tokens disponibles (--font-gd, --font-gd-alt, --font-p5, --font-p5-alt, --font-body); el requisito pide "familia Green Day / Persona 5".
   - Qué falta: es una decisión visual (la research de proyecto la marca como decisión de Phase 3/F6 → aquí es Phase 2 por NAV-06).
   - Recomendación: slide 1 = --font-gd, slide 2 = --font-p5, slide 3 = --font-gd-alt (mezcla de ambas familias; las alt quedan para variedad). Cualquier combinación de los 4 tokens display satisface el requisito.

4. **¿Cuántas fotos placeholder?**
   - Qué sabemos: constante editable; el strip es scroll-snap (no hay límite técnico).
   - Qué falta: cantidad (el usuario reemplazará con sus fotos reales).
   - Recomendación: 6-8 entradas en `DEFAULT_PHOTOS` — suficiente para que el scroll-snap se sienta carrusel sin hinchar el HTML.

5. **¿Se agrega `prefers-reduced-motion` ya?**
   - Qué sabemos: 3 líneas de CSS; el roadmap lo asigna al pulido de Phase 4; NAV-05 no lo exige.
   - Recomendación: incluirlo en slides.css (barato, evita motion-sickness); el planner lo puede meter en la tarea de transición sin scope creep.

## Validation Architecture

> Nyquist habilitada (`workflow.nyquist_validation: true` en config.json). Se EXTIENDE la infraestructura existente (`scripts/validate.mjs`, patrón Phase 1: checks estáticos + unit de módulos puros con mock de localStorage) — cero frameworks de test nuevos. Lo sensorial (se ve punk, la música suena) es manual-browser, como en Phase 1.

### Test Framework

| Property | Value |
|----------|-------|
| Framework | Script propio `scripts/validate.mjs` (Node ≥ 20, `node:assert`) + `vite build` — SIN dependencias nuevas |
| Config file | ninguno (script plano, igual que Phase 1) |
| Quick run command | `node scripts/validate.mjs` (chequeos estáticos + unit sliderCore, < 5s) |
| Full suite command | `npm run validate` (= `vite build` + script, < 30s) |

### Phase Requirements → Test Map

| Req | Comportamiento | Test Type | Comando automatizado / método | ¿Existe? |
|-----|----------------|-----------|-------------------------------|----------|
| NAV-01 | Prev/next punk navegan (botones nativos, wiring) | static-grep | check `views:slider`: `id="nav-prev"`/`id="nav-next"` en index.html + slider.js los cablea (mismo patrón del check viejo, con el archivo nuevo) | ❌ Wave 0 (reemplaza al viejo) |
| NAV-02 | Dots clicables saltan al slide + contador "N/5" | static-grep + unit | check `nav02:dots`: `#nav-dots` con `aria-label`, 5 `.nav-dot` en HTML, `aria-disabled` presente; unit sliderCore: `nextIndex` circular (adelante/atrás/delta>total, 5+ asserts) | ❌ Wave 0 |
| NAV-03 | ←/→ navegan; guard no roba foco a inputs/textarea/canvas | static-grep + unit | check `nav03:keyboard`: slider.js contiene `keydown`, `ArrowLeft`, `ArrowRight` Y el guard (`activeElement` + `isTypingTarget`); unit: `isTypingTarget` ('INPUT'→true, 'TEXTAREA'→true, 'CANVAS'→true, 'BUTTON'→false, contentEditable→true) | ❌ Wave 0 |
| NAV-04 | Swipe con umbral ~50px (Pointer Events) | static-grep + unit | check `nav04:swipe`: slider.js contiene `pointerdown`+`pointerup`+`pointercancel` y slides.css `touch-action`; unit: `classifySwipe` (dx=49→null, dx=50→'prev', dx=-50→'next', dy dominante→null, dx=120/dy=200→null) | ❌ Wave 0 |
| NAV-05 | Transición glitch steps(), NO fade | static-grep | check `nav05:transition`: slides.css contiene `@keyframes` + `steps(` + solo transform/opacity animados; `transition: all` AUSENTE en slides.css; keyframes sin background-position | ❌ Wave 0 |
| NAV-06 | 3 sliders de texto en 3 fuentes distintas via tokens | static-grep | check `nav06:fonts-slides`: slides.css usa `var(--font-gd)` Y `var(--font-p5)` Y un 3er token display distinto por `data-view` (≥3 selectores `.view[data-view=N]` con font-family distinta); index.html con contenido lorem en las vistas 1-3 | ❌ Wave 0 |
| NAV-07 | Carrusel fotos: lazy + captions zine + scroll-snap | static-grep | check `nav07:photos`: slides.css contiene `scroll-snap-type` + `figcaption`; index.html vista 4 contiene `loading="lazy"` y `<img` con `width=`/`height=`; config.js exporta `DEFAULT_PHOTOS` con comentario "PEGÁ ACÁ" | ❌ Wave 0 |
| (APG/ARIA) | Estructura de carrusel accesible | static-grep | check `aria:carousel`: index.html contiene `aria-roledescription="carousel"`, `aria-roledescription="slide"` ×5, `aria-live="polite"`, `aria-atomic="false"`, `role="group" aria-label="Elegir slide"`; `setInterval(` === 0 en todo src/ (sin auto-rotación) | ❌ Wave 0 |
| (MUS-05 re-validación) | Música no se corta con navegación real | heredado + manual | checks `mus05:player-static` y `mus06:collapse` SIGUE en verde sin modificaciones (1 createController, 0 destroy/import(/appendChild/removeChild/innerHTML, iframe fuera de main) — LA GARANTÍA ESTRUCTURAL YA ESTÁ AUTOMATIZADA; manual: test de humo play → navegar 5 vistas → mismo nodo iframe en DevTools | ✅ existe + manual |
| (build) | dist singlefile sobrevive la fase | build + static | `build:dist` existente en verde (5 vistas + ARIA sobreviven el inlineado) | ✅ existe |

**Nota crítica de proceso (el planner debe convertirlo en must-have de tarea):** el check `views:placeholder` ACTUAL (cuenta 4 secciones, exige `placeholder.js`) se REEMPLAZA por `views:slider` (cuenta 5, exige slider.js + dots) en la MISMA tarea que reemplaza el HTML/archivo. Nunca dejar la suite roja entre tareas; jamás debilitar los otros 12 checks (mus02-07, est01/02/0456, build:dist quedan INTACTOS).

### Sampling Rate

- **Per task commit:** `node scripts/validate.mjs` (< 5s — invariantes + unit sliderCore)
- **Per wave merge:** `npm run validate` (build + todos los checks sobre dist, < 30s)
- **Phase gate:** suite completa verde + **checklist manual de navegador** (los 5 criterios de éxito del ROADMAP uno a uno + test de humo de audio con las 5 vistas)

### Wave 0 Gaps

- [ ] `scripts/validate.mjs` — reemplazar check `views:placeholder` por `views:slider` + sumar checks `nav02:dots`, `nav03:keyboard`, `nav04:swipe`, `nav05:transition`, `nav06:fonts-slides`, `nav07:photos`, `aria:carousel` (setInterval===0 incluido) + asserts unit de `sliderCore` (nextIndex/classifySwipe/isTypingTarget)
- [ ] `src/views/sliderCore.js` — módulo puro (Wave 0 puede crearlo con tests en rojo→verde según la disciplina del planner; el check usa needsFiles PENDING hasta que exista)
- [ ] `src/config.js` — sumar `DEFAULT_PHOTOS` (constantes data-URI + captions) con comentario ⚠ PEGÁ ACÁ
- [ ] Framework install: NINGUNO — la infraestructura ya existe (Node + validate.mjs + vite); solo se extiende

*(Los archivos HTML/CSS/JS de las vistas son Wave 1+; la infraestructura de validación es lo único que Wave 0 necesita dejar listo, igual que hizo Phase 1.)*

**Lo que SOLO puede verificarse manual/browser (checklist de fase):**
1. El glitch SE VE punk y no como un bug (sensorial — criterio 4).
2. Swipe real en dispositivo táctil con umbral perceptualmente correcto (criterio 3).
3. Teclado: foco en el input del playlist → las flechas NO cambian slide (comportamiento en navegador real).
4. Test de humo MUS-05 con navegación real: play → recorrer las 5 vistas (incluida la Spotify con reveal) → audio ininterrumpido + UN solo iframe en DevTools.
5. Dots: click en el 4 → salta directo (criterio 1) + visual punk de dots/contador.
6. Fotos: placeholders visibles offline, captions zine legibles, strip scrolleable con snap (criterio 5).
7. (Heredado Phase 1, sigue pendiente de dispositivo): doble click file:// + audio real — 01-04-UAT.md.

## Sources

### Primary (ALTA — verificadas en vivo HOY, 2026-12-21)

- W3C WAI ARIA APG — [Carousel Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/carousel/) (fetch hoy): roles/states/properties completos — container region/group + aria-roledescription="carousel" (label sin la palabra carousel); slide = group + aria-roledescription="slide" + nombre "N de M" endosado; aria-live="polite" + aria-atomic="false" SOLO para carruseles manuales; dots grouped-style como botones nativos con aria-disabled (NO disabled HTML); activación sin mover foco; sin auto-rotación = sin rotation control
- MDN — [Lazy loading guide](https://developer.mozilla.org/en-US/docs/Web/Performance/Guides/Lazy_loading) (fetch hoy, act. nov-2026): `loading="lazy"` en `<img>`, spec HTML #lazy-loading-attributes, `complete` property, notas de viewport
- Código real de Phase 1 leído completo HOY: index.html (5→ estructura, nav, player layer, form), src/main.js (orden de boot), src/views/placeholder.js (TOTAL=4, circular, toggle hidden), src/styles/shell.css (nav placeholder, fuentes por data-view), src/styles/tokens.css (los 5 tokens --font-* reales), src/player/collapse.js (toggle+save, sin export de reveal), src/styles/player.css (panel 380px, .is-collapsed), scripts/validate.mjs (13 checks — mus05 prohibiciones y views:placeholder === 4 verificados línea por línea)

### Secondary (MEDIA-ALTA — patrones de plataforma estables, consistentes con fuentes oficiales)

- Pointer Events (pointerdown/up/cancel, pointerId, touch-action pan-y) — MDN Web API estable, decade-old
- CSS scroll-snap (scroll-snap-type/align) — CSS spec estable, soporte universal
- CSS @keyframes + steps() timing — CSS Animations estable; reinicio de animación al pasar de display:none→visible = comportamiento estándar de plataforma
- `prefers-reduced-motion` — Media Queries Level 5, soporte universal

### Tertiary (BAJA — marcado para validación en navegador)

- Duración/magia exacta del glitch (300ms, steps(5), amplitudes de jitter) — valores de diseño inicial: el criterio real es sensorial (manual, checklist de fase)
- Estética de dots/tachón — decisión visual del planner/fase

## Metadata

**Confidence breakdown:**
- Standard stack: ALTA — cero dependencias nuevas; todas las APIs son de plataforma universal, lazy-loading y APG re-fetch HOY contra fuentes oficiales
- Architecture: ALTA — el patrón núcleo-puro+wiring replica el de Phase 1 (probado con validate en verde); la estructura APG es la referencia normativa citada por el propio requisito
- Pitfalls: ALTA — los 3 críticos (regresión mus05/views-check, guard de teclado, swipe-hijack) tienen prevención estructural verificada contra el código real y el validador existente
- Transiciones (estética exacta): MEDIA — los valores concretos son punto de partida; el criterio de éxito es sensorial y se valida manual

**Research date:** 2026-12-21
**Valid until:** ~2026-01-20 (30 días; APIs de plataforma estables — el riesgo de desactualización es casi nulo; el único dato vivo es el validador, que se lee en cada tarea)

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| NAV-01 | Botones prev/next con estilo punk navegan entre slides | Botones nativos existentes re-estilizados; APG endosa botones nativos; activación sin mover foco |
| NAV-02 | Indicador de posición (puntos/contador) con salto directo al clickear | Dots = botones nativos estilo APG Grouped (aria-disabled en el actual); contador existente; índice circular en sliderCore puro con tests |
| NAV-03 | Teclado ←/→ sin interferir con textarea/canvas | keydown document-level + guard isTypingTarget (INPUT/TEXTAREA/SELECT/CANVAS/contentEditable) — predicado puro testeado; escrito YA para el canvas de Phase 3 |
| NAV-04 | Swipe táctil umbral ~50px Pointer Events | classifySwipe puro (umbral 50 + dominancia horizontal) + pointerdown/up/cancel + touch-action: pan-y + guard de targets interactivos |
| NAV-05 | Transición punk (corte seco/glitch/tachon), NO fade | Salida instantánea (hidden = corte seco) + entrada @keyframes glitch steps() 250-350ms solo transform/opacity + tachón flicker; prohibido cross-fade |
| NAV-06 | 3 sliders de texto lorem en 3 fuentes distintas (GD/P5) | Tipografía por data-view extendiendo el patrón existente de shell.css, con los 5 tokens ya cargados (--font-gd/-gd-alt/-p5/-p5-alt/-body); cero fuentes nuevas |
| NAV-07 | Carrusel de imágenes con lazy loading y captions zine | Foto-strip scroll-snap nativo + img loading="lazy" width/height + figcaption zine + placeholders SVG data-URI como constantes DEFAULT_PHOTOS (patrón DEFAULT_PLAYLIST_URL) |
</phase_requirements>
