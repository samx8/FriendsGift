# Phase 1: Fundaciones Punk — Shell SPA + Audio Persistente — Research

**Researched:** 2026-12-21
**Domain:** SPA vanilla de un solo HTML (Vite 8 + singlefile, entrega `file://`) con Spotify iFrame API como capa de audio persistente + estética punk base (tokens CSS, texturas, tipografías) + gestor de playlists con localStorage
**Confidence:** ALTA (APIs de Spotify y compat del plugin singlefile re-verificadas contra fuentes oficiales HOY; fuentes Google Fonts verificadas en vivo HOY)

## Summary

Esta fase fusiona tres entregas que la research original separaba (Shell/Setup, Audio core, Gestor de playlists) porque comparten un mismo objetivo: **que el regalo exista, suene y no se corte**. La conclusión central de toda la investigación previa se mantiene y se re-verificó hoy: la música persistente NO se logra con código clever sino con **estructura del DOM** — el iframe de Spotify vive en la raíz de la app, hermano del contenedor de vistas, se colapsa solo con CSS, y se cambia de playlist con `controller.loadEntity(uri)` sin recrear nada. En vanilla JS esto es *trivialmente* cierto porque no hay framework que re-monte nodos: el riesgo se elimina por diseño.

El punto NUEVO más importante verificado en esta sesión: **`vite-plugin-singlefile@2.3.4` declara `peerDependencies: vite ^5.4.21 || ^6 || ^7 || ^8.0.0`** — compatible con Vite 8.4.5 (registro npm, live hoy). Su README confirma explícitamente qué funciona bajo `file://` (doble click): `localStorage` ✅, assets locales relativos ✅, **fuentes e imágenes externas ✅** (las Google Fonts cargan sin servidor), y qué NO funciona (History API — no la usamos; chunks por `import()` dinámico — prohibirlos). Esto hace que el criterio de éxito #1 (doble click sin flash blanco) sea alcanzable con: `base: './'` + `viteSingleFile()` + estilos críticos inline en el `<head>` del `index.html`.

Las seis tipografías nombradas en REQUIREMENTS.md fueron verificadas en vivo HOY contra la CSS API de Google Fonts: `Permanent Marker`, `Sedgwick Ave Display`, `Rubik Glitch`, `Rubik Distressed`, `Nosifer`, `Special Elite` — todas existen, todas **solo peso 400** (jerarquía por tamaño/rotación/color, no por peso). El contrato de la iFrame API se re-confirmó contra la referencia oficial: `createController(element, options, callback)` con 3 parámetros obligatorios, options `{uri|url, width, height}` (si van ambos, `url` gana), `loadEntity(uri|url)` para cambiar contenido, eventos `ready`/`playback_started`/`playback_update`, y la nota oficial de autoplay bloqueado sin gesto → Welcome Gate obligatorio.

**Primary recommendation:** Construir en este orden: (1) scaffold Vite 8 + singlefile con build abrible por doble click desde el primer commit, (2) storage facade + normalizador de playlists como módulos puros testeables en Node, (3) PlayerLayer en raíz con `createController` único + Welcome Gate + colapso CSS-only, (4) PlaylistService con persistencia y fallback, (5) vistas placeholder con nav para el test de humo "play → 5 cambios → sigue sonando".

## Standard Stack

### Core

| Tecnología | Versión | Propósito | Por qué es estándar aquí |
|------------|---------|-----------|--------------------------|
| HTML5 + CSS3 vanilla (ES modules) | ES2022 | Shell, tokens, texturas, interacción | Control total de la estética zine; el iframe persistente sobrevive gratis sin runtime de UI |
| Vite | **8.4.5** (verificado registro npm hoy) | Dev server + build | DX de módulos sin config; build minificado con `base: './'` |
| vite-plugin-singlefile | **2.3.4** (verificado hoy; peerDeps incluyen `vite ^8.0.0`) | Inlinear todo JS/CSS en un único `dist/index.html` | Es lo que hace posible el doble click bajo `file://` (modo de entrega POR DEFECTO del proyecto) |
| Node.js | ≥ 20.19 o ≥ 22.12 | Runtime de Vite 8 | Requisito de engines |
| Spotify iFrame API (Embeds) | script `https://open.spotify.com/embed/iframe-api/v1` | Reproductor persistente | Público, sin OAuth, sin Premium, sin registro de app — verificado hoy en docs oficiales |

### Supporting

| Tecnología | Versión | Propósito | Cuándo usar |
|------------|---------|-----------|-------------|
| Google Fonts (CSS API v2) | — | EST-04/05/06: display Green Day + P5 + cuerpo typewriter | Cargar 3–5 familias con `display=swap`; funcionan bajo `file://` (README singlefile: "Requests for fonts from external web sites ✅") |
| localStorage vía facade única | — | Persistencia de playlist elegida + estado colapsado | Única puerta a storage; claves `punk:v1:*` versionadas desde el día 1 |
| SVG `feTurbulence` data-URI | — | Textura de ruido liviana (EST-02) sin assets | Texturas 100% CSS (layers + blend modes), cero bytes de red |
| `node:assert` + script propio `scripts/validate.mjs` | — | Verificación estática + unit del normalizador | Cero dependencias nuevas; ver sección Validation Architecture |

### Alternativas Consideradas

| En vez de | Podría ser | Tradeoff |
|-----------|-----------|----------|
| iFrame API | Web Playback SDK | **Descartado definitivo** (cita oficial: "requires a Spotify Premium subscription" + OAuth + registro) |
| singlefile | Servir `dist/` con `npx serve` | El servidor requiere pasos extra en el dispositivo del regalo; singlefile = doble click directo. El plan B (servir) sigue válido si singlefile falla algo en el dispositivo real (se prueba en Phase 4) |
| Vitest para el normalizador | `node:assert` en script propio | El normalizador es una función pura sin DOM: Node lo importa y testa directo, sin agregar devDependencies. Vitest se justifica cuando haya >1 módulo puro con lógica compleja (Phase 3) |
| Fuentes self-hosted en `/public/fonts` | Google Fonts CDN | CDN = cero pasos; self-host = sobrevive sin red (la research lo recomienda para el final — Phase 4 decide; hoy CDN es suficiente y funciona bajo `file://`) |

