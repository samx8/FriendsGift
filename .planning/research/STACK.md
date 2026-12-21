# Stack Tecnológico — Sitio Punk 2000s (Regalo de Navidad)

**Proyecto:** Página web personal punk 2000s — regalo de Navidad
**Investigado:** 2026-12-21
**Modo:** Ecosystem (stack para sitio estático interactivo de una sola página)
**Confianza general:** ALTA (todas las versiones y APIs verificadas contra fuentes oficiales hoy)

---

## Veredicto del stack (decisión principal)

### ✅ RECOMENDADO: Vanilla HTML/CSS/JS + Vite como build tool. **SIN React.**

| Criterio | Vanilla + Vite | Vite + React |
|----------|---------------|--------------|
| Complejidad del código | ~600-900 líneas JS divididas en módulos | Componentes + hooks + estado para lo mismo |
| Reproductor persistente (música sigue sonando) | Trivial: el iframe vive FUERA del contenedor de sliders, nunca se re-crea | Requiere disciplina con portales/ref para evitar que React re-monte el iframe |
| Iframe de Spotify (terceros) | Integración directa con el callback del iFrame API | La librería no aporta nada: el iframe no es un componente React |
| Tablero canvas de grafiti | Canvas API nativa, bucle de eventos simple | Igual que vanilla pero con wrappers inútiles |
| Curva para iterar rápido (deadline regalo) | Editar y ver | Editar + entender el modelo mental de React |
| Bundle final | ~10-20 KB propios | +~140 KB de runtime React para 4 widgets |

**Por qué NO React en este caso:**

1. **El requisito más delicado del proyecto** (música persistente al cambiar de slider) se resuelve gratis en vanilla: el DOM estático con el iframe del reproductor fuera del contenedor de sliders, y los sliders solo cambian `transform`/`display` de sus propios contenedores. En React, cada cambio de estado que re-renderiza un ancestro del iframe puede destruir la reproducción si no se aísla bien con `memo`/portales — riesgo puro, beneficio cero.
2. **No hay datos ni UI reactiva compleja**: sliders (índice + botones), un board de notas y un canvas. Nada justifica un runtime de UI.
3. **Deadline de regalo**: menos capas = menos tiempo depurando interacciones entre React y una librería de terceros que muta el DOM (el iFrame API reemplaza el `<div>` por un `<iframe>` internamente — patrón que choca mal con reconciliación de React).

**Por qué SÍ Vite (aunque el sitio es "simple"):**

- Dev server con recarga instantánea mientras se ajusta la estética (vas a iterar mucho sobre collage/texturas).
- Permite dividir el JS en módulos ES (`sliders.js`, `player.js`, `board.js`, `storage.js`) sin configurar nada.
- `vite build` produce un `dist/` minificado para entregar al dispositivo del regalo.
- **Configuración obligatoria:** `base: './'` en `vite.config.js` para que el build funcione con rutas relativas (el sitio se entregará en un dispositivo, no en la raíz de un dominio).
- **Trampa crítica:** los módulos ES **no funcionan abriendo el HTML desde `file://`** (bloqueo CORS del navegador). Para la entrega: `npm run build` + servir `dist/` con cualquier servidor estático (`npx serve dist`) en el dispositivo del regalo. Alternativa si no se quiere servidor: compilar todo a un único archivo (ver Alternativas).

**Confianza: ALTA.** Versión verificada hoy vía registro npm: **Vite 8.4.5** (motor: Node `^20.19.0 || >=22.12.0`).

---

## Stack recomendado

### Core

| Tecnología | Versión | Propósito | Por qué |
|------------|---------|-----------|---------|
| HTML5 + CSS3 (vanilla) | — | Estructura y estética zine | Control total de collage/texturas/transformaciones; sin clases utility que peleen con la estética |
| JavaScript (ES modules) | ES2022 | Toda la interactividad | Los navegadores objetivo (Chrome/Firefox/Edge/Safari actuales) soportan todo lo necesario sin transpilar |
| Vite | **8.4.5** | Dev server + build | DX de módulos, minificación, build con `base: './'` |
| Node.js | ≥ 22.12 (o 20.19+) | Runtime de Vite | Requisito de engines de Vite 8 |

### Integración Spotify

