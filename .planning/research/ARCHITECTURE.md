# Patrones de Arquitectura — Sitio Punk 2000s (Regalo de Navidad)

**Dominio:** Sitio estático interactivo de una sola página (SPA) con capa de audio persistente, sliders de contenido, tablero de notas/grafiti, persistencia 100% local (localStorage), sin backend.
**Researched:** 2026-12-21
**Confianza general:** ALTA en integración Spotify (docs oficiales verificadas); MEDIA en patrones canvas/localStorage (conocimiento estable, sin verificación de terceros — WebSearch no disponible en esta sesión, ver Fuentes).

---

## 1. Decisiones estructurales clave (resumen ejecutivo)

Este proyecto tiene UNA decisión arquitectónica dominante y tres reglas derivadas:

**Decisión dominante: todo el sitio vive en una sola página HTML (SPA) con el reproductor de Spotify montado FUERA del ciclo de vida de las vistas.**

La exigencia "la música sigue sonando al cambiar de slider" no se resuelve con trucos de código sino con **estructura**: si el `<iframe>` de Spotify se elimina del DOM (por ejemplo, al desmontar el componente de una vista), la reproducción se corta. Verificado en docs oficiales: el controlador del iFrame API se crea UNA vez sobre un elemento DOM y el método `loadEntity()` permite cambiar la playlist **sin recrear el iframe**. Por tanto:

| # | Regla de oro | Razón verificable |
|---|--------------|-------------------|
| R1 | **Un solo HTML, navegación por estado JS.** Nada de páginas separadas ni `location.href` entre vistas. | Toda navegación de página destruye el iframe y corta el audio. |
| R2 | **El reproductor es una capa raíz persistente**, hermano de la vista activa, nunca hijo de una vista. Se oculta/colapsa SOLO con CSS (transform/width/opacity), nunca con renderizado condicional ni `destroy()`. | `createController` reemplaza el elemento por un iframe; desmontarlo = perder el controlador y la reproducción. |
| R3 | **Cambiar de playlist = `controller.loadEntity(uri)`, jamás recrear el iframe ni cambiar su `key`.** | `loadEntity` es el método oficial para "cambiar el contenido renderizado en un Embed" manteniendo el mismo controlador. |

Estas tres reglas son la columna vertebral del roadmap: si el shell de navegación (Fase 1) no está listo antes de integrar Spotify (Fase 2), no hay forma de validar R1/R2 temprano.

---

## 2. Arquitectura recomendada

```
┌─────────────────────────────────────────────────────────────────┐
│  DOCUMENTO ÚNICO (index.html) — sin recargas de página          │
│                                                                 │
│  ┌───────────────────────────────────────────┐  ┌────────────┐  │
│  │  CAPA RAÍZ PERSISTENTE (nunca se desmonta)│  │  CAPA DE   │  │
│  │                                           │  │  AUDIO     │  │
│  │  ┌─────────────────────────────────────┐  │  │  PERSIST.  │  │
│  │  │  VIEW CONTAINER                     │  │  └────────────┘  │
│  │  │  ┌─────────┐ ┌─────────┐ ┌───────┐  │  │  ┌────────────┐  │
│  │  │  │ Vista A │ │ Vista B │ │ Vista │  │  │  │ PLAYER     │  │
│  │  │  │ (texto) │ │(imágenes│ │ N ... │  │  │  │ LAYER      │  │
│  │  │  └─────────┘ └─────────┘ └───────┘  │  │  │ (iframe    │  │
│  │  │   ↑ SOLO una montada a la vez        │  │  │  Spotify + │  │
│  │  └─────────────────────────────────────┘  │  │  controlador│ │
│  │                                           │  │  + colapso │  │
│  │  ┌─────────────────────────────────────┐  │  │  CSS)      │  │
│  │  │  NAVIGATION (botones sliders)       │──┼──┤            │  │
│  │  └─────────────────────────────────────┘  │  └─────┬──────┘  │
│  └───────────────────────────────────────────┘        │         │
│         │                       ▲                     │         │
│         ▼                       │                     ▼         │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  STORE DE APP (estado raíz: vista activa, playlist activa)│ │
│  │  ┌──────────────────────┐   ┌───────────────────────────┐ │  │
│  │  │ PLAYLIST SERVICE     │   │ STORAGE FACADE            │ │  │
│  │  │ DEFAULT_PLAYLIST     │◄──┤ (localStorage namespaced, │ │  │
│  │  │ (constante editable) │   │  JSON, schema versionado) │ │  │
│  │  └──────────────────────┘   └───────────────────────────┘ │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                 │
│  Vista "Tablero" (independiente, solo depende del shell):       │
│    NotesBoard (texto ↔ localStorage)  ·  GraffitiCanvas         │
│    (pointer events → spray) · Export imagen → toDataURL → <a>   │
└─────────────────────────────────────────────────────────────────┘
```

