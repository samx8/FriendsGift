# Phase 5: Fondos locales propios + stickers interactivos de personajes (idea v6) - Research

**Researched:** 2026-12-23
**Domain:** Assets locales en public/ + resolución de rutas de Vite 8 (base './' + singlefile) bajo file:// / capa de stickers interactivos fixed con z-index disciplinado / precache PWA workbox / contrato Nyquist validate.mjs
**Confidence:** HIGH (comportamiento de Vite verificado EN VIVO hoy con un build experimental de punta a punta; todo el código fuente leído directamente; assets medidos con sus dimensiones reales)

<user_constraints>
## User Constraints (de .planning/idea-v6.md — decisiones LOCKED del usuario)

### Locked Decisions
1. **Assets YA PREPARADOS (commit 3858ab3, listo en public/img/)**: FONDOS 1600px optimizados 1.17MB — dookie.jpg 234KB, persona5.jpg 116KB (key art rojo/negro), ok-computer.jpg 303KB, the-bends.jpg 103KB, in-rainbows.jpg 263KB, american-idiot.jpg 119KB, mcr.jpg 30KB. STICKERS — billie.png 281KB (71% alpha real via flood-fill, lunares de corbata intactos), chica-bate.png 319KB (transp), chico-gafas.png 98KB 326x420 (**FONDO BLANCO OPAQUE — necesita tratamiento die-cut**), kira.png 27KB (Killer Queen/Kira JoJos clipart), dallon.webp 18KB (transp).
2. **V6-BG-LOCAL**: reemplazar las URLs remotas de Spotify CDN de la capa .banda-bg (v5) por los archivos LOCALES de public/img/bg/. **Mapeo LOCKED por vista**: vista1=dookie, vista2=persona5, vista3=ok-computer, vista4(fotos)=the-bends, vista5(tableros)=SIN imagen (canvas neutro, **vigente**), vista6(banda)=**in-rainbows** (nota: cambia respecto a v5 que pintaba Black Parade remota — la decisión v6 del usuario manda; mcr.jpg y american-idiot.jpg quedan como alternates SIN wire). BENEFICIO: funciona offline bajo file:// (los CDN remotos no). PWA: incluir public/img en el precache (includeAssets/globPatterns) para offline completo. Constraint: est02:textures cuenta src/ — los archivos viven en public/, el invariant sigue en 0. Las rutas relativas (img/bg/dookie.jpg) funcionan bajo file:// dist/.
3. **V6-STICK**: stickers INTERACTIVOS alrededor de los bordes de la pantalla (layer fija):
   - Posiciones: esquinas/bordes (bottom-left, bottom-right, top-left, top-right, mid-right...) **NUNCA sobre texto legible (lección v4-stick)**.
   - Interacción: hover wiggle (**transform-only**) + click -> **SFX WebAudio (sistema existente)** + animación glitch/jump. Decorativos: aria-hidden, pointer-events auto, tabindex -1.
   - **Die-cut CSS para chico-gafas.png** (opaco blanco): borde blanco 3px, border-radius, sombra, leve rotación = sticker físico pegado. Los transparentes (billie, chica-bate, kira, dallon) flotan libres.
   - z-index ~40: debajo del player (z-65), encima del contenido.
   - Responsive <768px: reducir tamaños o esconder 1-2 stickers para no tapar contenido móvil.
   - reduced-motion: sin wiggle/animaciones (vigente).
   - Cantidad: los 5 assets, 4-5 posiciones (uno puede quedar de reserva o rotar).