| Tecnología | Versión | Propósito | Por qué |
|------------|---------|-----------|---------|
| **Spotify iFrame API (Embeds)** | SDK en `https://open.spotify.com/embed/iframe-api/v1` | Reproductor embebido persistente | Público, sin OAuth, sin registro de app, sin Premium. Verificado hoy en docs oficiales |
| Spotify oEmbed API | `GET https://open.spotify.com/oembed?url=...` | Metadatos (nombre de track, portada) para el overlay custom del slider de Spotify | Sin auth, **CORS `Access-Control-Allow-Origin: *` verificado en vivo hoy** para tracks Y playlists → funciona client-side sin backend |

**Cómo encaja con los requisitos del proyecto:**

- **Reproductor persistente:** `IFrameAPI.createController(element, options, callback)` crea un controller. El elemento vive en el DOM **fuera** del contenedor de sliders → la música nunca se interrumpe al navegar.
- **Cambiar de playlist sin cortar la música ni re-crear el embed:** `EmbedController.loadEntity(uriOUrl)` (método actual; acepta URI `spotify:playlist:...` o URL completa `https://open.spotify.com/playlist/...` — este último ideal porque el usuario pegará la URL de la playlist). Métodos verificados: `play()`, `pause()`, `resume()`, `togglePlay()`, `restart()`, `seek(s)`, `destroy()`.
- **Portada + nombre de canción actual:** el evento `playback_started` dispara **una vez por track** dentro de playlists/álbumes y trae `e.data.playingURI` → con ese URI se consulta oEmbed (devuelve `title` + `thumbnail_url`) y se actualiza el overlay custom. Cacheable por URI en localStorage.
- **Constante de playlist default:** una constante JS al inicio de `player.js` (ej. `const DEFAULT_PLAYLIST_URL = 'https://open.spotify.com/playlist/XXXX'`) que el usuario editará después; la elegida se guarda en localStorage.
- **Autoplay (crítico para la entrega):** los docs oficiales advierten que el autoplay sin gesto del usuario puede estar bloqueado (Safari lo bloquea; Chrome restringe audio sin interacción). **Diseño recomendado:** pantalla de entrada estilo flyer punk ("PULSÁ PARA ENTRAR") cuyo click hace de gesto inicial → el mismo click puede `EmbedController.play()`. Convierte una limitación de navegador en parte de la experiencia zine.

**⚠️ Requisito del iframe:** NO modificar ni eliminar el atributo `allow="encrypted-media"` del iframe que genera el embed — los docs oficiales de troubleshooting indican que sin él solo se reproducen previews de menos de 30 segundos. Si se usa el iFrame API, esto viene manejado; no reenvolver el iframe a mano.

**⚠️ Sin sesión de Spotify en el navegador:** usuarios sin sesión lograda pueden escuchar solo previews cortos. Para el regalo: dejar sesión iniciada en el navegador del dispositivo (o al menos saber que sin login hay previews). El embed **no requiere Premium** para reproducir completo en navegador desktop con sesión iniciada.

### ❌ Descartado: Web Playback SDK

> Cita oficial (docs actuales, verificada hoy): *"The Web Playback SDK requires a Spotify Premium subscription (mobile only types of premium subscriptions are excluded)"*.

Requiere además registrar una app en el Dashboard de Spotify y flujo OAuth con token. Es la herramienta correcta para crear un "dispositivo Spotify Connect" custom — **no** para un regalo estático donde el receptor quizá no tiene Premium. Descartado definitivamente.

### Tipografías (Google Fonts — todas verificadas hoy en el catálogo oficial, subset latin OK)

Las fuentes display en Google Fonts casi todas tienen solo peso 400; para jerarquía usar tamaño/rotación/color, no peso. Cargar vía `<link href="https://fonts.googleapis.com/css2?family=...&display=swap">`.

| Uso | Fuente recomendada | Alternativas (verificadas) | Por qué |
|-----|--------------------|---------------------------|---------|
| Slider texto estilo **Persona 5** (jagged/agresivo) | **Rubik Glitch Pop** | Metal Mania (muy P5, jagged metal), Rubik Wet Paint, Rubik Distressed, Rubik Dirt, Honk | Glitch pop exactamente el look P5: agresivo, distorsionado, cartelero |
| Slider texto estilo **Green Day** (hand-drawn punk) | **Permanent Marker** | Rock Salt (más garabato), Caveat Brush, Freckle Face, Knewave | Hand-drawn tipo marcador = logo/flyer era Dookie/Warning |
| Slider texto **zine/grunge** | **Rock Salt** | Rubik Distressed (xerox desgastado), Dokdo, Barrio, Kranky | Tercera voz tipográfica con textura DIY |
| Cuerpo de texto / notas (zine legible) | **Courier Prime** (400/700, monospace) | Special Elite (máquina de escribir, solo 400) | Máquina de escribir = zine fotocopiado; legible en párrafos largos |
| Título del tablero de grafiti | **Rubik Spray Paint** | Lacquer (barniz/spray), Rubik Marker Hatch | Literalmente aerosol — el nombre del tablero escrito "en la pared" |
| Stencils/flyers (subtítulos, stickers) | **Stardos Stencil** (400/700) | Saira Stencil y Big Shoulders Stencil (100-900, si se necesita rango de pesos) | Estética stencil punk de plantilla |