**Stack:** recomendación = **Vite + React** (ver justificación §4.0). La arquitectura funciona también en vanilla JS (todas las reglas R1–R3 aplican igual); lo que cambia es quién gestiona el estado de vista activa y la persistencia.

---

## 3. Fronteras de componentes

| Componente | Responsabilidad | Comunica con | Ciclo de vida |
|------------|-----------------|--------------|---------------|
| **App Shell** | Documento único, tokens de diseño (rojo/negro/gris), texturas de fondo, fuentes auto-hospedadas | Todos | Persistente |
| **Navigation** | Botones de sliders (navegación), estado `vistaActiva`, transiciones entre vistas | Store de app → ViewContainer | Persistente (su contenido es estable; lo que cambia es la vista) |
| **ViewContainer** | Renderiza SOLO la vista activa; garantiza que las demás no existan en el DOM | Navigation (entra), vistas (salen) | Contenedor persistente; hijas efímeras |
| **TextSlider ×3** | Contenido lorem ipsum, cada uno con su fuente (estilo Green Day / Persona 5) | ViewContainer | Efímero |
| **ImageSlider** | Carrusel de fotos (scroll-snap CSS o índice + botones) | ViewContainer | Efímero |
| **SpotifyView** (picker) | UI para elegir/guardar playlists, lista de guardadas, botón "usar esta" | PlaylistService → PlayerLayer (vía store) | Efímero (pero su efecto toca la capa persistente) |
| **PlayerLayer** ⭐ | iframe de Spotify + controlador (crear 1 vez), colapso vertical compacto con botón de reapertura, gate de autoplay, fallback sin conexión | Store de app, PlaylistService, `loadEntity()` al cambiar playlist | **Persistente — nunca se desmonta** |
| **PlaylistService** | `DEFAULT_PLAYLIST` constante claramente editable, CRUD de playlists guardadas, playlist activa | Storage Facade, PlayerLayer, SpotifyView | Módulo singleton |
| **Storage Facade** | Única puerta a localStorage: claves namespaced, JSON, try/catch de cuota, versión de schema | PlaylistService, NotesBoard | Módulo singleton |
| **NotesBoard** | Notas de texto libre, lista, persistencia, export a imagen | Storage Facade; export vía canvas propio | Efímero (estado sincronizado a storage) |
| **GraffitiCanvas** | Dibujo con efecto spray, selector de colores, export PNG, lienzo con devicePixelRatio | Solo su propio canvas (no persiste por defecto — ver §6) | Efímero |
| **Welcome Gate** | Overlay inicial ("activar música / entrar"): convierte el primer gesto del usuario en habilitador de autoplay | PlayerLayer | Efímero (se desmonta tras el primer gesto; puede montarse ANTES del iframe o el iframe arranca pausado) |

### 4.0 Nota sobre stack (informativo para STACK.md)

**Recomendación: Vite + React.** Justificación arquitectónica:
- Las fronteras de §3 mapean 1:1 a componentes React; el estado (`vistaActiva`, playlist activa, notas) es declarativo y pequeño → Context + `useReducer` (o props desde la raíz; el proyecto es chico, no hace falta Redux/Zustand).
- Vite produce un build 100% estático (`dist/`) → deployable en cualquier hosting estático, cumple "sin backend".
- El riesgo React (desmontar el iframe por re-render) se neutraliza estructuralmente: `PlayerLayer` se monta en la raíz con `useEffect` de dependencias vacías y guard (`mountedRef`), fuera de cualquier renderizado condicional.
- **Variante vanilla JS viable** (un solo HTML + módulos ES): R1–R3 se cumplen igual y el iframe sobrevive trivialmente; el costo es gestionar a mano el estado de vistas/notas/persistencia. Para el deadline de regalo, React/Vite reduce errores; el roadmap NO debe depender de esta elección salvo para la Fase 1.

---

## 4. Flujo de datos

### Flujo A — Navegación (el flujo que protege la música)