**Instalación:**

```bash
npm init -y
npm install --save-dev vite@8.4.5 vite-plugin-singlefile@2.3.4
```

**Versiones verificadas hoy (2026-12-21) contra el registro npm en vivo:** `vite@8.4.5` (sesión previa, misma fecha), `vite-plugin-singlefile@2.3.4` con `"peerDependencies": {"vite": "^5.4.21 || ^6.0.0 || ^7.0.0 || ^8.0.0", "rollup": "^4.59.0 (optional)"}`.

## Architecture Patterns

### Estructura recomendada del proyecto

```
index.html                  # DOCUMENTO ÚNICO (R1): estilos críticos inline + welcome-gate
                            # + #view-container + .player-layer (hermano, nunca hijo) + script iframe-api async
vite.config.js              # base: './' + viteSingleFile()
package.json                # scripts: dev / build / validate
scripts/
└── validate.mjs            # chequeos estáticos + unit del normalizador (node:assert)
src/
├── main.js                 # boot: storage → playlist activa → player → gate → views
├── config.js               # DEFAULT_PLAYLIST_URL con comentario ⚠ PEGÁ ACÁ + constantes
├── styles/
│   ├── tokens.css          # EST-01: variables CSS paleta rojo/negro/gris
│   ├── textures.css        # EST-02: papel/cartón/ruido 100% CSS
│   ├── shell.css           # gate, nav placeholder, layout base
│   └── player.css          # player layer expandido/colapsado
├── storage.js              # FACADE única a localStorage (punk:v1:*)
├── player/
│   ├── playerLayer.js      # createController UNA vez + guard + ready/queue + fallback offline
│   ├── gate.js             # Welcome Gate: primer gesto → play()
│   └── collapse.js         # colapso/reapertura solo-CSS + persistencia
├── playlists/
│   ├── normalize.js        # PURA: URL/URI/ID → id canónico 22 chars (testeable en Node)
│   └── service.js          # activa/default/saved + fallback + loadEntity
└── views/
    └── placeholder.js      # 3-4 vistas lorem + prev/next + contador (para el test de humo)
```

### Las 3 reglas de oro (R1–R3) — la columna vertebral de esta fase

| Regla | Implementación concreta en esta fase |
|-------|--------------------------------------|
| **R1:** Un solo HTML, navegación por estado JS | `index.html` único; las vistas placeholder se alternan con `hidden`/clases desde `views/placeholder.js`. Jamás `location.href` entre vistas. Bajo `file://` además NO funciona History API — otra razón para estado puro |
| **R2:** El reproductor es capa raíz persistente | `.player-layer` es HERMANO de `#view-container` en el HTML estático. Cambiar de vista jamás toca ese subárbol. Colapsar = agregar/quitar clase `.is-collapsed` del contenedor (transform/opacity), nunca remover ni reparentar nodos |
| **R3:** Cambiar playlist = `controller.loadEntity(uri)` | `PlaylistService.setActive(id)` → `controller.loadEntity('spotify:playlist:' + id)`. Cero recreación de iframe, cero `destroy()` (ese método no aparece en el código de la app) |

### Patrón 1: PlayerLayer con createController único (el contrato central)

**Qué:** El patrón oficial de la iFrame API (verificado hoy contra el tutorial y la referencia) con los guards de la research. El elemento host `#embed-iframe` es REEMPLAZADO por el iframe real con el mismo id — por eso el CSS de colapso apunta al WRAPPER (`.player-embed-slot`), que nunca se toca.

**Cuándo:** Una sola vez al boot de la app, en el módulo de la capa raíz.

```js
// src/player/playerLayer.js — basado en el tutorial oficial de Spotify (2026-12-21)
let controller = null;        // único por sesión
let pendingPlay = false;      // el gate se clickeó antes de 'ready'
let readyFired = false;

export function getPlayerController() { return controller; }

export function initPlayerLayer(playlistUri) {
  // GUARD: createController debe ejecutarse EXACTAMENTE 1 vez por sesión
  if (readyFired) return;

  window.onSpotifyIframeApiReady = (IFrameAPI) => {
    const element = document.getElementById('embed-iframe');
    const options = { uri: playlistUri, width: '352', height: '352' }; // MUS-01: embed con lista de tracks
    const callback = (EmbedController) => {
      controller = EmbedController;
      EmbedController.addListener('ready', () => {
        readyFired = true;
        document.body.classList.add('player-ready'); // habilita UI que depende del embed
        if (pendingPlay) { EmbedController.play(); pendingPlay = false; }
      });
    };
    IFrameAPI.createController(element, options, callback); // 3 parámetros OBLIGATORIOS
  };

  // Fallback offline básico: si en 8s no hubo 'ready', mostrar mensaje punk
  setTimeout(() => {
    if (!readyFired) document.body.classList.add('player-offline'); // "conectate pa la música 🎸"
  }, 8000);
}

// Llamado desde el click del Welcome Gate (gesto de usuario → desbloquea autoplay)
export function requestPlay() {
  if (controller && readyFired) controller.play();
  else pendingPlay = true; // el handler de 'ready' lo ejecuta apenas cargue
}
```

El `<script async src="https://open.spotify.com/embed/iframe-api/v1"></script>` va ESTÁTICO en el `index.html` (patrón oficial), y `window.onSpotifyIframeApiReady` se define en `main.js`/`playerLayer.js` antes de que el script async termine de cargar (el módulo inline del build singlefile ejecuta primero). NO reenvolver ni crear el iframe a mano — el SDK lo crea con los atributos correctos (incluido `encrypted-media`; por eso el grep de verificación apunta al script de la API, no al atributo).

