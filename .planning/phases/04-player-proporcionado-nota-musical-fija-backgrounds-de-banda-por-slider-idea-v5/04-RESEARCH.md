# Phase 4: Player proporcionado + nota musical fija + backgrounds de banda por slider (idea v5) - Research

**Researched:** 2026-12-23
**Domain:** Geometría CSS del player XP / posicionamiento fixed vs ancestro transformado / capa de background con crossfade de imágenes remotas (CDN Spotify) / contrato Nyquist validate.mjs
**Confidence:** HIGH (todas las URLs verificadas EN VIVO hoy con curl/fetch; todo el código fuente leído directamente)

<user_constraints>
## User Constraints (de .planning/idea-v5.md — decisiones LOCKED del usuario)

### Locked Decisions
1. **V5-PROP**: el panel del reproductor se ve MAL PROPORCIONADO — rehacer su geometría (proporciones/internas consistentes: carátula cuadrada, texto sin overflow, botones alineados; **compacto per v4**).
2. **V5-NOTE**: botón nota musical (toggle del player) — **PINEADO FIJO en esquina inferior izquierda**, siempre accesible, **NO flota con el drag** (decisión explícita del usuario: fijar, no quitar).
3. **V5-BG**: background que CAMBIA ENTRE SLIDERS con carátulas de Persona, Green Day y Radiohead — **DATOS VERIFICADOS EN VIVO (oEmbed/curl)**. Overlay oscuro + grain es la estética decidida. Mapeo decidido: vista1=Dookie, vista2=P5, vista3=OK Computer, vista4=fotos=The Bends, vista5=tableros=textura actual (el canvas necesita fondo neutro para dibujar), vista6=banda=In Rainbows O Black Parade. Crossfade transform/opacity al cambiar de slider, capa alineada a la vista activa. Fallback offline a las texturas punk actuales (bajo file:// sin red la página NO se rompe).
4. **Constraint CDN (re-verificada en vivo HOY)**: solo URLs exactas de 300px (`ab67616d00001e02`) que devuelve oEmbed funcionan — la variante hi-res (`ab67616d00008274`) devuelve **404** (confirmado en ambos hosts ak/fa). El host exacto que devuelve oEmbed varía (`image-cdn-ak` / `image-cdn-fa`) — hardcodear la URL EXACTA verificada por host, jamás "inventar" el host.
5. **El executor debe verificar cada URL de carátula con curl ANTES de hardcodearla** (regla explícita del usuario).
6. **V5-STICK (FUTURO, NO ESTA FASE)**: stickers interactivos de personajes — anotado como pendiente v6, el usuario va a buscar y pasar imágenes. NO implementar nada aquí.

### Reglas de oro INTOCABLES
- **mus05**: exactamente 1 `createController(`, 0 `appendChild(`/`innerHTML`/`removeChild(`/`.destroy(`/`import(` en TODO src/ — el JS SOLO togglea clases/atributos/estilos inline sobre slots estáticos.
- **Player en capa raíz nunca desmonta/reparenta** (R2): el iframe vive; colapso/ocultación = clases CSS con propiedades compositadas.
- **transform-only, sin display:none del host** (0 ocurrencias de `display:none` en player.css — check v4size/v4hide/v4z lo afirman).
- **toBlob only** (export del canvas), **sin confirm()** nativo.
- **Suite Nyquist NUNCA roja en ninguna frontera** (aritmética ok·pendientes·fallas monótona, 0 fallas siempre).
- **est02: 0 archivos de imagen/audio en src/** — los covers van como URLs remotas en config/CSS, NO archivos (el check `walk('src', [...ext])` === 0).
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| V5-PROP | Rehacer geometría del panel del player (carátula cuadrada, texto sin overflow, botones alineados, compacto per v4) | player.css leído completo (132 líneas); asserts de contrato identificados (v4size/v4hide/v4z/mus06) — la re-geometría debe conservar las reglas afirmadas (scale .8, cover 64px, btn 44px, 0 display:none, z-65) |
| V5-NOTE | Botón ♪ pineado FIJO esquina inferior izquierda, no flota con el drag | Root cause hallado: `.player-layer` HOST lleva `transform: translate3d(...)` del drag → un `position:fixed` DESCENDIENTE se ancla al host, no al viewport (containing block CSS). Solución: mover el botón a HERMANO del aside en index.html + selector adyacente |
| V5-BG | Background con crossfade entre sliders usando carátulas verificadas | 6 URLs oEmbed verificadas EN VIVO hoy (todas 200 image/jpeg); patrón de swap grid-area 1/1 + toggle de clase ya existe en el proyecto (player-embed-slot/player-card); slider.js show() es el único punto de disparo |
</phase_requirements>

## Summary

La fase v5 toca tres superficies independientes del regalo: (1) la geometría interna del panel del player (CSS puro), (2) la ubicación estructural del botón ♪ (HTML estático + un selector CSS), y (3) una capa nueva de fondo (HTML estático + CSS nuevo + 1 línea de wiring en slider.js + módulo puro). Ninguna requiere dependencias nuevas: todo se hace con Vanilla CSS/JS sobre el pipeline Vite existente. El riesgo técnico dominante es el containing block: **el HOST `.player-layer` está transformado por drag.js, así que `position:fixed` dentro del subárbol se ancla al host y flotaría con el drag** — por eso el botón ♪ debe salir del `<aside>` a nivel body (HTML estático, jamás generado por JS — mus05 intacto; el iframe ni se enteran: R2 intacto).

Para V5-BG, las 6 carátulas se verificaron EN VIVO el día de hoy (todas 200 image/jpeg 300px; las variantes hi-res 404 — constraint re-confirmada). El patrón correcto es el del proyecto: slots estáticos en el HTML, capa fixed como primer hijo de body, 6 paneles apilados `grid-area: 1/1`, crossfade por clase (opacity/transform — jamás display:none), overlay oscuro + grain como ::after, URLs hardcodeadas en CSS como background-image (offline-safe: el fallo silencioso deja el charcoal + overlay + grain, la página no se rompe).

**Primary recommendation:** Wave 0 declara el contrato Nyquist v5 (checks PENDING needsFiles-gated + actualización quirúrgica del assert v4hide a selector hermano) ANTES de tocar artefactos; luego 3 planes paralelos (geometría / nota pineada / background) + plan de cierre con doble corrida de suite.

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| Vanilla CSS (sin librerías nuevas) | n/a | Geometría del panel + capa bg + crossfade | El proyecto es 100% vanilla; la cascada es un contrato (tokens>textures>player>shell>slides>boards>stickers>xp>p5>responsive>uiux>v4) |
| Vanilla JS ES modules | n/a | Wiring class-only (slider.js + módulo puro nuevo) | mus05: 0 appendChild/innerHTML en src/ |
| Vite 8.4.5 + validate.mjs | existente | Build + suite Nyquist (74 checks hoy) | `node scripts/validate.mjs` rápido; `npm run validate` = build + suite |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| Spotify oEmbed (público, sin key) | n/a | Verificación EN VIVO de carátulas | Solo para verificar/hardcodear; la app NO llama oEmbed para el bg (URLs estáticas — offline-safe) |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| URLs en CSS (background-image por clase) | URLs en config.js + JS setea style.inline | CSS: cero JS, cero mutation, offline-transparente. config.js: concentrado pero muta estilos en boot. **Elegido: CSS** (el wiring JS queda en 1 toggle de clase; los datos verificables son grep-ables en el artefacto que los pinta) |
| Botón ♪ fuera del aside (hermano) | counter-transform JS inverso al drag | counter-transform es frágil (doble fuente de verdad con drag.js, pelea en cada frame). Hermano estático = 0 JS |
| Crossfade con 6 divs apilados | canvas | Canvas viola "fondo neutro para dibujar" y agrega complejidad sin necesidad |

**Installation:** Ninguna — 0 dependencias nuevas (requisito del proyecto: cero deps agregadas salvo necesidad crítica).

## Architecture Patterns

### Recommended Project Structure
```
src/
├── views/
│   ├── bgCore.js          # NUEVO (V5-BG): módulo PURO testable — mapa vista→clase bg (patrón sliderCore/seekCore/playerV4)
│   └── slider.js          # +1 toggle de clase en show() (disparo único del cambio de vista)
├── styles/
│   └── v5.css             # NUEVO: ÚLTIMA capa de cascada (después de v4.css) — geometría V5-PROP + ♪ pineada + capa bg
└── (config.js sin cambios: las URLs van en v5.css como background-image — grep-ables)
index.html                 # 6 paneles bg estáticos + .player-toggle movida a hermana del aside
scripts/validate.mjs       # Wave 0: checks v5 PENDING needsFiles-gated + assert v4hide actualizado
```

### Pattern 1: Swap de capas apiladas con crossfade transform/opacity (existente en el proyecto)
**What:** N nodos en la misma celda de grid (`grid-area: 1/1`), visibilidad por clase con `opacity/visibility/transform` — jamás display:none.
**When to use:** El crossfade del bg es el MISMO contrato que `.player-embed-slot` ↔ `.player-card` (player.css líneas 60-97).
**Example:**
```css
/* Source: src/styles/player.css (patrón V2-EMBED del propio proyecto) */
.banda-bg { position: fixed; inset: 0; display: grid; z-index: 0; pointer-events: none; }
.banda-bg-pane { grid-area: 1 / 1; opacity: 0; transform: scale(1.04);
  transition: opacity .6s ease, transform .6s ease; background-size: cover; background-position: center; }
.banda-bg-pane.is-on { opacity: 1; transform: scale(1); }
.banda-bg-pane::after { content: ''; /* overlay oscuro + grain (feTurbulence data-URI de textures.css) */ }
```

### Pattern 2: Módulo puro testable en Node (Wave 0 primero)
**What:** Lógica de mapeo sin window/document/storage al top-level; importable desde validate.mjs.
**When to use:** bgCore.js — `claseBgDeVista(n)` devuelve la clase del panel activo (o null para la vista 5/tableros).
**Example:**
```js
// Source: patrón src/views/sliderCore.js (100% libre de DOM al top-level)
export const CLASES_BG = ['bg-v1', 'bg-v2', 'bg-v3', 'bg-v4', null, 'bg-v6']; // vista5 = textura actual (canvas neutro)
export function claseBgDeVista(n) { /* clamp 1..6 → clase o null */ }
```

### Pattern 3: Botón pineado fuera del ancestro transformado
**What:** Un `position:fixed` dentro de un elemento con `transform` se ancla a ESE elemento (containing block, spec CSS Transforms) — por eso la ♪ debe ser HERMANA del aside.
**When to use:** V5-NOTE. collapse.js ya usa `document.querySelector('.player-toggle')` → sigue funcionando en cualquier parte del documento.
**Example:**
```html
<!-- index.html: el botón SALE del aside (hermana posterior — el aside sigue siendo el hermano posterior de </main> que exige mus05) -->
  </aside>
  <button class="player-toggle" aria-label="Abrir/cerrar música">♪</button>
```
```css
/* v5.css (o player.css): pin REAL al viewport */
.player-toggle { position: fixed; left: 10px; bottom: 10px; z-index: 65; }
.player-layer.is-boot-hidden + .player-toggle { opacity: 0; visibility: hidden; pointer-events: none; } /* V4-HIDE via hermano adyacente */
```

### Anti-Patterns to Avoid
- **`position:fixed` dentro de `.player-layer`:** flota con el drag (containing block transformado) — la queja exacta de V5-NOTE.
- **Reparentar el toggle en runtime:** jamás — el movimiento es una EDICIÓN del HTML estático, no JS (mus05: 0 appendChild).
- **`<img>` para los covers del bg:** un img roto dispara onerror/estado visual roto; background-image falla en silencio → fallback natural al charcoal + overlay (offline-proof).
- **Tocar el CSS crítico inline de index.html** (`.player-layer { position: fixed; left: 0; top: 0; z-index: 65; }` es afirmado VERBATIM por v4z:player-arrows).
- **display:none en cualquier regla nueva del bg/player:** prohibido por contrato (v4size/v4hide/v4z lo afirman con count===0 sobre player.css; extender la disciplina a v5.css).

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Grain/ruido | Generar noise propio | feTurbulence data-URI de textures.css (clase `.noise` o copiar el patrón) | Ya existe, verificado, offline |
| Crossfade de capas | Librería de animación | Transiciones CSS opacity/transform | 0 deps, reduced-motion ya respetado en el proyecto |
| Verificación de URLs | Confiar en idea/docs | curl/fetch EN VIVO antes de hardcodear | La constraint CDN lo exige (hi-res 404 re-confirmado hoy) |
| Suite de verificación | Tests nuevos | validate.mjs `check(name, needsFiles, fn)` | El contrato Nyquist vive ahí (74 checks hoy) |

**Key insight:** el proyecto ya resolvió crossfade/swap/persistencia con clases CSS — v5 solo añade una capa nueva que sigue el MISMO patrón.

## Common Pitfalls

### Pitfall 1: position:fixed dentro del HOST transformado
**What goes wrong:** La ♪ pineada con `position:fixed` dentro de `.player-layer` se ancla al box del host (transformado por drag.js) → se mueve con el drag (exactamente lo que el usuario NO quiere).
**Why it happens:** CSS Transforms: un transform en un ancestro lo convierte en containing block de los descendientes fixed.
**How to avoid:** Mover el botón a hermana del `<aside>` en index.html (edición estática) + selector `.player-layer.is-boot-hidden + .player-toggle` para el V4-HIDE.
**Warning signs:** El botón se desplaza al arrastrar la ventana XP.

### Pitfall 2: Romper los asserts de contrato v4 al tocar player.css
**What goes wrong:** v4size exige verbatim `scale(` en `.player-layer.embed-hidden .player-panel`, `.player-cover` width 64px, `.player-btn` width 44px, count===0 de display:none; v4hide exige `.player-layer.is-boot-hidden .player-panel` (opacity 0 + visibility hidden) y `.player-toggle` con pointer-events none; v4z exige z-65 parseable por regex + pointer-events none/auto exactos.
**Why it happens:** Son regex sobre el CSS real sin comentarios.
**How to avoid:** Wave 0 ACTUALIZA el assert v4hide al selector hermano (needsFiles-gated, jamás suite roja) y V5-PROP conserva las reglas afirmadas (scale .8, cover 64px, btn 44px — "compacto per v4" ya lo exige).
**Warning signs:** 1 falla en la suite al cerrar cualquier tarea.

### Pitfall 3: Host CDN variable (ak vs fa)
**What goes wrong:** Asumir `image-cdn-ak` para todo → la carátula P5 vive en `image-cdn-fa` (verificado hoy); hardcodear ak para P5 daría 404/otro hash.
**Why it happens:** La idea v5 describe el patrón con el host ak (el de Dookie).
**How to avoid:** Hardcodear EXACTAMENTE la URL que devuelve oEmbed por entidad, verificada con curl 200 antes del commit (regla del usuario).
**Warning signs:** Panel de bg vacío para una vista específica.

### Pitfall 4: El canvas del tablero necesita fondo neutro
**What goes wrong:** Poner cover de fondo en la vista 5 (tableros) cambia el contraste del grafiti/notas y ensucia el dibujo.
**Why it happens:** El mapeo sugerido en la idea EXCLUYE la vista 5 a propósito ("el canvas necesita fondo neutro para dibujar").
**How to avoid:** bgCore devuelve null para vista5 → ninguna clase is-on → capa muestra solo overlay/grain sobre el charcoal/textura actual.
**Warning signs:** Vista 5 con carátula de fondo.

### Pitfall 5: mus05 prohibiciones sobre TODO src/**/*.js
**What goes wrong:** Generar los paneles bg con JS (`appendChild`/`innerHTML`) → mus05 rojo inmediato (count exact 0 sobre TODO src/).
**How to avoid:** 6 paneles ESTÁTICOS en index.html; el JS solo togglea clases (patrón note-card/photo-card/banda slots).
**Warning signs:** grep appendChild en src/ ≠ 0.

### Pitfall 6: Cascada de imports de CSS
**What goes wrong:** Importar v5.css antes de v4.css → los overrides de geometría pierden la cascada.
**How to avoid:** v5.css importada DESPUÉS de v4.css en main.js (última capa; el check v4full ya valida ese patrón para v4 — replicar el assert para v5).
**Warning signs:** Estilos que no aplican aunque el selector sea correcto.

## Code Examples

### URLs verificadas EN VIVO (2026-12-23, fetch 200 image/jpeg — curl equivalente)
```text
// Source: oEmbed público de Spotify (https://open.spotify.com/oembed?url=...) + GET directo a cada CDN
vista1 Dookie (album 4uG8q3GPuWHQlRbswMIRS6):
  https://image-cdn-ak.spotifycdn.com/image/ab67616d00001e02db89b08034de626ebee6823d   → 200 · 71215 bytes
vista2 PERSONA5 ORIGINAL SOUNDTRACK (album 4pJT0WKggr4xk149X8A6KC):
  https://image-cdn-fa.spotifycdn.com/image/ab67616d00001e02c8329930b500b5603a4482a2   → 200 · 52741 bytes  (¡host FA!)
vista3 OK Computer (via track 10nyNJ6zNy2YVYLrcwLccB "No Surprises" — oEmbed de track devuelve la carátula del álbum):
  https://image-cdn-ak.spotifycdn.com/image/ab67616d00001e02c8b444df094279e70d0ed856   → 200 · 35559 bytes
vista4 The Bends (via track 73CKjW3vsUXRpy3NnX4H7F "Fake Plastic Trees"):
  https://image-cdn-ak.spotifycdn.com/image/ab67616d00001e029293c743fa542094336c5e12   → 200 · 34294 bytes
vista6 The Black Parade (via track 1Em47th7cwzwyrL1lhkbV5 "Dead!")  ← ELEGIDA sobre In Rainbows (variedad de bandas: ya hay 2× Radiohead en v3/v4):
  https://image-cdn-ak.spotifycdn.com/image/ab67616d00001e02883c54c541f95644f7ae2ba3   → 200 · 33688 bytes
(alt vista6 In Rainbows via 35YyxFpE0ZTOoqFx5bADW8 "Nude" → ab67616d00001e02de3c04b5fc750b68899b20a9 → 200 · 70723 bytes — verificada, disponible como alternativa)
HI-RES (NO USAR): ab67616d00008274... → 404 confirmado en ak Y fa  // constraint CDN re-validada
```

### Geometría del panel hoy (lo que V5-PROP corrige)
```css
/* Source: src/styles/player.css — estado actual leído hoy */
.player-panel { width: 380px; padding: 12px; display: grid; }        /* panel */
.player-embed-slot { width: 352px; height: 352px; grid-area: 1/1; }  /* embed grande */
.player-card { grid-area: 1/1; display: flex; column; center; gap: 10px; padding: 8px; }
.player-cover { width: 64px; height: 64px; }   /* cuadrada ✓ (contrato v4size) */
.player-track-info, #player-track-title { max-width: 320px; ellipsis; }  /* overflow ya controlado → pulir proporciones */
.player-btns { flex-direction: row; flex-wrap: wrap; justify-content: center; }  /* el wrap desalinea → geometry fix */
```

### Toggle hoy (lo que V5-NOTE mueve)
```html
<!-- Source: index.html líneas 196-230 — el botón HOY es hijo del aside (hermano del panel) -->
<aside class="player-layer">
  <div class="player-panel cardboard punk-window">…</div>
  <button class="player-toggle" aria-label="Abrir/cerrar música">♪</button>   <!-- flota con el drag -->
</aside>
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| prev/next buttons | Flechas punk fijas + continuar → + SFX | v4 (ayer) | v5 no los toca |
| Toggle ♪ hijo del aside (flota con drag) | Hermana del aside, fixed al viewport | v5 (esta fase) | V4-HIDE vía selector hermano |
| Fondo estático charcoal/texturas | Capa bg con crossfade por vista | v5 (esta fase) | Fallback offline intacto (vista 5 sin cover) |

## Open Questions

1. **¿In Rainbows o Black Parade para vista6?**
   - What we know: la idea deja ambas (ambas verificadas 200 hoy).
   - Recomendación: **The Black Parade** (variedad: ya hay OK Computer en v3 y The Bends en v4 — In Rainbows haría 3× Radiohead).
   - Decisión tomada en research: Black Parade; In Rainbows queda documentada como alternativa verificada.

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | validate.mjs custom (node:assert) — 74 checks hoy |
| Config file | scripts/validate.mjs (check(name, needsFiles, fn) con needsFiles-gating PENDING) |
| Quick run command | `node scripts/validate.mjs` |
| Full suite command | `npm run validate` (vite build + validate.mjs sobre dist fresco) |

### Phase Requirements → Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| V5-PROP | Geometría del panel: cover cuadrada 64px, texto ellipsis sin overflow, botones alineados sin wrap desordenado, panel compacto, 0 display:none | static (grep/assert sobre player.css/v5.css) | `node scripts/validate.mjs` (v5prop:geometry) | ❌ Wave 0 |
| V5-NOTE | ♪ hermana del aside en index.html, fixed bottom-left, selector hermano para is-boot-hidden, pointer-events auto | static (assert orden HTML + CSS) | `node scripts/validate.mjs` (v5note:pin) | ❌ Wave 0 |
| V5-BG | Capa bg con 6 paneles estáticos, crossfade transform/opacity, URLs exactas verificadas presentes, overlay+grain, vista5 sin cover (null), 0 display:none, 0 archivos imagen en src/ | unit (bgCore) + static | `node scripts/validate.mjs` (v5bg:unit, v5bg:layer, v5bg:crossfade, v5bg:urls, v5bg:offline) | ❌ Wave 0 (unit GREEN al crear módulo) |

### Sampling Rate
- **Per task commit:** `node scripts/validate.mjs`
- **Per wave merge:** `npm run validate` (build fresco)
- **Phase gate:** Doble corrida (node directo + npm run validate) ×2 antes de /gsd-verify-work — patrón del proyecto (71·0·0 ×2 en v4)

### Wave 0 Gaps
- [ ] `src/views/bgCore.js` — módulo puro del mapeo vista→clase bg (covers V5-BG)
- [ ] Checks v5 en `scripts/validate.mjs`: v5bg:unit (GREEN en Wave 0) + v5prop:geometry, v5note:pin, v5bg:layer, v5bg:crossfade, v5bg:urls, v5bg:offline (PENDING needsFiles-gated sobre artefactos de planes siguientes)
- [ ] Actualización quirúrgica del assert `v4hide:reveal-banda` (selector hermano `.player-layer.is-boot-hidden + .player-toggle`) — needsFiles-gated para que la frontera 74·N·0 nunca sea roja

## Sources

### Primary (HIGH confidence)
- **Verificación EN VIVO (2026-12-23, fetch/curl):** 6 URLs oEmbed → 200 + GET CDN → 200 image/jpeg (bytes documentados arriba); variantes hi-res → 404 (ak y fa)
- **Código fuente leído hoy:** src/styles/player.css (completo), src/views/slider.js, src/player/collapse.js, src/player/playerV4.js, src/config.js, src/main.js, src/styles/textures.css, index.html (estructura del aside/toggle), scripts/validate.mjs (checks mus05/mus06/est02/v4size/v4hide/v4z/v4full/v4stick)

### Secondary (MEDIUM confidence)
- Spec CSS Transforms (containing block de descendientes fixed bajo ancestro transformado) — comportamiento estable y bien conocido; el síntoma coincide con la queja del usuario

### Tertiary (LOW confidence)
- Ninguno pendiente de validación — todas las afirmaciones críticas fueron verificadas en vivo o leyendo el código

## Metadata

**Confidence breakdown:**
- URLs de carátulas: HIGH — verificadas EN VIVO hoy (fetch 200 + bytes)
- Arquitectura (containing block, patrón de swap, contratos): HIGH — código leído + asserts de la suite leídos
- Pitfalls: HIGH — derivados de asserts reales de validate.mjs (no hipótesis)

**Research date:** 2026-12-23
**Valid until:** 2027-01-22 (las URLs de CDN son estables; re-verificar con curl antes de hardcodear — regla del usuario)