```
Usuario clickea botón slider
  → Navigation.setVistaActiva(n)          [estado raíz]
  → ViewContainer renderiza vista n, desmonta la anterior
  → PlayerLayer NO participa en este re-render (está fuera del árbol)
  → el iframe nunca se toca → la música NO se corta ✔
```

Punto crítico: `PlayerLayer` debe ser **hermano** de `ViewContainer` en el árbol de UI (o un `position:fixed` aparte), nunca hijo de una vista ni renderizado dentro del switch de vistas.

### Flujo B — Playlists (selección, guardado, arranque)

```
ARRANQUE:
  App monta → PlaylistService.load()
    → lee localStorage["punk:playlists:active"] y ["punk:playlists:saved"]
    → activa = guardada ?? DEFAULT_PLAYLIST (constante en src/config/playlist.ts)
  → PlayerLayer.createController({ uri: activa })   [UNA sola vez, iframe pausado]
  → Welcome Gate: primer gesto del usuario → controller.togglePlay() ✔ (política autoplay)

CAMBIO DE PLAYLIST (en SpotifyView, vista efímera):
  Usuario elige playlist X → SpotifyView.setActiva(X)
    → PlaylistService.setActive(X): escribe localStorage + actualiza store
    → PlayerLayer recibe señal → controller.loadEntity(X.uri)
      (mismo iframe, mismo controlador — la música que sonaba puede
       pausarse al cambiar URI, pero el reproductor NO se destruye)
    → si X es nueva: PlaylistService.save(X) → persiste en "punk:playlists:saved"
```

### Flujo C — Notas y grafiti

```
NOTAS:
  NotesBoard (estado local) ──debounce──► StorageFacade.write("punk:notes", json)
  Al montar: StorageFacade.read("punk:notes") → hidrata el estado
  EXPORT imagen: NotesBoard → renderiza texto en <canvas> (bg zine + fuente)
    → canvas.toDataURL("image/png") → <a download="nota.png"> click()

GRAFITI:
  PointerEvents (pointerdown/move/up) → trazos → ctx.drawImage de "spray"
    (puntos aleatorios radiales, globalAlpha bajo) → bitmap del canvas
  Selector de color → variable de trazo actual
  EXPORT: canvas.toDataURL("image/png") → <a download="grafiti.png">
  PERSISTENCIA: NO por defecto (ver §6 — cuota de localStorage)
```

---

## 5. El contrato del reproductor persistente (patrón central)

Este es el patrón a implementar tal cual en la Fase de Spotify (React; el equivalente vanilla es idéntico salvo por el hook):

```tsx
// PlayerLayer vive en la RAÍZ de App, NUNCA dentro de ViewContainer.
function PlayerLayer({ playlistUri, onControllerReady }) {
  const hostRef = useRef(null);
  const controllerRef = useRef(null);   // se crea UNA vez
  const mountedRef = useRef(false);

  useEffect(() => {
    if (mountedRef.current) return;     // guard contra double-invoke (StrictMode)
    mountedRef.current = true;
    window.onSpotifyIframeApiReady = (IFrameAPI) => {
      IFrameAPI.createController(hostRef.current,
        { uri: playlistUri, width: '100%', height: '352' },
        (controller) => { controllerRef.current = controller; onControllerReady(controller); });
    };
    const s = document.createElement('script');
    s.src = 'https://open.spotify.com/embed/iframe-api/v1';
    s.async = true;
    document.body.appendChild(s);
  }, []);                                // ← dependencias VACÍAS, deliberadas

  // El cambio de playlist NO re-renderiza el iframe:
  // el padre llama a controllerRef.current.loadEntity(nuevaUri) vía el store.
}
```

**Contrato formal (testeable):**
1. El `<div id="embed-iframe">` existe en el DOM desde el primer render hasta el último.
2. `createController` se llama exactamente 1 vez por sesión.
3. Ninguna ruta de código llama `controller.destroy()` ni remueve el host del DOM.
4. Cambio de vista: el iframe conserva el mismo nodo DOM (verificable con un atributo `data-session-id` en el host).
5. Colapso/reapertura: solo cambian clases CSS del contenedor (`transform: translateX(...)`, `width`), nunca el DOM interno.

**Restricción verificada (docs oficiales):** el ancho mínimo de renderizado del embed es **280 px** cuando se usa porcentaje — el diseño del reproductor colapsable vertical debe respetarla en su estado expandido (el estado colapsado puede ocultar el iframe parcialmente con CSS; el audio continúa porque el nodo sigue vivo).