### Patrón 2: Normalizador de playlists (función PURA, MUS-03)

**Qué:** Toda entrada (URL completa con `?si=`, URL con locale `/intl-es/`, URI `spotify:playlist:`, ID desnudo) → ID canónico de 22 chars. Guardar SOLO el ID; derivar URI `spotify:playlist:{id}` para la API. Sin DOM → testeable en Node.

```js
// src/playlists/normalize.js — puro, sin dependencias del DOM
const ID_RE = /^[A-Za-z0-9]{22}$/;

export function normalizePlaylistId(input) {
  if (typeof input !== 'string') return null;
  const s = input.trim();
  if (ID_RE.test(s)) return s;                                              // ID desnudo
  const uri = s.match(/^spotify:playlist:([A-Za-z0-9]{22})$/i);             // URI
  if (uri) return uri[1];
  // URL — incluye variante con locale: open.spotify.com/intl-es/playlist/...
  const url = s.match(/open\.spotify\.com(?:\/intl-[a-zA-Z-]+)?\/(?:playlist|user\/[^/]+\/playlist)\/([A-Za-z0-9]{22})/);
  if (url) return url[1];
  return null; // incluye spotify.link (acortadores) → rechazados con mensaje claro
}

export const playlistUri = (id) => `spotify:playlist:${id}`;
```

**Casos de test obligatorios** (van en `scripts/validate.mjs`): URL con `?si=`, URL con `/intl-es/`, URI completa, ID desnudo, ID de 21 chars (null), string vacía (null), `null` (null), URL de `spotify.link` (null).

### Patrón 3: Storage facade única (MUS-04, MUS-06, prepara Phase 3)

**Qué:** Toda lectura/escritura de localStorage pasa por un módulo. Claves namespaced + versionadas. **Resuelve la pregunta abierta de SUMMARY.md** (convención de claves): se adopta el esquema MULTI-CLAVE de ARCHITECTURE.md (`punk:v1:*`) — cada dominio (playlists, player) es una clave independiente con validación de shape y fallback propio, en vez de un blob único. Razón: Phase 3 agrega notas y trazos; claves separadas evitan read-modify-write de un blob grande y hacen el fallback per-dominio.

```js
// src/storage.js
const PREFIX = 'punk:v1';

export function storageAvailable() { // patrón MDN
  try { const k = '__punk_test__'; localStorage.setItem(k, k); localStorage.removeItem(k); return true; }
  catch { return false; }
}

export function load(key, fallback) {
  try {
    const raw = localStorage.getItem(`${PREFIX}:${key}`);
    if (raw === null) return fallback;
    return JSON.parse(raw) ?? fallback;          // JSON corrupto → catch → fallback (Pitfall 4)
  } catch { return fallback; }
}

export function save(key, value) {
  try { localStorage.setItem(`${PREFIX}:${key}`, JSON.stringify(value)); return true; }
  catch { return false; }                         // QuotaExceeded → degradar, no romper
}

// Claves concretas de esta fase:
// punk:v1:playlists → { activeId: 'id22'|null, defaultId: 'id22', saved: [{id, addedAt}] }
// punk:v1:player    → { collapsed: boolean }  (coerce: 'true'/1 → true, Pitfall 16)
```