### Reglas de oro INTOCABLES
- **mus05**: exactamente 1 `createController(`, 0 `appendChild(`/`innerHTML`/`removeChild(`/`.destroy(`/`import(` en TODO src/ — el JS SOLO togglea clases/atributos/estilos inline sobre slots estáticos.
- **Player en capa raíz nunca desmonta/reparenta** (R2): el iframe vive; colapso/ocultación = clases CSS con propiedades compositadas.
- **transform-only, sin display:none del host** (0 ocurrencias de `display:none` en player.css/v5.css — checks v4size/v4hide/v4z/v5note/v5bg lo afirman).
- **toBlob only** (export del canvas), **sin confirm()** nativo.
- **Suite Nyquist NUNCA roja en ninguna frontera** (aritmética ok·pendientes·fallas monótona, 0 fallas siempre).
- **est02: 0 archivos de imagen/audio en src/** — los assets v6 viven en public/ (el check `walk('src', [...ext])` === 0 sigue en verde; public/ NO cuenta).
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| V6-BG-LOCAL | Reemplazar las 5 URLs remotas de Spotify CDN de la capa .banda-bg por los archivos locales de public/img/bg/ (mapeo por vista LOCKED; vista5 sigue sin imagen) + precache PWA de public/img para offline completo bajo file:// | Experimento EN VIVO (2026-12-23): Vite 8.4.5 con base './' + singlefile DEJA INTACTAS las referencias relativas a public/ tanto en CSS `url()` como en HTML `img src` (warning "will remain unchanged to be resolved at runtime" — comportamiento esperado), el CSS queda inlineado en dist/index.html y la URL relativa resuelve contra el DOCUMENTO → dist/img/… existe porque Vite copia public/ as-is. Verificado con build de punta a punta en fixture descartable. Los 7 jpg existen (bytes + firma verificables con existsSync/readFileSync) |
| V6-STICK | 5 stickers interactivos en capa fija de bordes: hover wiggle transform-only + click SFX (sistema existente) + glitch; die-cut CSS para chico-gafas; z-40 bajo el player; responsive <768px; reduced-motion; jamás sobre texto | Zonas de pantalla mapeadas desde el CSS real (shell.css/v4.css/v5.css/player.css): libres = esquinas top-left/top-right/bottom-right, bottom-left POR ENCIMA de la ♪ (bottom:64px) y mid-right POR DEBAJO de la flecha (calc(50% + 48px)). Patrón de contenedor pointer-events:none + hijos auto ya existe (#nav-arrows). dispararSfx(dir) es el punto de entrada WebAudio existente (LAZY post-gate, jamás lanza) |
</phase_requirements>

## Summary

La fase v6 toca tres superficies INDEPENDIENTES del regalo: (1) los valores de `background-image` de los 5 paneles .banda-bg-pane en v5.css (remote → local, cambio puramente de dato, la capa/crossfade/wiring v5 quedan INTACTOS), (2) el precache del SW (1 línea de globPatterns en vite.config.js), y (3) una banda NUEVA de stickers interactivos (HTML estático + CSS nuevo en capa v6.css + wiring class-only con módulo puro). Ninguna requiere dependencias nuevas: Vanilla CSS/JS sobre el pipeline Vite existente.

El riesgo técnico #1 era la resolución de rutas de assets de public/ bajo el trio `base:'./'` + viteSingleFile + file://. **Verificado EN VIVO hoy con un build experimental**: Vite 8 deja las referencias relativas (`img/bg/dookie.jpg`) SIN TOCAR en CSS y HTML (con warning informativo), el singlefile inlinea el CSS en dist/index.html, la URL relativa resuelve contra el documento → dist/img/… que Vite copió de public/. Funciona también en dev server (public/ se sirve en la raíz). Conclusión: rutas relativas peladas, exactamente como pide la idea. Usar `/img/...` absoluto ROMPERÍA file:// (resolvería a la raíz del disco) — PROHIBIDO.

El riesgo técnico #2 son los CONTRATOS exact-string de la suite: `v5bg:urls` exige HOY las 5 URLs remotas (count image-cdn- === 5) y `pwa:manifest-config` exige el string EXACTO `globPatterns: ['**/*.{html,webmanifest,png,md}']`. Ambas verificaciones deben actualizar su cuerpo EN LA MISMA TAREA ATÓMICA que cambia el artefacto (patrón "tarea atómica" de v2: la suite jamás ve estado intermedio).