**Autoplay (verificado):** el método `play()` programático "podría no funcionar en todos los navegadores" — Safari bloquea autoplay sin gesto del usuario, Chrome aplica su política de autoplay. Por eso la arquitectura incluye el **Welcome Gate**: el primer click del usuario (que además sirve como entrada temática al regalo) habilita `togglePlay()`. El iframe se crea pausado y arranca con ese gesto.

**Metadatos para "portada + nombre de canción":** el evento `playback_started` del controlador entrega `playingURI`; para portada/título custom, el **oEmbed API** (`GET https://open.spotify.com/oembed?url=...`, sin autenticación) devuelve `title` y `thumbnail_url` (300×300). El embed mismo ya muestra portada y tracks, así que el display custom es diferenciador opcional. ⚠️ Los docs listan explícitamente show/episode/artist/album/track en oEmbed; las URLs de **playlist** probablemente funcionan pero NO están garantizadas en la referencia — bandera de verificación para la fase de Spotify.

**Por qué NO el Web Playback SDK (verificado):** requiere suscripción **Premium** del usuario, registro de app y token OAuth (no apto para sitio estático de regalo sin backend), y crea un "dispositivo Connect" — complejidad injustificada aquí. La elección es el iFrame Embed API.

---

## 6. Persistencia (localStorage) — schema y límites

**Facade único** (todo acceso a localStorage pasa por un módulo, nunca disperso):

```ts
// Claves namespaced + versión de schema (migración barata si cambia algo)
const NS = 'punk';
punk:v1:playlists:saved   // JSON: [{ id, nombre, uri, agregadaEn }]
punk:v1:playlists:active  // string: uri activa; vacío/ausente = usar DEFAULT_PLAYLIST
punk:v1:notes             // JSON: [{ id, texto, creadaEn, color? }]
punk:v1:meta              // JSON: { schema: 1 }
```

**Reglas:**
- Escrituras de notas con **debounce** (~300–500 ms) para no martillar el storage en cada tecla.
- Lectura con `try/catch` + validación de shape; si el JSON está corrupto → fallback a estado vacío (es un regalo, mejor perdonar que romper).
- **Cuota ~5 MB (MEDIUM, no verificado en fuente externa esta sesión):** un dataURL PNG de un canvas grande puede ocupar 1–2 MB. Por eso:
  - Notas → texto plano JSON: sin riesgo.
  - Grafiti → **no persistir el bitmap completo por defecto**; el requisito válido es exportar/descargar. Si luego se quiere persistir el dibujo, comprimir a JPEG escala reducida (p. ej. `toDataURL('image/jpeg', 0.6)` sobre canvas de ~800 px) o migrar ese dato a IndexedDB — decisión de fase, no bloquea el MVP.
  - Playlists → solo IDs/URIs: trivial.

**Flujo de arranque de datos:** Storage Facade lee → PlaylistService hidrata activa/saved → NotesBoard hidrata notas. El grafiti arranca en blanco siempre (decisión de producto aceptable para un regalo).

---

## 7. Patrones a seguir / Anti-patrones

### Patrones
| Patrón | Dónde |
|--------|-------|
| **Capa persistente fuera del ciclo de vistas** (R1–R3) | PlayerLayer en raíz de App |
| **Store mínimo**: Context + `useReducer` o props desde raíz (sin librerías de estado) | Navigation, playlist activa |
| **Facade de storage** con claves namespaced y schema versionado | §6 |
| **Gate de gesto de usuario** para autoplay | Welcome overlay → `togglePlay()` |
| **Constante de configuración visible**: `DEFAULT_PLAYLIST` en `src/config/playlist.ts` con comentario gigante `// ← CAMBIAR AQUÍ` | requisito del PROJECT.md |
| **Canvas con devicePixelRatio** (escalar bitmap por DPR para nitidez en pantallas hidpi) | GraffitiCanvas |
| **Export por canvas propio** para notas (dibujar bg + texto con wrap manual) — sin dependencias y control total del estilo zine | NotesBoard export |
| **Fuentes y texturas auto-hospedadas** (woff2 en `/public/fonts`): si el regalo se abre sin red, la estética sobrevive aunque Spotify no cargue | App Shell |