Validación de shape al leer (no confiar en lo que sale del storage): `isValidId22(x)`, coerce de tipos, clamp. Si `activeId` guardado no pasa el normalizador al boot → **fallback automático a default + limpiar la clave inválida** (criterio de éxito #5).

### Patrón 4: Welcome Gate (MUS-07) — limitación de navegador convertida en feature

Overlay fullscreen "TOCÁ PARA ABRIR TU REGALO" pintado con estilos críticos inline (sin esperar fuentes). Aparece en CADA carga (el gesto no persiste entre recargas — política de autoplay). Su click: `requestPlay()` + animación de salida + remove. El iframe se crea al boot (pausado) para que al abrir el gate ya haya portada visible detrás.

### Patrón 5: Colapso vertical solo-CSS (MUS-06)

```css
/* src/styles/player.css — el nodo SIEMPRE en DOM; solo cambian transform/opacity */
.player-layer { position: fixed; left: 0; top: 0; bottom: 0; z-index: 50; display: flex; }
.player-panel {
  transition: transform .25s ease, opacity .25s ease;   /* solo propiedades compositadas */
  transform: translateX(0); opacity: 1;
}
.player-layer.is-collapsed .player-panel {
  transform: translateX(-110%); opacity: 0; pointer-events: none;  /* fuera de pantalla, vivo */
}
.player-toggle { /* barra vertical compacta y transparente: ~36px ancho, bg rgba, etiqueta rotada */ }
```

El botón toggle SIEMPRE visible (a la izquierda); en estado colapsado ES la barra vertical que reabre. El estado persiste en `punk:v1:player` y se aplica al boot ANTES del primer gesto (lectura síncrona en `main.js`). Con el Welcome Gate cubriendo la pantalla al recargar, no hay FOUC posible del panel.

### Anti-Patterns to Avoid

- **Player dentro de una vista o del contenedor de vistas** → cualquier re-render/limpieza del contenedor mata el audio. El `.player-layer` va hermano, en el HTML estático.
- **Reparentar el iframe** (appendChild a otro padre, reordenar, animar cambiando su padre) → el estándar HTML RECARGA el iframe aunque el código "no lo toque". Colapso solo con CSS del wrapper.
- **`destroy()` en el código de la app** → no hay ninguna ruta legítima en esta fase. Su aparición = bug (el grep de validación lo caza).
- **Recrear el iframe o setear `src` manualmente para cambiar playlist** → `loadEntity` es el método oficial; recrear = reinicio de reproducción + riesgo de doble controller.
- **Más de un `createController`** (Pitfall 14) → un solo call site, con guard.
- **`import()` dinámico** → los chunks no-inlineados fallan bajo `file://` (README singlefile, issue #121). Solo imports estáticos.
- **Acceso disperso a localStorage** → facade única o nada (claves duplicadas, JSON corrupto, boot muerto).
- **`confirm()`/`alert()` nativos** → prohibidos por decisión de alcance (overlay punk propio; en esta fase no se necesitan).
- **Animar propiedades que no sean transform/opacity** (presupuesto de performance; texturas estáticas, jamás animar background-position).

## Don't Hand-Roll

| Problema | No construir | Usar en su lugar | Por qué |
|----------|--------------|------------------|---------|
| Reproductor de Spotify | Player custom con Web Audio / /play/ hacks | iFrame API oficial (`createController` + `loadEntity`) | Sin auth, sin Premium, muestra portada/título/controles nativos (MUS-01 es gratis); cualquier hand-rolled rompe ToS o requiere Premium |
| Cambiar playlist sin cortar | Destruir/recrear embed | `controller.loadEntity(uriOrUrl)` | Método oficial documentado para exactamente esto |
| Empaquetado para doble click | Sistema propio de inlineado de assets | `vite-plugin-singlefile@2.3.4` | El plugin documenta y testea el caso `file://` (test-vite-versions.sh); hand-rolled = arqueología de edge cases de CORS |
| Texturas de fondo | Assets PNG/JPG pesados o librerías | CSS layers + `feTurbulence` data-URI + blend modes | Bytes cero de red, nítido en retina, EST-02 lo exige "sin assets pesados" |
| Detección/validación de storage | try/catch disperso en cada componente | Facade única + `storageAvailable()` (patrón MDN) | Un solo lugar con manejo de QuotaExceeded/corrupción |
| Parsing de URLs de Spotify | Regex ad-hoc en cada uso | `normalizePlaylistId` única | Formatos múltiples (URL/URI/ID/intl/`si=`) mezclados = embeds vacíos y duplicados en storage (Pitfall 5) |

**Key insight:** En este proyecto casi todo "difícil" ya lo resuelve la plataforma o un plugin diminuto. El único código genuinamente propio es: el normalizador (~15 líneas puras), la facade de storage (~30 líneas), el colapso CSS (~20 líneas) y el gate (~30 líneas). Todo lo demás es composición de APIs oficiales.

## Common Pitfalls

### Pitfall 1: El iframe se muere al desmontarse Y al reparentarse (EL riesgo central)
**Qué pasa:** La música se corta al cambiar de vista — el requisito central del regalo falla.
**Por qué:** (a) el player vive dentro de una vista que se limpia; (b) mover un iframe dentro del árbol DOM lo RECARGA (estándar HTML) aunque nadie lo tocó "conscienteemente".
**Cómo evitarlo:** Player en raíz como hermano estático del ViewContainer (HTML estático, no generado por JS); colapso solo-CSS del wrapper; guard de `createController` único; vistas que jamás tocan el subárbol del player.
**Señales de alerta:** DOS iframes en DevTools tras navegar; `#embed-iframe` cambia de nodo (`data-session-id` distinto); música que reinicia al colapsar.

### Pitfall 2: Autoplay bloqueado sin gesto (Safari más agresivo que Chrome)
**Qué pasa:** `play()` al cargar falla silenciosamente; el regalo abre mudo.
**Por qué:** Nota OFICIAL en la referencia de la iFrame API (re-verificada hoy): "The iFrame API's `play` method... might not be supported in all browsers... Safari blocks autoplay without user interaction".
**Cómo evitarlo:** Welcome Gate en cada carga; su click → `requestPlay()`. Si el gate se clickea antes del evento `ready`, encolar (`pendingPlay`) y ejecutar en el handler de `ready` — este edge case NO es opcional: la primera visita con red lenta lo pega seguro.
**Señales:** consola sin errores pero sin audio tras el click del gate = faltó el queue del pendingPlay.

### Pitfall 3: El build no abre por doble click (file://)
**Qué pasa:** Página en blanco al abrir `dist/index.html`.
**Por qué:** Los módulos ES locales están sujetos a CORS bajo `file://`; los chunks de `import()` dinámico no se inlinean.
**Cómo evitarlo:** `vite.config.js` con `base: './'` + `viteSingleFile()`; SOLO imports estáticos; probar el build real (no `npm run dev`) desde el primer commit. Qué funciona bajo `file://` (README del plugin, verificado hoy): localStorage ✅, assets relativos ✅, fuentes/imágenes externas ✅. Qué no: History API (no se usa), cookies (no se usan).
**Señales:** archivos sueltos en `dist/` distintos de `index.html` (asset no inlineado); errores CORS en consola al abrir.

### Pitfall 4: localStorage rompe el boot (JSON corrupto, cuota, tipos)
**Qué pasa:** Excepción no capturada al arrancar → página muerta permanente.
**Por qué:** `JSON.parse` de basura lanza; `setItem` lanza `QuotaExceededError`; tipos persistidos como strings no comparan con `===` (Pitfall 16: `'true' !== true`, índice `'3' !== 3`).
**Cómo evitarlo:** Facade con try/catch en read/write + fallback + validación de shape + coerce de tipos; claves `punk:v1:*` versionadas. Test manual: escribir basura en las claves y recargar → la app debe bootear con defaults.
**Señales:** boot condicionado a contenido del storage; ausencia de `catch` alrededor de `JSON.parse`.

### Pitfall 5: Formatos de URI de playlist mezclados
**Qué pasa:** Embed vacío, o la misma playlist guardada dos veces con distinto `?si=`.
**Por qué:** `createController` acepta `uri` o `url` (si van ambos, **`url` gana** — verificado hoy en la referencia); `loadUri` (legacy) acepta SOLO URIs; `loadEntity` acepta ambos. Mezclar formatos al guardar ensucia el storage.
**Cómo evitarlo:** Normalizador único → ID canónico de 22 chars; guardar SOLO IDs; derivar `spotify:playlist:{id}` al llamar a la API. Rechazar explícitamente `spotify.link` (acortador: requiere redirect que no se puede resolver client-side sin CORS).
**Señales:** IDs con `?si=` guardados en localStorage; comparaciones de igualdad por URL cruda.

### Pitfall 6: Flash blanco al abrir (criterio de éxito #1)
**Qué pasa:** 0.5–2s de página blanca/default antes del estilo.
**Por qué:** HTML sin estilos críticos antes del CSS.
**Cómo evitarlo:** El build singlefile YA inlinea todo el CSS en el mismo index.html (no hay request externo de CSS) — con `background: #0d0d0d` en los estilos base, el primer paint es negro. Añadir igualmente `<style>` crítico inline mínimo en el `<head>` del index.html fuente (fondo + color + fuente fallback del gate) y `color-scheme: dark`. El Welcome Gate (HTML estático) cubre cualquier latencia posterior de fuentes/iframe.
**Señales:** abrir el build con DevTools throttling y ver blanco.

### Pitfall 7: Doble `createController` / estado fantasma del gate
**Qué pasa:** Dos iframes superpuestos, o el gate no reproduce.
**Por qué:** re-ejecución del init (ej. hot reload, doble definición del handler global); o click del gate antes de `ready` sin queue.
**Cómo evitarlo:** Guard `if (iniciado) return`; un solo call site del `createController` (grep); patrón `pendingPlay` del Patrón 1.
**Señales:** el handler `window.onSpotifyIframeApiReady` definido en más de un módulo.

### Pitfall 8 (moderado): FOUT de las display fonts
**Qué pasa:** El título del gate "salta" de la fallback a la punk al cargar.
**Cómo evitarlo:** `display=swap` (default de la css2 API) + fallbacks con carácter (cursive/monospace) + el gate ya es una pantalla de transición, no contenido crítico. Las fuentes pesan poco; el swap es rápido. Fuentes self-hosted con preload se deciden en Phase 4.

### Pitfall 9 (moderado): Expectativa de playback (~30s previews sin sesión)
**Qué pasa:** Sin sesión de Spotify logueada en ESE navegador, solo suenan previews (~30s por track) — MEDIA confianza, se valida con la playlist/cuenta real (blocker conocido del proyecto, checklist Phase 4).
**Cómo evitarlo (esta fase):** Nada que codificar; documentar en el README interno que las pruebas de audio completo requieren sesión logueada, y que la playlist debe ser **pública**.

## Code Examples

### vite.config.js (completo — decisión crítica de esta fase)

```js
// Source: README vite-plugin-singlefile (fetch 2026-12-21) + STACK.md
import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

export default defineConfig({
  base: './',                          // rutas relativas: obligatorio para file://
  plugins: [viteSingleFile()],         // inlinea TODO JS/CSS en dist/index.html
  // useRecommendedBuildConfig (default true) ya ajusta build config interna.
  // NO agregar manualStaticAssets raros: public/ NO se inlinea ( caveat del README )
});
```

### index.html — jerarquía del documento único (esqueleto)

```html
<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="dark">
  <title>⚽⚡ REGALO PUNK ⚡⚽</title>
  <style>/* crítico inline: fondo negro, texto blanco, gate visible sin esperar CSS externo */</style>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Permanent+Marker&family=Sedgwick+Ave+Display&family=Rubik+Glitch&family=Rubik+Distressed&family=Special+Elite&display=swap" rel="stylesheet">
</head>
<body>
  <div id="welcome-gate"><!-- TOCÁ PARA ABRIR TU REGALO (MUS-07) --></div>

  <main id="view-container"><!-- vistas placeholder se alternan acá (jamás contiene al player) --></main>
  <nav id="view-nav"><!-- prev/next + contador "1/4" placeholder (test de humo) --></nav>

  <!-- CAPA RAÍZ PERSISTENTE — hermana del view-container, nunca hija (R2) -->
  <aside class="player-layer">
    <div class="player-panel">
      <div class="player-embed-slot"><!-- wrapper: el CSS de colapso apunta ACÁ -->
        <div id="embed-iframe"></div><!-- el SDK lo REEMPLAZA por el iframe (mismo id) -->
      </div>
    </div>
    <button class="player-toggle" aria-label="Abrir/cerrar música">♪</button>
  </aside>

  <script src="https://open.spotify.com/embed/iframe-api/v1" async></script>
  <script type="module" src="/src/main.js"></script>
</body>
</html>
```

### Texturas punk 100% CSS (EST-02)

```css
/* Ruido (feTurbulence data-URI, tileado, estático — jamás animar background-position) */
.noise::after {
  content: ''; position: absolute; inset: 0; pointer-events: none; opacity: .06;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='120' height='120' filter='url(%23n)'/%3E%3C/svg%3E");
}
/* Cartón: capas de repeating-linear-gradient con variación sutil + blend multiply */
.cardboard {
  background:
    repeating-linear-gradient(0deg, rgba(0,0,0,.08) 0 2px, transparent 2px 7px),
    repeating-linear-gradient(90deg, rgba(255,255,255,.04) 0 3px, transparent 3px 11px),
    var(--punk-charcoal);
}
/* Papel: base clara + manchas radiales suaves + ruido encima */
.paper {
  background:
    radial-gradient(ellipse at 20% 10%, rgba(255,255,255,.5), transparent 50%),
    radial-gradient(ellipse at 80% 90%, rgba(0,0,0,.12), transparent 55%),
    var(--punk-paper);
}
```

### Tokens de paleta (EST-01)

```css
:root {
  --punk-black: #0d0d0d;
  --punk-charcoal: #1a1a1a;
  --punk-gray: #6b6b6b;
  --punk-gray-light: #b5b5b5;
  --punk-paper: #d8d3c8;
  --punk-white: #f2efe9;
  --punk-red: #e01e1e;
  --punk-red-dark: #cc0000;
  /* fuentes (todas weight 400 — jerarquía por tamaño/rotación/color) */
  --font-gd: 'Permanent Marker', cursive;            /* EST-04 */
  --font-gd-alt: 'Sedgwick Ave Display', cursive;
  --font-p5: 'Rubik Glitch', sans-serif;             /* EST-05 */
  --font-p5-alt: 'Rubik Distressed', sans-serif;     /* Nosifer disponible si se quiere más agresivo */
  --font-body: 'Special Elite', 'Courier New', monospace; /* EST-06 */
}
```

### PlaylistService — máquina de estados de playlists (MUS-02/03/04)

```js
// Flujo de arranque (criterio de éxito #5):
//   storage punk:v1:playlists → validar shape → activeId pasa normalizePlaylistId?
//     SÍ  → activa = activeId
//     NO  → activa = defaultId (derivado de DEFAULT_PLAYLIST_URL) + limpiar clave inválida
// setPlaylist(id):  save() + controller.loadEntity(playlistUri(id))
// resetToDefault(): activeId = defaultId + save() + loadEntity
// saved: [{id, addedAt}] — dedupe por id (el normalizador garantiza canonicidad)
```

Constante en `src/config.js` (MUS-02 — requisito literal: "constante claramente editable en un archivo de config"):

```js
// ══════════════════════════════════════════════════════════════════
//  ⚠⚠⚠  PEGÁ ACÁ LA PLAYLIST DE SPOTIFY  ⚠⚠⚠
//  Acepta URL completa (con ?si=...), URI spotify:playlist:... o ID de 22 chars.
//  La playlist debe ser PÚBLICA para embeberse.
// ══════════════════════════════════════════════════════════════════
export const DEFAULT_PLAYLIST_URL = 'https://open.spotify.com/playlist/37i9dQZF1DXcBWIGoYBM5M'; // placeholder dev: "Today's Top Hits" (pública) — REEMPLAZAR
```

## State of the Art

| Enfoque viejo | Enfoque actual | Cuándo cambió | Impacto |
|--------------|----------------|---------------|---------|
| `controller.loadUri(uri)` (solo URIs) | `controller.loadEntity(uriOrUrl)` | actual en docs (re-verificado hoy) | Usar `loadEntity`; acepta URL pegada por el usuario directo del normalizador |
| `loadUri` con opción `theme: 'dark'` | el embed default ya es dark | docs actuales | No se necesita tema custom para la estética |
| Servir `dist/` con servidor para file:// | `vite-plugin-singlefile` 2.x soporta `vite ^8` | peerDeps actuales (verificado hoy) | Doble click directo posible; servidor queda como plan B |
| Múltiples embeds por vista | un solo controller + `loadEntity` | estable | R3 |

**Deprecated/outdated:** `loadUri` (legacy — existe pero "For new integrations, prefer loadEntity", cita oficial de hoy). Web Playback SDK (Premium obligatorio). History API routing bajo `file://` (no funciona — usar estado JS).

## Open Questions

1. **¿El ID dev `37i9dQZF1DXcBWIGoYBM5M` sigue siendo la playlist pública "Today's Top Hits"?**
   - Qué sabemos: ID ampliamente citado y estable por años (MEDIA — no re-verificable sin playback real).
   - Qué falta: probar el embed en el primer run del navegador; si falla, cambiar por cualquier URL pública que el usuario pegue.
   - Recomendación: el código debe funcionar con CUALQUIER URL pública válida (así lo exige la fase); verificar este valor en el primer test manual de audio.

2. **¿El embed de Spotify funciona idéntico bajo `file://`?**
   - Qué sabemos: es un iframe externo HTTPS cargado por una página local — los iframes externos no están sujetos al bloqueo CORS de módulos locales (ALTA razonable); el README del plugin lista "Requests to external APIs" como funcional bajo file://.
   - Qué falta: confirmarlo en el primer doble click (está en el checklist manual de esta fase, no se posterga a Phase 4 — es EL riesgo de entrega).
   - Recomendación: criterio de éxito #1 lo valida explícitamente; plan B documentado: `npx serve dist`.

3. **Política exacta de previews (~30s) vs login con la cuenta del receptor** — MEDIA, ya registrado como blocker del proyecto para Phase 4 (README del regalo). Esta fase solo necesita sesión logueada en el navegador de DEV para probar audio completo.

## Validation Architecture

> Nyquist validation habilitada (`workflow.nyquist_validation: true` en config.json). Proyecto greenfield: NO existe infraestructura de tests — se crea en Wave 0 con enfoque Nyquist para sitio estático vanilla: **chequeos estáticos automatizables** (script Node + build) para los invariantes estructurales, y **checklist manual de navegador** para lo que es inherentemente audio/visual. No se agregan frameworks de test (ethos sin-dependencias); el único módulo con lógica pura (normalizador) se testa con `node:assert` importándolo directo.

### Test Framework

| Property | Value |
|----------|-------|
| Framework | Script propio `scripts/validate.mjs` (Node ≥ 20, `node:assert`) + `vite build` — cero dependencias nuevas |
| Config file | ninguno (script plano; `vite.config.js` ya existe por el build) |
| Quick run command | `node scripts/validate.mjs` (chequeos estáticos + unit normalizador, < 5s) |
| Full suite command | `npm run validate` (= `node scripts/validate.mjs && npm run build`, < 30s) |

### Phase Requirements → Test Map

| Req | Comportamiento | Test Type | Comando automatizado / método | ¿Existe? |
|-----|----------------|-----------|-------------------------------|----------|
| MUS-01 | Embed muestra portada + track/artista + controles | manual-browser | Checklist: portada y controles visibles tras primer play (comportamiento nativo del embed — nada que automatizar) | ❌ manual |
| MUS-02 | `DEFAULT_PLAYLIST_URL` editable con comentario prominente en config | static-grep | validate.mjs: `src/config.js` contiene `DEFAULT_PLAYLIST_URL` + `PEGÁ ACÁ` | ❌ Wave 0 |
| MUS-03 | URL pegada → valida/normaliza ID antes de cargar | unit (pura) | validate.mjs: 8+ casos de `normalizePlaylistId` (URL+si, intl, URI, ID, 21chars→null, vacío→null, null→null, spotify.link→null) | ❌ Wave 0 |
| MUS-04 | Elegida guardada junto a default + fallback automático + botón volver | unit + manual | validate.mjs: claves `punk:v1:playlists` usan prefijo + shape validator existe; manual: pegar URL → recargar → persiste; escribir basura → recargar → cae a default | ❌ Wave 0 + manual |
| MUS-05 | Música no se corta al navegar (R1-R3) | static-grep + manual | validate.mjs: EXACTAMENTE 1 ocurrencia de `createController(` en src/, 0 de `.destroy(`, 0 de `import(`, `#embed-iframe` presente en index.html FUERA de `#view-container` (parse HTML). **Test de humo manual:** play → 5+ cambios de vista → sigue sonando; DevTools: mismo nodo iframe | ❌ Wave 0 + manual |
| MUS-06 | Colapso vertical + reabrir + persiste recarga | static-grep + manual | validate.mjs: `.player-layer` con `.is-collapsed` via transform/opacity (grep), clave `punk:v1:player` existe; manual: colapsar → recargar → sigue colapsado | ❌ Wave 0 + manual |
| MUS-07 | Indicación "toca para escuchar" al cargar | static-grep + manual | validate.mjs: `#welcome-gate` en index.html; manual: recargar → gate aparece, click → suena (incluye edge: click antes de `ready`) | ❌ Wave 0 + manual |
| EST-01 | Paleta rojo/negro/gris via variables CSS | static-grep | validate.mjs: `styles/tokens.css` define `--punk-red`, `--punk-black`, `--punk-gray*` en `:root` | ❌ Wave 0 |
| EST-02 | Texturas papel/cartón/ruido livianas sin assets | static-grep + manual | validate.mjs: `textures.css` contiene `feTurbulence` data-URI; `grep` de assets de imagen pesados en src (debe ser 0). Manual: texturas visibles y nítidas | ❌ Wave 0 + manual |
| EST-04/05/06 | Tipografías GD/P5/typewriter cargadas | static-grep + manual | validate.mjs: index.html contiene las familias en el link de fonts.googleapis.com (`Permanent+Marker`, `Rubik+Glitch`, `Special+Elite`...). Manual: títulos renderizan con la display font (DevTools → computed font) | ❌ Wave 0 + manual |
| (Criterio #1) | Doble click `file://` sin flash blanco | build + manual | `npm run build` exit 0 + validate.mjs: `dist/index.html` existe, contiene `<script>` inlineado (length > 1000 chars), 0 archivos .js/.css sueltos en dist/. Manual: abrir dist/index.html con doble click → shell punk visible, sin blanco | ❌ Wave 0 + manual |
| (Riesgo) | Embed funciona bajo `file://` | manual | Primer doble click del build con red: portada visible | ❌ manual |

### Sampling Rate

- **Per task commit:** `node scripts/validate.mjs` (< 5s — grep invariants + unit normalizador)
- **Per wave merge:** `npm run validate` (incluye `vite build` + chequeos del dist, < 30s)
- **Phase gate:** suite completa verde + **checklist manual de navegador completa** (audio, colapso, persistencia, doble click) — los 5 criterios de éxito se verifican manualmente uno a uno antes de `/gsd-verify-work`

### Wave 0 Gaps

- [ ] `package.json` con scripts `dev` / `build` / `validate` + devDeps vite@8.4.5, vite-plugin-singlefile@2.3.4
- [ ] `vite.config.js` (`base: './'` + `viteSingleFile()`)
- [ ] `scripts/validate.mjs` — todos los chequeos estáticos y unit del normalizador listados arriba
- [ ] `index.html` (documento único con gate + player layer + view container ya en su lugar estructural)
- [ ] `src/config.js` con `DEFAULT_PLAYLIST_URL` + comentario ⚠
- [ ] Framework install: `npm install --save-dev vite@8.4.5 vite-plugin-singlefile@2.3.4` (no hay nada instalado — greenfield)

## Sources

### Primary (ALTA — verificadas en vivo HOY, 2026-12-21)

- Spotify Developers — [iFrame API Reference](https://developer.spotify.com/documentation/embeds/references/iframe-api) (fetch hoy): `createController(element, options, callback)` 3 params obligatorios; options `{uri|url, width, height}`, **url gana si van ambos**; `loadEntity(uriOrUrl)` / `loadUri` legacy; `play/pause/resume/togglePlay/restart/seek/destroy`; eventos `ready`/`playback_started` (`e.data.playingURI`)/`playback_update` (`position`/`duration` en ms); nota oficial de autoplay bloqueado
- Spotify Developers — [Using the iFrame API (tutorial)](https://developer.spotify.com/documentation/embeds/tutorials/using-the-iframe-api) (fetch hoy): patrón completo oficial (script async estático + `window.onSpotifyIframeApiReady` + elemento host reemplazado por iframe + switching por `loadEntity`); mínimo 280px de ancho con width porcentual
- Registro npm en vivo: `vite-plugin-singlefile@2.3.4` con `"peerDependencies": {"vite": "^5.4.21 || ^6.0.0 || ^7.0.0 || ^8.0.0"}` → **compatible con Vite 8.4.5** ✅
- [README vite-plugin-singlefile](https://github.com/richardtallent/vite-plugin-singlefile) (fetch hoy): bajo file:// funcionan localStorage ✅, assets relativos ✅, fuentes/imágenes externas ✅; NO funcionan History API ni chunks de `import()` dinámico (issue #121); caveats: `public/` no se inlinea (funciona con rutas relativas), CSP requiere 'unsafe-inline' si existiera meta CSP
- Google Fonts CSS API v2 (fetch hoy): las 6 familias de REQUIREMENTS.md responden @font-face válidos — `Permanent Marker`, `Sedgwick Ave Display`, `Rubik Glitch`, `Rubik Distressed`, `Nosifer`, `Special Elite`; **todas solo weight 400**, `font-display: swap`

### Secondary (MEDIA — de research del proyecto, misma fecha, con fuente oficial detrás)

- STACK.md / ARCHITECTURE.md / PITFALLS.md / SUMMARY.md (2026-12-21): reglas R1–R3, contrato del reproductor, claves `punk:v1:*`, mapa pitfall→fase; iFrame API verificada contra docs oficiales el mismo día
- Comportamiento HTML estándar: iframe se recarga al reparentarse (spec/MDN, estable)
- `37i9dQZF1DXcBWIGoYBM5M` = "Today's Top Hits" pública (conocimiento de ecosistema — verificar en primer run)

### Tertiary (BAJA — marcado para validación)

- Política de previews ~30s sin login / playlists privadas: validar con la cuenta real en el dispositivo (asignado a Phase 4; ya registrado como blocker del proyecto)

## Metadata

**Confidence breakdown:**
- Standard stack: ALTA — todas las versiones y compat (vite 8 ↔ singlefile 2.3.4) verificadas contra el registro npm hoy; iFrame API re-verificada contra docs oficiales hoy
- Architecture: ALTA — patrón R1–R3 es agnóstico al stack y vanilla lo hace trivial; contrato del controller con firma exacta de la referencia oficial
- Pitfalls: ALTA — los críticos (#1 reparenting, #2 autoplay, #3 file://, #4 storage, #5 URIs) tienen prevención estructural verificada; expectativa de previews queda MEDIA (fuera de alcance de código de esta fase)

**Research date:** 2026-12-21
**Valid until:** ~2026-01-20 (30 días; APIs Spotify/Google Fonts estables, versions npm re-chequeables en 1 comando)

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| MUS-01 | Embed de Spotify con portada, nombre de cancion/artista y controles (352px con lista de tracks) | Patrón 1: `createController` con options `{uri, width: '352', height: '352'}`; el embed nativo muestra portada/título/controles sin trabajo extra (docs oficiales hoy); mínimo 280px respetado |
| MUS-02 | Playlist default como constante claramente editable (`DEFAULT_PLAYLIST_URL`) en archivo de config | `src/config.js` con constante + comentario prominente "⚠ PEGÁ ACÁ LA PLAYLIST"; valor dev placeholder público; el código funciona con cualquier URL pública válida gracias al normalizador |
| MUS-03 | Pegar URL de otra playlist → extrae/valida ID antes de cargar | Patrón 2: `normalizePlaylistId` pura (URL con `?si=`, `/intl-`, URI, ID desnudo → ID 22 chars; rechaza `spotify.link`); `loadEntity` acepta URI derivada; 8+ casos de test en validate.mjs |
| MUS-04 | Playlist elegida GUARDADA en localStorage junto a la default + fallback automático + botón volver a default | Patrón 3: facade única con clave `punk:v1:playlists` `{activeId, defaultId, saved[]}`; validación de shape al boot con fallback a default; `resetToDefault()` → `loadEntity` |
| MUS-05 | La música SIGUE sonando al cambiar de slider (un solo createController, iframe nunca remount) | Reglas R1–R3 + Patrón 1: player hermano estático del view-container en index.html, guard de createController único, cero destroy(), colapso solo-CSS; invariantes verificables por grep en validate.mjs + test de humo manual |
| MUS-06 | Colapso a barra vertical compacta/transparente a la izquierda + reabrir + persistencia | Patrón 5: `.is-collapsed` con transform/opacity/pointer-events (nodo siempre en DOM); clave `punk:v1:player` con coerce de tipos; aplicación síncrona al boot (gate cubre cualquier FOUC) |
| MUS-07 | Indicación clara "toca para escuchar" al cargar | Patrón 4: Welcome Gate en cada carga con estilos críticos inline; click → `requestPlay()` con queue `pendingPlay` para el edge de click-antes-de-`ready` (política autoplay oficial) |
| EST-01 | Paleta rojo/negro/gris via variables CSS | Tokens `:root` (--punk-red/-black/-gray, rango #CC0000–#E01E1E) en `styles/tokens.css`, aplicados en todo el shell |
| EST-02 | Texturas papel/cartón/ruido livianas (CSS layers + blend modes, sin assets) | Code example: feTurbulence data-URI + repeating-linear-gradient + radial-gradients; estáticas (nunca animar background-position — presupuesto performance) |
| EST-04 | Tipografía display estilo Green Day | `Permanent Marker` (primaria) + `Sedgwick Ave Display` (alt) — verificadas en Google Fonts hoy, weight 400 único |
| EST-05 | Tipografía display estilo Persona 5 | `Rubik Glitch` (primaria) + `Rubik Distressed` / `Nosifer` (alts) — verificadas hoy; jerarquía por tamaño/rotación/color |
| EST-06 | Tipografía de cuerpo typewriter | `Special Elite` con fallback `'Courier New', monospace` — verificada hoy |
</phase_requirements>