Para V6-STICK, el namespace nuevo `stkv-*` separa la banda interactiva del sistema decorativo v1-v4 (`class="sticker` — el check est03:stickers cuenta 13 y sigue ≥6 sin tocarlo). La capa nueva v6.css es la última de la cascada (después de v5.css), contenedor fixed z-40 con pointer-events:none y stickers individuales pointer-events:auto (patrón #nav-arrows). Die-cut para chico-gafas: borde blanco 3px via var(--punk-white) + border-radius + sombra + rotación leve (el blanco opaco DENTRO del png queda recortado por el radius = sticker físico).

**Primary recommendation:** Wave 0 declara el contrato Nyquist v6 (stickerCore.js puro GREEN + 2 checks PENDING needsFiles-gated) ANTES de tocar artefactos; luego 2 planes paralelos (bg-local+PWA precache con tareas atómicas / stickers HTML+CSS) + 1 plan de wiring (depende del CSS) + plan de cierre con doble corrida de suite.

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| Vanilla CSS (sin librerías nuevas) | n/a | Swap de URLs bg + capa stkv + die-cut + wiggle/glitch | El proyecto es 100% vanilla; cascada contrato: tokens>textures>player>shell>slides>boards>stickers>xp>p5>responsive>uiux>v4>v5(+v6 NUEVA última) |
| Vanilla JS ES modules | n/a | Wiring stickers class-only (stickers.js + stickerCore.js puro) | mus05: 0 appendChild/innerHTML en src/; patrón bg.js/bgCore.js |
| Vite 8.4.5 + validate.mjs | existente | Build + suite Nyquist (81 checks hoy) | `node scripts/validate.mjs` rápido; `npm run validate` = build + suite |
| vite-plugin-pwa (workbox generateSW) | existente | Precache de public/img (jpg/webp en globPatterns) | Ya instalado; solo se amplía el glob — includeAssets PROHIBIDO (Pitfall 7 v2: duplica entradas) |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Rutas relativas peladas (`img/bg/dookie.jpg`) en CSS/HTML | `/img/...` absoluto | Absoluto: correcto en dev server pero ROMPE file:// (resuelve a la raíz del disco) — PROHIBIDO. **Elegido: relativo** (verificado en vivo: funciona dev Y dist/file://) |
| Editar las 5 URLs in-place en v5.css | Capa v6.css que overridea background-image | Override: los CDN remotos seguirían referenciados (no es reemplazo, fetches muertos, y v5bg:urls seguiría exigiendo remotos = contrato mentiroso). **Elegido: editar v5.css in-place + actualizar el cuerpo del check en la misma tarea atómica** |
| <img> para stickers | div + background-image | **Elegido: <img>** — die-cut con border/border-radius/sombra nativos, draggable="false", alpha real de los PNG se preserva (background-image también la preserva, pero el die-cut necesita elemento con borde propio y <img> es semánticamente el asset) |
| dispararSfx('next') para stickers | Nuevo oscilador/timbre en sfxCore | La idea LOCKED dice "SFX WebAudio (sistema existente)" — reutilizar dispararSfx tal cual (sistema LAZY post-gate, jamás lanza). Nuevo timbre = scope creep |
| Namespace stkv-* nuevo | Reutilizar class="sticker" | class="sticker" engancharía los 13+5 en est03:stickers (pointer-events:none de la base decorativa pisaría la interactividad por cascada — stickers.css es capa anterior). **Elegido: stkv-* aislado con su propio check** |

**Installation:** Ninguna — 0 dependencias nuevas (requisito del proyecto).

## Architecture Patterns

### Recommended Project Structure
```
src/
├── views/
│   ├── stickerCore.js      # NUEVO (V6-STICK, Wave 0): módulo PURO — registro congelado de stickers (id/clase/pos/dieCut/oculto móvil)
│   └── stickers.js         # NUEVO (V6-STICK): wiring class-only — click → dispararSfx + clase is-glitch (limpieza en animationend)
├── styles/
│   └── v6.css              # NUEVO: ÚLTIMA capa de la cascada (después de v5.css) — capa stkv + die-cut + wiggle/glitch + responsive + reduced-motion
└── (v5.css: SOLO cambian los 5 valores de background-image — remotos → locales)
index.html                  # 5 slots <img class="stkv …"> estáticos (hermanos a nivel body, tras la ♪)
vite.config.js              # globPatterns: jpg,webp agregados (precache public/img completo)
scripts/validate.mjs        # Wave 0: +3 checks v6; tareas atómicas actualizan v5bg:urls / pwa:manifest-config / pwa:dist-artifacts
public/img/bg/*.jpg         # YA EXISTEN (commit 3858ab3) — intocables
public/img/stickers/*       # YA EXISTEN (commit 3858ab3) — intocables
```

### Pattern 1: Referencias relativas a public/ (verificado EN VIVO 2026-12-23)
**What:** En este pipeline (base './' + viteSingleFile), una referencia relativa a un asset de public/ se deja intacta por Vite y resuelve contra el documento final.
**When to use:** SIEMPRE para assets de public/ en este proyecto (CSS url() y HTML img src).
**Example:**
```css
/* Source: experimento real 2026-12-23 — fixture con build punta a punta (descartado) */
.banda-bg-pane.bg-v1 { background-image: url('img/bg/dookie.jpg'); }
/* Build: "img/bg/test.jpg referenced in … didn't resolve at build time, it will remain
   unchanged to be resolved at runtime" → WARNING informativo, NO error. dist/index.html
   inlinea el <style> con url(img/bg/test.jpg) → resuelve vs dist/index.html → dist/img/… ✓ */
```
```html
<!-- Source: mismo experimento — <img> relativo sobrevive el build tal cual -->
<img class="stkv stkv-billie stkv-pos-tr" src="img/stickers/billie.png" alt="" aria-hidden="true" tabindex="-1" draggable="false">
```
**Warning esperado yace OK:** el executor DEBE ver exactamente 5 warnings "didn't resolve at build time" (uno por fondo local) — son el comportamiento correcto, jamás "arreglarlos" con rutas absolutas.

### Pattern 2: Capa fija de bordes con contenedor no-clickeable (existente en el proyecto)
**What:** Contenedor fixed pointer-events:none + hijos individuales pointer-events:auto — el container cubre la pantalla pero solo las cajas de los stickers capturan.
**When to use:** La capa stkv (idéntico a #nav-arrows, shell.css).
**Example:**
```css
/* Source: src/styles/shell.css líneas 44-49 (patrón #nav-arrows del propio proyecto) */
.stkv-layer { position: fixed; inset: 0; z-index: 40; pointer-events: none; }
.stkv { pointer-events: auto; }
```

### Pattern 3: Wiring class-only con limpieza por animationend (patrón del proyecto)
**What:** El JS togglea clases y las limpia en animationend (patrón slider.js enter-left/right); jamás genera DOM.
**When to use:** stickers.js — click → dispararSfx('next') + classList.add('is-glitch'); animationend/animationcancel → remove.
**Example:**
```js
// Source: patrón src/views/slider.js (nav05:transition) + src/player/sfx.js (disparo)
import { dispararSfx } from '../player/sfx.js';
export function initStkv() {
  const stickers = document.querySelectorAll('.stkv');
  if (!stickers.length) return;                    // guard no-op honesto
  stickers.forEach((st) => {
    st.addEventListener('click', () => {
      dispararSfx('next');                          // sistema existente (LOCKED idea v6)
      st.classList.add('is-glitch');                // animación CSS transform-only
    });
    st.addEventListener('animationend', () => st.classList.remove('is-glitch'));
    st.addEventListener('animationcancel', () => st.classList.remove('is-glitch'));
  });
}
```

### Anti-Patterns to Avoid
- **Rutas absolutas `/img/...` para assets de public/:** rompe file:// (raíz del disco). Relativo pelado — verificado en vivo.
- **Capa override de bg en v6.css dejando los remotos en v5.css:** no es reemplazo; fetches muertos online, contrato v5bg:urls mentiroso. Editar in-place.
- **includeAssets para public/img:** Pitfall 7 de v2 — duplica entradas del precache; SOLO globPatterns.
- **class="sticker" para la banda interactiva:** la base decorativa tiene pointer-events:none y pisaría la interactividad; además engancharía el conteo de est03.
- **z-index > 40 en la capa stkv:** pisaría #nav-arrows (z-60), ♪/player (z-65), overlay/wipe (z-90). Disciplina est03 consistente: ≤40 (aquí EXACTO 40).
- **Animaciones idle de stickers:** el wiggle SOLO en :hover y el glitch SOLO tras click — sin animación permanente (presupuesto perf + reduced-motion).
- **touch-action en v6.css:** el swipe del carrusel y el canvas del tablero quedan como están (disciplina v4stick/resp).
- **Generar los <img> stickers con JS:** mus05 — slots estáticos en index.html.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| SFX de click | Nuevo sintetizador | `dispararSfx('next')` (sistema v4 LAZY post-gate) | LOCKED idea v6: "sistema existente"; jamás lanza, toggle persistido |
| Precache offline | SW fetch handler custom | workbox globPatterns +1 línea | generateSW ya operativo; includeAssets PROHIBIDO |
| Die-cut | Recortar el png (canvas/WebGL) | CSS border/border-radius/box-shadow/rotate | drawImage PROHIBIDO en src/ (canvas taint, auditoría Mia); CSS logra el look físico |
| Crossfade de fondos | Cualquier animación nueva | La capa v5 EXISTENTE (opacity/transform .6s) | Solo cambia el dato de las URLs — cero código nuevo |
| Suite de verificación | Tests nuevos | validate.mjs `check(name, needsFiles, fn)` | El contrato Nyquist vive ahí (81 checks hoy) |

**Key insight:** v6 es una fase de DATOS (rutas locales) + una capa decorativa NUEVA que reutiliza los patrones ya testeados del proyecto — casi cero lógica nueva.

## Common Pitfalls

### Pitfall 1: Rutas absolutas o rutas resueltas por Vite
**What goes wrong:** Usar `/img/bg/dookie.jpg` (absoluto) → bajo file:// resuelve a la raíz del disco → fondo vacío offline. Usar `../public/img/...` → Vite lo copia como asset con hash y la ruta en dist no es la esperada.
**Why it happens:** Instinto de "arreglar" el warning de Vite ("didn't resolve at build time").
**How to avoid:** Relativo pelado `img/bg/dookie.jpg` — verificado EN VIVO hoy (warning esperado, dist/img existe, resuelve contra el documento).
**Warning signs:** 5 warnings "didn't resolve at build time, it will remain unchanged" en el build — CORRECTO y esperado (uno por fondo local). NO son errores.

### Pitfall 2: Frontera roja por los checks exact-string (v5bg:urls / pwa:manifest-config)
**What goes wrong:** Cambiar v5.css (o vite.config.js) sin actualizar el cuerpo del check correspondiente en el MISMO commit → v5bg:urls (exige las 5 URLs remotas) o pwa:manifest-config (exige el globPatterns exacto viejo) FALLAN → suite roja en frontera.
**Why it happens:** Los checks de v5 afirman strings EXACTOS hoy vigentes.
**How to avoid:** TAREA ATÓMICA (patrón v2): artefacto + cuerpo del check en UN commit; correr la suite solo después de ambas ediciones.
**Warning signs:** 1 falla en la suite al cerrar la tarea.

### Pitfall 3: est02 invariant — assets jamás en src/
**What goes wrong:** Copiar/mover los jpg/png/webp a src/ (o importarlos con `?url` generando assets en src/) → est02:textures y v4stick:margins ROJOS (walk('src', imgs/audio) !== 0).
**Why it happens:** Confusión entre assets de public/ (servidos as-is) y assets de src/ (procesados por el bundler).
**How to avoid:** Los archivos YA VIVEN en public/img/ (commit 3858ab3) — las referencias relativas NO copian nada a src/. El invariant est02 sigue en 0.
**Warning signs:** count de walk('src', ['.png',...]) ≠ 0.

### Pitfall 4: La ♪ y las flechas ya ocupan bordes
**What goes wrong:** bottom-left directo (colisiona con la ♪ pineada z-65 44px) o mid-right a la altura exacta de la flecha (z-60, min 48×64, top:50%).
**Why it happens:** La idea pide bottom-left/mid-right como posiciones posibles — pero el mapa real de pantalla las tiene ocupadas.
**How to avoid:** Posiciones verificadas contra el CSS real: bottom-left = POR ENCIMA de la ♪ (bottom:64px = 10px margen + 44px botón + 10px aire), mid-right = POR DEBAJO de la flecha (top: calc(50% + 48px)). Esquinas top-left/top-right/bottom-right libres.
**Warning signs:** Sticker visualmente encima de la ♪ o de una flecha.

### Pitfall 5: mus05 y disciplina de la capa
**What goes wrong:** Generar los <img> con JS, o wiring con appendChild/innerHTML → mus05 rojo. Usar display:none para esconder stickers en móvil → rompe la disciplina compositada (usar visibility/opacity o quitar del layout con la clase).
**How to avoid:** Slots estáticos + wiring class-only (querySelectorAll + classList + animationend). Móvil: `display:none` en los 2 stickers ocultos es admisible SOLO en la capa stkv (no son el player — R2 aplica al iframe; los stickers son decorativos y los checks de display:none son sobre player.css/v5.css)… **decisión conservadora: esconder con la misma técnica del proyecto para decorativos (`visibility: hidden` + no capturar clicks — jamás display:none en la CAPA), manteniendo la disciplina 0 display:none en TODO v6.css** (check lo afirma).
**Warning signs:** grep display:none en v6.css ≠ 0.

### Pitfall 6: Cascada de imports de CSS
**What goes wrong:** Importar v6.css antes de v5.css → los overrides pierden la cascada; o después de swRegister.js (el registro del SW corre tras el boot de estilos por orden de main.js).
**How to avoid:** v6.css importada DESPUÉS de v5.css y ANTES de swRegister.js en main.js (última capa; el check nuevo lo afirma con indexOf).
**Warning signs:** Estilos stkv pisados o aplicando tarde.

### Pitfall 7: PWA precache incompleto o duplicado
**What goes wrong:** Olvidar webp (dallon) o jpg (7 fondos) en globPatterns → offline incompleto. Agregar includeAssets → duplica entradas (Pitfall 7 v2).
**How to avoid:** `globPatterns: ['**/*.{html,webmanifest,png,md,jpg,webp}']` — SOLO globPatterns. Verificación: dist/sw.js fresco contiene img/bg/dookie.jpg (extensión del check pwa:dist-artifacts en la misma tarea que el build fresco).
**Warning signs:** sw.js sin entradas img/.

### Pitfall 8: Hover wiggle animando propiedades caras
**What goes wrong:** Wiggle con width/left/background → presupuesto perf de Phase 1 violado (los checks de keyframes son SOLO transform/opacity).
**How to avoid:** @keyframes de v6.css exclusivamente transform/opacity (patrón est03/uiux — el check nuevo lo audita igual).
**Warning signs:** grep width:/left: dentro de @keyframes de v6.css.

## Code Examples

### Assets verificados (2026-12-23 — commit 3858ab3, medidos con System.Drawing)
```text
public/img/bg/    dookie.jpg 240003B · persona5.jpg 118389B · ok-computer.jpg 310015B ·
                  the-bends.jpg 105875B · in-rainbows.jpg 269684B · american-idiot.jpg 121586B · mcr.jpg 31190B
public/img/stickers/  billie.png 288188B 432×462 · chica-bate.png 326974B 513×966 (MUY alta) ·
                  chico-gafas.png 100726B 326×420 (FONDO BLANCO OPAQUE → die-cut) ·
                  kira.png 27398B 348×355 · dallon.webp 18370B (VP8 lossy, dims sin verificar — CSS la dimensiona)
```

### Mapeo de zonas de pantalla (CSS real leído hoy)
```text
OCUPADO:  ♪ .player-toggle        fixed left:10px bottom:10px 44px   z-65 (v5.css)
          #view-nav (dots+sfx)    fixed bottom:16px center           z-60 (shell.css)
          #nav-arrows             fixed top:50% left/right min48×64  z-60 (shell.css)
          player panel            ventana arrastrable                z-65 (player.css, host left strip)
          wipe/overlay            fixed inset                        z-90 (p5.css/boards.css)
LIBRE:    top-left / top-right / bottom-right (esquinas) · bottom-left POR ENCIMA de la ♪ (bottom:64px)
          · mid-right POR DEBAJO de la flecha (top: calc(50% + 48px)) · mid-right por encima NO (flecha)
```

### Contratos exact-string que cambian (tareas atómicas)
```text
1. v5bg:urls (validate.mjs): cuerpo viejo exige 5 URLs https://image-cdn-*.spotifycdn.com/… y count(image-cdn-)===5
   → cuerpo NUEVO (misma tarea que el swap de v5.css): 5 rutas locales EXACTAS presentes en v5.css
   ('img/bg/dookie.jpg', 'img/bg/persona5.jpg', 'img/bg/ok-computer.jpg', 'img/bg/the-bends.jpg', 'img/bg/in-rainbows.jpg')
   + count('image-cdn-') === 0 (reemplazo REAL) + count('ab67616d00008274') === 0 (hi-res sigue PROHIBIDA)
   + existsSync de los 5 archivos en public/img/bg/ (la suite VERIFICA los assets en disco)
2. pwa:manifest-config: 'globPatterns: ['**/*.{html,webmanifest,png,md}']'
   → 'globPatterns: ['**/*.{html,webmanifest,png,md,jpg,webp}']' (misma tarea que vite.config.js)
3. pwa:dist-artifacts: extender con assert sw.js fresco contiene 'img/bg/dookie.jpg'
   (misma tarea que el build fresco + commit de dist/)
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Fondos bg = URLs remotas CDN Spotify | Fondos bg = archivos locales public/img/bg | v6 (esta fase) | Offline REAL bajo file://; est02 sigue 0 (cuenta src/) |
| vista6 = Black Parade remota | vista6 = in-rainbows local | v6 (LOCKED idea) | mcr.jpg queda alternate sin wire |
| Stickers solo decorativos (pointer-events none) | Banda stkv interactiva (hover/click) | v6 (esta fase) | z-40 bajo player; namespace aislado de est03 |
| Precache: html/webmanifest/png/md | + jpg + webp (public/img completo) | v6 (esta fase) | ~1.9MB precache — offline completo del regalo |

## Open Questions

1. **¿5 stickers en 5 posiciones o alguno de reserva?**
   - What we know: la idea permite 4-5 posiciones ("uno puede quedar de reserva o rotar").
   - Recomendación: los 5 colocados (billie=tr, kira=tl, chico-gafas=bl-die-cut, chica-bate=mr, dallon=br) — ninguno queda afuera; en móvil se esconden chica-bate y billie (los 2 más grandes) y los otros 3 se reducen. Decisión congelada en stickerCore.js (contrato testeado).
2. **¿Timbre específico para stickers?**
   - La idea LOCKED dice "sistema existente" → dispararSfx('next'). Un timbre nuevo sería scope creep y tocaría sfxCore (contrato v4sfx:unit congelado).

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | validate.mjs custom (node:assert) — 81 checks hoy |
| Config file | scripts/validate.mjs (check(name, needsFiles, fn) con needsFiles-gating PENDING) |
| Quick run command | `node scripts/validate.mjs` |
| Full suite command | `npm run validate` (vite build + validate.mjs sobre dist fresco) |

### Phase Requirements → Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| V6-BG-LOCAL | 5 rutas locales en v5.css, 0 URLs CDN, assets en disco, precache jpg/webp, sw.js con img/ | static (asserts sobre v5.css/vite.config.js/dist/sw.js) | `node scripts/validate.mjs` (v5bg:urls ACTUALIZADO + pwa:manifest-config ACTUALIZADO + pwa:dist-artifacts EXTENDIDO) | ✅ checks existen — cuerpos se actualizan EN TAREA ATÓMICA con cada artefacto |
| V6-STICK | Registro congelado (core puro), capa HTML+CSS disciplinada (z-40, die-cut, responsive, reduced-motion, keyframes transform/opacity), wiring class-only con SFX existente y mus05 | unit (stickerCore) + static | `node scripts/validate.mjs` (v6stkv:unit GREEN W0 + v6stkv:layer + v6stkv:wire PENDING) | ❌ Wave 0 (unit GREEN al crear módulo) |

### Sampling Rate
- **Per task commit:** `node scripts/validate.mjs`
- **Per wave merge:** `npm run validate` (build fresco)
- **Phase gate:** Doble corrida (node directo + npm run validate) ×2 antes de /gsd-verify-work — patrón del proyecto (81·0·0 ×2 en v5)

### Wave 0 Gaps
- [ ] `src/views/stickerCore.js` — registro puro congelado de los 5 stickers (id/clase/posición/dieCut/ocultos en móvil) + helpers; importable desde validate.mjs
- [ ] Checks v6 en `scripts/validate.mjs`: `v6stkv:unit` (GREEN en Wave 0) + `v6stkv:layer` (gate v6.css) + `v6stkv:wire` (gate stickers.js)
- [ ] Actualizaciones de cuerpos EXISTENTES NO van en Wave 0 (serían rojas): v5bg:urls en la tarea atómica del swap, pwa:manifest-config + pwa:dist-artifacts en la tarea atómica de precache (patrón "tarea atómica" v2)

## Sources

### Primary (HIGH confidence)
- **Experimento EN VIVO (2026-12-23):** fixture Vite 8.4.5 descartable (creado bajo C:\interactive, borrado tras la prueba) con base './' + viteSingleFile + public/img de prueba → build exitoso con warning "remain unchanged to be resolved at runtime" para CSS url() relativo Y HTML img src relativo; dist/index.html conserva `url(img/bg/test.jpg)` y `src="img/stickers/test.png"`; dist/img/… existe (copia public/); árbol dist verificado.
- **Assets medidos:** System.Drawing sobre los 4 PNG (dims reales) + bytes de dallon.webp (RIFF/WEBP/VP8 lossy).
- **Código fuente leído hoy:** scripts/validate.mjs COMPLETO (los 81 checks), src/styles/v5.css, src/main.js, vite.config.js, src/player/sfx.js, src/styles/shell.css (nav), src/styles/player.css (z/pointer-events), dist/sw.js (formato del precache manifest), index.html (banda-bg + stickers decorativos), git log/show 3858ab3 (los 12 assets YA commits).

### Secondary (MEDIUM confidence)
- Dimensiones de dallon.webp (header VP8 lossy no parseado — CSS la dimensiona; irrelevante para el contrato).

### Tertiary (LOW confidence)
- Ninguno pendiente de validación — todas las afirmaciones críticas verificadas en vivo o leyendo el código.

## Metadata

**Confidence breakdown:**
- Resolución de rutas public/ (Vite+singlefile+file://): HIGH — experimento punta a punta ejecutado hoy
- Arquitectura stkv (zonas libres, patrón contenedor, die-cut, SFX): HIGH — CSS real leído + assets medidos
- Pitfalls: HIGH — derivados de checks reales de validate.mjs y del experimento (no hipótesis)

**Research date:** 2026-12-23
**Valid until:** 2027-01-22 (los assets ya están commiteados; el comportamiento de Vite verificado sobre la versión exacta del proyecto)