### Anti-patrones (qué NO hacer)
| Anti-patrón | Consecuencia | En su lugar |
|-------------|--------------|-------------|
| Renderizar el player dentro de una vista / condicional `{activo && <Player/>}` | Desmonta el iframe → música se corta, controlador se pierde | Capa raíz persistente (§5) |
| Cambiar playlist recreando el iframe o con `key={uri}` | Reinicia el widget, pierde estado de reproducción | `controller.loadEntity(uri)` |
| Navegación multipágina (varios .html) | Recarga = audio muerto; rompe R1 | SPA de un solo HTML con switching JS |
| `display:none` como único mecanismo de "ocultar" + confiar en él | Arriesgado según navegador; mejor ni depender de ello | Ocultar con `transform`/`opacity`/offscreen; el nodo SIEMPRE en DOM |
| Persistir el canvas de grafiti full-res como dataURL en localStorage | Explota la cuota de ~5 MB, escrituras lentas | Solo export/download; persistencia comprimida opcional (fase posterior) |
| `play()` al cargar la página esperando que suene | Autoplay bloqueado (Safari/Chrome, verificado) | Welcome Gate con primer gesto |
| Gestión de localStorage dispersa en componentes | Claves duplicadas, JSON corrupto, bugs de migración | Storage Facade único (§6) |
| Canvas sin devicePixelRatio | Dibujo borroso en laptops hidpi (típico en regalo que se ve en pantalla nueva) | Escalar bitmap por DPR (§7 patrones) |

---

## 8. Orden de construcción sugerido (dependencias explícitas)

El orden está dictated por **riesgo**: la exigencia de audio persistente es lo único que puede forzar re-escritura, así que se valida temprano.

```
F1 SHELL + NAVEGACIÓN ──────┬──► F2 CAPA DE AUDIO PERSISTENTE ──► F4 GESTOR DE PLAYLISTS
   (Vite+React, tokens       │       (iFrame API en raíz,            (picker, oEmbed,
    rojo/negro/gris, fonts,  │        Welcome Gate, colapso,          persistencia,
    ViewContainer + switching│        test "música sobrevive          constante editable)
    con botones, contenido   │        cambio de vista")                 │
    lorem placeholder)       │                                           ▼
                             ├──► F3 SLIDERS DE CONTENIDO ──► F6 PULIDO PUNK
                             │    (3 texto con fuentes +          (stickers, transiciones,
                             │     1 imágenes; independientes      cursor, detalles zine)
                             │     del audio)
                             └──► F5 TABLERO (NOTAS + GRAFITI)
                                  (independiente del audio; notas→storage+export;
                                   canvas spray+colores+export)
```

| Fase | Entrega | Depende de | Riesgo que mitiga |
|------|---------|-----------|-------------------|
| **F1** Shell + navegación | SPA con switching funcional y estética base | — | R1 (un solo HTML) queda estructurado desde el día 1 |
| **F2** Audio persistente | iframe en capa raíz + gate autoplay + colapso CSS + **prueba explícita: cambiar slider con música sonando** | F1 | R2/R3; si algo falla, se descubre con todo el tiempo por delante |
| **F3** Sliders de contenido | 3 texto (fuentes GD/P5) + carrusel imágenes | F1 | Ninguno (trabajo seguro, rellenable en paralelo) |
| **F4** Gestor de playlists | PlaylistService + picker en slider Spotify + oEmbed portada/título + persistencia | F2 (necesita el controlador vivo) | Constante `DEFAULT_PLAYLIST` queda lista para cuando el usuario la provea |
| **F5** Tablero | NotesBoard (persistencia + export imagen) + GraffitiCanvas (spray, colores, export) | F1 (solo shell) | Ninguno — hoja totalmente independiente, buena para paralelizar |
| **F6** Pulido | Stickers, texturas, transiciones, detalles finales | Todas | Pulir antes de tener features = retrabajo |

**Implicaciones para el roadmap:** F2 inmediatamente después de F1 es la decisión más importante — es la fase que valida la promesa central del regalo. F3/F5 pueden ir en cualquier orden tras F1; F4 debe esperar a F2; F6 siempre última.

---

## 9. Consideraciones transversales

| Concern | Situación | Postura |
|---------|-----------|---------|
| **Escala de usuarios** | 1 usuario (la persona del regalo) | Cero optimización de rendimiento/escala; sí nitidez visual (DPR) y tiempos de carga (texturas comprimidas) |
| **Offline** | El regalo puede abrirse sin red | Fuentes + texturas + imágenes auto-hospedadas en el bundle; Spotify requiere red → PlayerLayer muestra fallback "conectate pa la música 🎸" si el embed falla (evento `ready` no llega / estado de error) |
| **Deploy** | Fuera de alcance declarado, pero la arquitectura lo habilita | Build estático de Vite (`dist/`) funciona en cualquier hosting estático sin cambios |
| **Responsive / dispositivo único** | "La entrega es un dispositivo/navegador único" | Diseñar primero para ESE dispositivo; media queries genéricas como cortesía, no como objetivo |
| **Accesibilidad mínima** | Botones reales (`<button>`), contraste rojo/negro cuidado en textos largos | Barato de hacer en F1, carero de retrofittear en F6 |