**Estructura recomendada:** 3 sliders de texto = 3 fuentes distintas (Rubik Glitch Pop / Permanent Marker / Rock Salt) exactamente como pide el requisito; Courier Prime como fuente de cuerpo y de las notas; Rubik Spray Paint solo para el titular del tablero; Stardos Stencil para etiquetas/botones tipo sello. **No mezclar más de 5 fuentes** o el collage pierde legibilidad.

### Canvas (tablero de grafiti)

| Tecnología | Versión | Propósito | Por qué |
|------------|---------|-----------|---------|
| **Canvas 2D API nativa** | estándar | Dibujo, efecto spray, export | El efecto graffiti spray es ~30 líneas custom (círculos aleatorios con alpha disperso alrededor del puntero); cero dependencias para lo más custom del sitio |
| perfect-freehand (opcional) | **1.2.3** | Trazos suaves tipo pincel si se quiere modo "marcador" además del spray | 1 KB, MIT, sin deps; verificada en npm hoy |

**Efecto spray recomendado (implementación):** en `pointermove`, dibujar N (~15-25 por frame) circulitos de radio 0.5-2 px con alpha bajo (0.05-0.2) distribuidos uniformemente dentro de un radio (~12-20 px) alrededor del puntero; densidad y radio ligados al "tamaño del pincel". Resultado: aerosol realista con cualquier color del selector.

**Export de notas como imagen:** `canvas.toBlob(...)` + `URL.createObjectURL` + `<a download="nota-punk.png">` (mejor que `toDataURL` para memoria). Fondo del canvas: rellenar con el color de papel/textura del zine antes de exportar para que la nota no salga con fondo transparente raro.

### Persistencia (localStorage)

| Patrón | Detalle | Por qué |
|--------|---------|---------|
| **Una sola key namespaced + versionada** | `punk-gift:v1` con `{ version: 1, playlist: {default, chosen}, notas: [...], trazos: [...] }` via `JSON.stringify` | localStorage solo guarda strings (MDN); una key evita orfandad y facilita migración futura por `version` |
| **Detección de disponibilidad** | Patrón `storageAvailable('localStorage')` de MDN (try/catch con `QuotaExceededError`) | Modo privado/deshabilitado devuelve quota 0; el sitio debe funcionar degradado sin persistencia |
| **Escritura defensiva** | `try/catch` en cada `setItem` | `QuotaExceededError` si se llena; avisar con un toast punk en vez de romper |
| **Trazos como vector, NO como imagen** | Guardar `[{color, size, puntos: [[x,y],...]}]` y re-dibujar al cargar | Un PNG del tablero completo como dataURL puede pasar 1-2 MB (quota típica ~5 MB por origen); los trazos vectoriales son pocos KB y se re-exportan en cualquier resolución |
| **Playlist elegida junto a la default** | `playlist: { default: URL_CONST, chosen: url_o_null }` | Cumple el requisito de "quede GUARDADA junto a la default" |

### Sliders (navegación)

| Tecnología | Versión | Cuándo |
|------------|---------|--------|
| **Slider hand-rolled (~60 líneas)** | — | **Recomendado.** Estado `index`, botones prev/next, `transform: translateX()` con `transition`. Control total del estilo punk (botones = stickers/graffiti) |
| Swiper | **14.5.0** | Solo si se exige swipe táctil/gestos. Verificado hoy; MIT. Sus CSS default chocan con la estética custom — usar módulos `swiper/modules` mínimos si se adopta |

---

## Alternativas consideradas y descartadas