---

## 10. Fuentes y niveles de confianza

| Hallazgo | Fuente | Confianza |
|----------|--------|-----------|
| iFrame API: `createController`, `loadEntity` (cambia contenido sin recrear), `togglePlay`, `destroy`, eventos `ready`/`playback_started` (`playingURI`)/`playback_update` (`position`,`duration`,`isPaused`) | Spotify Developers — [iFrame API Reference](https://developer.spotify.com/documentation/embeds/references/iframe-api) (consultada 2026-12-21) | **ALTA** (docs oficiales) |
| Script oficial `https://open.spotify.com/embed/iframe-api/v1` + tutorial de switching por `loadEntity` | [Using the iFrame API](https://developer.spotify.com/documentation/embeds/tutorials/using-the-iframe-api) | **ALTA** |
| Web Playback SDK **requiere Premium** (subs mobile-only excluidas) → descartado para sitio estático sin backend | [Web Playback SDK](https://developer.spotify.com/documentation/web-playback-sdk) | **ALTA** |
| Autoplay programático posiblemente bloqueado (Safari sin gesto, política de Chrome) | Nota oficial en [iFrame API Reference → Notes](https://developer.spotify.com/documentation/embeds/references/iframe-api) + enlaces a MDN autoplay guide | **ALTA** |
| Ancho mínimo de embed 280 px con width en porcentaje | [Using the iFrame API](https://developer.spotify.com/documentation/embeds/tutorials/using-the-iframe-api) ("make sure the iframe is at least 280 pixels wide") | **ALTA** |
| oEmbed: `GET https://open.spotify.com/oembed?url=` sin auth → `title`, `thumbnail_url` (300×300); tipos listados: show/episode/artist/album/track | [oEmbed Reference](https://developer.spotify.com/documentation/embeds/reference/oembed) | **ALTA** para tracks/albums; **MEDIA-BAJA** para URLs de playlist (no listadas explícitamente en el parámetro `url` — verificar en fase de Spotify) |
| ocultar iframe con `display:none` NO corta el audio / colapso seguro vía CSS | Razonamiento de arquitectura + práctica común; **no verificado con fuente externa esta sesión** | **MEDIA** — la recomendación (transform/offscreen, nodo siempre en DOM) es segura en todos los casos y no depende de este matiz |
| Cuota localStorage ~5 MB; dataURL de canvas grande la agota; canvas spray con puntos aleatorios + globalAlpha; `toDataURL` + `<a download>`; devicePixelRatio | Conocimiento estable de plataforma (Web APIs, ~decada de estabilidad); WebSearch no disponible en esta sesión (HTTP 402) | **MEDIA** — patrones estándar, verificar límite exacto solo si se decide persistir grafiti |
| Recomendación Vite + React sobre vanilla | Análisis propio de fronteras (§4.0) | **MEDIA** — decisión final corresponde a STACK.md/roadmap |
| Fuentes Google Fonts estilo Green Day / Persona 5 | No investigado aquí (dominio de STACK.md/FEATURES.md) | — |

**Limitación de sesión declarada:** WebSearch integrado no disponible (HTTP 402) y sin Context7/Brave en este entorno; toda la verificación externa se hizo vía **WebFetch a documentación oficial de Spotify Developers**. Los puntos MEDIUM son patrones de plataforma maduros y estables; ninguno bloquea el roadmap, y el de playlist-oEmbed tiene verificación explícita asignada a su fase.

## Fuentes

- Spotify Developers — iFrame API Reference: https://developer.spotify.com/documentation/embeds/references/iframe-api
- Spotify Developers — Using the iFrame API (tutorial): https://developer.spotify.com/documentation/embeds/tutorials/using-the-iframe-api
- Spotify Developers — Web Playback SDK (requisito Premium): https://developer.spotify.com/documentation/web-playback-sdk
- Spotify Developers — Embeds Overview: https://developer.spotify.com/documentation/embeds
- Spotify Developers — oEmbed API Reference: https://developer.spotify.com/documentation/embeds/reference/oembed