| Categoría | Recomendado | Descartado | Por qué no |
|-----------|-------------|------------|------------|
| Framework UI | Vanilla JS | React 19.3.1 / Vue / Svelte | 4 widgets sin estado complejo; el runtime no aporta y complica el iframe persistente de Spotify (ver Veredicto) |
| Spotify playback | iFrame API (Embeds) | Web Playback SDK | **Premium obligatorio** + OAuth + registro de app (cita oficial verificada hoy) |
| Metadatos de track | oEmbed (CORS `*` verificado) | Web API REST de Spotify | La Web API exige OAuth token siempre; oEmbed no |
| Build | Vite 8 | Sin build tool (un solo HTML+JS inline) | Vite da DX de módulos y minificación casi sin costo; si algún día se necesita entrega 100% `file://`, se puede embeber todo en un HTML único como plan B |
| Sliders | Hand-rolled | Swiper 14.5.0, carousel libs | Control estético total; Swiper solo si se requieren gestos táctiles |
| Canvas | Canvas 2D + brush custom | p5.js, three.js, libs de paint completas | p5.js (~1 MB) es un runtime de creative coding para algo que son 30 líneas; three.js no aplica (2D) |
| Persistencia | localStorage (vector strokes) | IndexedDB, dataURL de canvas completo | IndexedDB es sobreingeniería para <100 KB de datos; dataURL arriesga quota (ver patrones) |
| CSS | CSS custom (variables) | Tailwind / preprocesadores | La estética es 100% custom (texturas, rotaciones, stickers); Tailwind pelea contra eso; Vite ya compila CSS plano con imports |

---

## Instalación

```bash
# Scaffold mínimo (sin plantilla React)
npm create vite@latest . -- --template vanilla
npm install          # dev server listo

# Opcional (solo si se decide usar):
npm install perfect-freehand   # trazos suaves (1.2.3)
npm install swiper             # gestos táctiles (14.5.0) — NO recomendado por defecto
```

```js
// vite.config.js — OBLIGATORIO para entrega en dispositivo
import { defineConfig } from 'vite';
export default defineConfig({
  base: './', // rutas relativas: el dist funciona servido desde cualquier subcarpeta
});
```

```bash
npm run build          # genera dist/
npx serve dist         # servir el regalo en el dispositivo (los módulos ES NO funcionan desde file://)
```

---

## Fuentes (verificadas hoy, 2026-12-21)

| Fuente | Qué confirmó | Confianza |
|--------|--------------|-----------|
| developer.spotify.com/documentation/embeds (Overview + iFrame API reference) | iFrame API público, métodos (`createController`, `loadEntity`, `play`, `pause`, `resume`, `togglePlay`, `seek`, `destroy`) y eventos (`ready`, `playback_started` con `playingURI` por track, `playback_update` con posición/duración) | ALTA |
| developer.spotify.com/documentation/embeds/reference/oembed | oEmbed sin auth: `title`, `thumbnail_url`; probado EN VIVO: 200 y `Access-Control-Allow-Origin: *` para track y playlist | ALTA |
| developer.spotify.com/documentation/web-playback-sdk | "requires a Spotify Premium subscription" — descarte confirmado | ALTA |
| developer.spotify.com/documentation/embeds/tutorials/troubleshooting | Previews <30s sin `allow="encrypted-media"`; navegadores soportados del embed | ALTA |
| registry.npmjs.org (live) | vite 8.4.5, react 19.3.1, swiper 14.5.0, perfect-freehand 1.2.3 | ALTA |
| fonts.google.com/metadata/fonts (catálogo oficial) | Existencia, categoría, pesos y subset latin de las 20+ fuentes recomendadas | ALTA |
| MDN Web Storage API (act. 2026-05) | localStorage: strings only, patrón `storageAvailable()`, `QuotaExceededError`, persistencia entre sesiones | ALTA |
| Nota de autoplay en docs del iFrame API + políticas de autoplay (Safari/Chrome) | Autoplay requiere gesto de usuario en Safari y audio sin gesto restringido en Chrome | ALTA (docs Spotify) |
| Cuota típica de localStorage ~5 MB por origen | Número definido por cada navegador (el estándar no fija cuota) | MEDIA (comportamiento consistente en Chrome/Firefox/Safari, sin cifra en el estándar) |
| Playback completo del embed para usuarios con sesión (free o Premium) | Comportamiento documentado parcialmente (troubleshooting habla de previews solo en casos borde); la distinción exacta free-vs-preview por región puede variar | MEDIA — probar con la playlist final en el dispositivo antes de entregar |
