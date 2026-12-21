# Pitfalls del Dominio — Sitio Punk 2000s (Regalo de Navidad)

**Dominio:** Sitio estático interactivo (sliders + Spotify persistente + tablero grafiti + localStorage, sin backend)
**Ressearched:** 2026-12-21
**Nota de método:** Spotify iFrame API, Web Playback SDK y vite-plugin-singlefile verificados contra documentación oficial el día de hoy (ALTA). Las integraciones de búsqueda web no estuvieron disponibles en esta sesión (HTTP 402 / sin API key), por lo que afirmaciones de políticas de Spotify no documentadas oficialmente quedan en MEDIA/BAJA y se marcan para validación.

---

## Pitfalls Críticos

Errores que rompen el regalo (la música se corta, la página queda en blanco, se pierde el dibujo).

### Pitfall 1: El reproductor de Spotify se destruye al cambiar de slider (música se corta)

**Qué sale mal:** La música se detiene cada vez que el usuario navega entre sliders. Es EL requisito central del proyecto ("la música sigue sonando al cambiar de slider") y el error #1 de este tipo de proyecto.
**Por qué pasa:** Dos causas distintas que se confunden:
1. El componente del reproductor vive DENTRO del slider de Spotify → al cambiar de slide, el framework lo desmonta (o el iframe se elimina del DOM) y el audio muere.
2. **Reparenting del iframe:** mover un `<iframe>` a otra posición del árbol DOM (appendChild, reordenar, `display` toggle + reinsertar, animaciones que lo muevan de padre) **recarga el iframe desde cero** — comportamiento del estándar HTML. El iframe se recarga aunque el código "no lo haya tocado" conscientemente.
**Consecuencias:** El requisito central del regalo falla; es difícil de diagnosticar porque en pruebas estáticas funciona.
**Prevención:**
- Montar UN solo reproductor en la raíz de la app, FUERA del ciclo de vida de los sliders. El "slider de Spotify" es solo una vista que revela al mismo reproductor persistente (una única instancia viva).
- Colapsar/reabrir SOLO con CSS (`position: fixed`, `transform`, `opacity`, `visibility`), nunca desmontar el componente ni reparentar el nodo.
- Si es React: cuidado con `StrictMode` (doble montaje en dev → doble `createController`); usar un guard/ref y verificar que `destroy()` del EmbedController nunca se llame en cambios de vista (solo al cambiar de playlist a demanda).
- Slicing: key estable para el contenedor del player (nunca `key={slideIndex}`).
**Detección temprana:** Test de humo desde el primer día: "pongo play → cambio 5 sliders → ¿sigue sonando?" Si esto no está en el primer commit de sliders, se va a detectar tarde.
**Fase:** Reproductor Spotify (diseño de arquitectura: player como hermano de los sliders, no hijo).

### Pitfall 2: Autoplay bloqueado por el navegador

**Qué sale mal:** Se intenta que la música arranque sola al abrir la página → el navegador lo bloquea silenciosamente o lanza error, y el regalo abre mudo.
**Por qué pasa:** Verificado en docs oficiales de Spotify: "The iFrame API's `play` method... might not be supported in all browsers... Safari blocks autoplay without user interaction". Chrome aplica política similar (MEI/gestos).
**Consecuencias:** Primera impresión del regalo rota; el receptor no sabe que hay música.
**Prevención:**
- NO intentar autoplay al cargar. Diseñar una **pantalla de entrada "PULSÁ PARA ABRIR TU REGALO"** (un click en cualquier parte = gesto de usuario = desbloquea audio) y llamar `controller.play()` desde ese handler. Convertir la limitación en parte de la estética (revelación estilo Persona 5).
- Reservar el gesto inicial de una sola vez: primer click → `play()` + entrada animada.
**Detección temprana:** Probar en el navegador destino real (Safari bloquea más fuerte que Chrome).
**Fase:** Reproductor Spotify + Pulido/Entrega (probar en el dispositivo final).

### Pitfall 3: Entrega via `file://` — build de Vite abre en blanco

**Qué sale mal:** El regalo se entrega como carpeta; la persona hace doble click en `dist/index.html` y ve una página negra/vacía.
**Por qué pasa:** Los scripts ES module (`<script type="module">`) y los `import()` dinámicos (code-splitting default de Vite) están sujetos a CORS y **fallan bajo `file://`**. Un build estándar de Vite+React no abre con doble click.
**Consecuencias:** El regalo no abre en el momento de la entrega. Crítico porque "subida a producción" está fuera de alcance — el modo de entrega POR DEFECTO de este proyecto es `file://`.
**Prevención (verificada):**
- Si se elige Vite+React: usar **`vite-plugin-singlefile`** para inlinear todo JS/CSS en un único `index.html`. Su README documenta explícitamente el caso de uso offline/doble-click y confirma qué funciona bajo `file://`: `localStorage` ✅, recursos locales relativos ✅, imágenes/fuentes externas ✅. Qué NO funciona: routing History API (usar estados simples, no rutas), chunks por `import()` dinámico (evitar lazy-loading).
- Alternativa cero-build: HTML/CSS/JS plano con scripts clásicos (no modules) — abre con doble click sin plugins.
- En cualquier variante: **probar el flujo real de entrega completo** (copiar carpeta a otra máquina → doble click) en la fase de pulido, no confiar en `npm run dev`.
**Detección temprana:** Abrir el build (no el dev server) con doble click desde el primer sprint de integración.
**Fase:** Decisión de stack (Fase 0) + Pulido/Entrega (test del flujo real).

### Pitfall 4: localStorage rompe el arranque — parseo corrupto, cuota y datos gigantes

**Qué sale mal:** Tres variantes del mismo desastre:
1. `JSON.parse(localStorage.getItem(...))` lanza `SyntaxError` con datos corruptos/manuales → excepción no capturada al boot → página en blanco permanente.
2. `setItem` lanza `QuotaExceededError` (cuota ~5MB por origen) al guardar el dibujo del tablero como PNG dataURL — un PNG de un canvas grande en base64 supera los 5MB fácilmente (base64 suma ~33%).
3. Cambios de esquema: la v1 guardó `{color, strokes}` y la v2 espera `{notes: [...]}` → la app nueva lee datos viejos y crashea o dibuja basura.
**Consecuencias:** El regalo muere justo cuando más se usa (el tablero es la parte con más interacción); datos del receptor perdidos.
**Prevención:**
- **Nunca confiar en lo que sale de localStorage:** wrapper único con try/catch en `read` y `write`, valores default, y validación de forma (o zod/validador artesanal) al parsear.
- **Versionar el esquema desde el día 1:** clave con prefijo `punk:v1:playlist`, `punk:v1:notes`, y un campo `version` en el payload; función de migración trivial aunque hoy solo haya una versión.
- **Persistir trazos, no pixeles:** guardar el dibujo como array de trazos JSON (`{color, points[]}` — algunos KB) y re-renderizar al cargar; NO persistir dataURL del canvas (MB). Exportar a PNG solo bajo demanda explícita (botón descargar).
- Dado que el receptor es UNA persona con UN dispositivo: la cuota solo explota con dataURLs — si algún día se persiste imagen, comprimir (toBlob JPEG/WebP, escala reducida) y truncar con aviso.
**Detección temprana:** Test manual: escribir basura en las claves de localStorage y recargar → ¿la app sobrevive?
**Fase:** Persistencia (desde el diseño de datos del tablero, no como parche).

### Pitfall 5: Formato de URI de playlist — el input del usuario no matchea lo que espera la API

**Qué sale mal:** El usuario pega `https://open.spotify.com/playlist/37i9dQZF1DXcBWIGoYBM5M?si=abc123`, y el código:
- pasa el ID crudo a un campo que espera URI (`spotify:playlist:...`) → embed vacío o error;
- pasa el URI completo donde se espera URL;
- conserva el query param `?si=...` (token de share) ensuciando la clave de localStorage (la misma playlist guarda dos veces con distinto `si`).
**Qué dice la doc oficial (verificado):** `createController` acepta `uri` (`spotify:episode:...`) O `url` (URL completa) — si van ambos, `url` gana. `loadUri` (legacy) acepta **solo URIs**; `loadEntity` (recomendado hoy) acepta ambos. Los métodos `play/pause/resume/togglePlay/restart/seek/loadEntity` permiten controlar el embed sin recargarlo.
**Prevención:**
- Función **normalizadora única**: cualquier input (URI, URL con `?si=`, ID desnudo de 22 chars) → ID canónico → de ahí derivar URI `spotify:playlist:{id}` para la API y guardar SOLO el ID en localStorage (comparaciones y dedupe triviales).
- La playlist default como constante en el mismo formato canónico, con comentario visible "PEGA ACÍ TU PLAYLIST".
- Extraer el ID con regex de URL de Spotify; nunca asumir formato.
**Detección temprana:** Test con 3 formatos de entrada distintos pegados por consola/UI.
**Fase:** Reproductor Spotify (junto con la constante configurable).

---

## Pitfalls Moderados

### Pitfall 6: Canvas del grafiti borroso en retina (devicePixelRatio)

**Qué sale mal:** El dibujo y el tablero se ven pixelados/borrosos en pantallas HiDPI (todas las laptops y teléfonos modernos).
**Por qué pasa:** El canvas tiene un tamaño de backing store (atributo `width/height`) y un tamaño CSS independientes. Si se igualan 1:1, en pantallas con `devicePixelRatio = 2` cada pixel lógico se estira 2x.
**Prevención:**
- `canvas.width = cssWidth * dpr; canvas.height = cssHeight * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0)` y dibujar en coordenadas CSS.
- **Cuidado doble:** `resize` del canvas LIMPIA el contenido — en resize, re-escalar y re-dibujar los trazos persistidos (otra razón para el modelo de trazos del Pitfall 4).
- En exportación: exportar a resolución del backing store (nítido), no del CSS.
**Fase:** Tablero de grafiti.

### Pitfall 7: Dibujar en móvil/tablet no funciona (touch vs mouse)

**Qué sale mal:** En pantalla táctil, el dedo hace scroll/zoom de la página en vez de dibujar; o el trazo se corta al salir del canvas.
**Prevención:**
- Usar **Pointer Events** (`pointerdown/pointermove/pointerup/pointercancel`) — unifican mouse/touch/lápiz y dan `pressure` gratis.
- CSS `touch-action: none` en el canvas (sin esto, los pointer events de touch no se completan).
- `setPointerCapture(e.pointerId)` en pointerdown → los movimientos siguen llegando aunque el dedo salga del canvas.
- Coordenadas siempre vía `getBoundingClientRect()` (no `offsetX`, que se comporta distinto entre browsers y con transforms).
**Fase:** Tablero de grafiti.

### Pitfall 8: Exportar el dibujo a imagen — fondo invisible, canvas "tainted", archivos enormes

**Qué sale mal:** El PNG descargado sale con fondo transparente (el fondo rojo/negro era CSS, no canvas), o `toDataURL()` lanza `SecurityError` (canvas "tainted"), o el archivo pesa 10MB.
**Prevención:**
- Antes de exportar, pintar el fondo del zine DENTRO del canvas (fillRect con el color/textura) y recién ahí serializar.
- Nunca dibujar en el canvas imágenes cross-origin sin `crossOrigin="anonymous"` + servidor con CORS (si se pegan stickers/imágenes en el tablero) — el canvas queda tainteado y exportar lanza excepción. Stickers: inlinearlos como dataURI/SVG propio.
- Usar `canvas.toBlob()` (async, menor pico de memoria) en vez de `toDataURL`, y descargar vía `URL.createObjectURL` + `<a download>`.
- Límite de memoria de canvas en iOS Safari (≈16.7M px totales en modelos viejos): un canvas full-window con dpr 3 puede excederlo → canvas en blanco silencioso. Capar el área del backing store.
- En iOS Safari el atributo `download` es errático (a veces abre la imagen en pestaña nueva) — aceptable para un regalo, pero probarlo en el dispositivo final.
**Fase:** Tablero de grafiti + Pulido/Entrega (test en dispositivo real).

### Pitfall 9: Fuentes custom — FOUT y texto de canvas con fuente no cargada

**Qué sale mal:** La página abre con Times New Roman y a los 2s "salta" a la fuente punk (FOUT feo en el momento del regalo); peor: los títulos/notas exportadas del canvas salen con la fuente FALLBACK porque al dibujar en canvas la fuente custom aún no estaba cargada (el canvas no re-renderiza solo, no hay FOUT-recovery en canvas).
**Prevención:**
- `font-display: swap` + `<link rel="preload" as="font">` para las 2-3 fuentes de identidad; fallback con métrica similar y color de fondo ya pintado (ver Pitfall 12) para que el swap no destaque.
- Antes de dibujar TEXTO en canvas: `await document.fonts.load('700 48px "Fuente Punk"')` y `document.fonts.ready` — si no, export con tipografía equivocada.
- La estética P5 (letras torcidas/jagged) se logra mayormente con **transforms CSS por letra** (skew/rotate), no solo con la fuente — planificar eso como componente, no como font-embedding.
**Fase:** Estética/Tipografías.

### Pitfall 10: Licencias de tipografías estilo Green Day / Persona 5

**Qué sale mal:** Se descarga un "Green Day font" o recreación fan del logo de P5 de un sitio de dudosa procedencia, con licencia incierta o archivo infectado/mal subido; redistribuir la fuente dentro del ZIP del regalo puede violar términos.
**Contexto:** El logo de Green Day es lettering dibujado a mano (no es una fuente publicada); las "fuentes de Persona 5" que circulan son recreaciones de fans con licencias informales.
**Prevención (opinión):** Para un regalo personal el riesgo legal es marginal, pero el riesgo técnico (fonts rotas, malware) es real. Usar **Google Fonts con licencia OFL** (cero riesgo, self-hosteables, woff2):
- Mano alzada punk/DIY: `Permanent Marker`, `Rock Salt`, `Caveat Brush`
- Agresivo/jagged tipo P5: `Metal Mania`, `New Rocker`, `Nosifer` (usar con moderación)
- Zine/typewriter: `Special Elite`
Si igualmente se quiere una fuente fan específica: personal use → empaquetarla localmente, verificar que el archivo sea `.woff2` legítimo, y NO subirla a repo público.
**Fase:** Estética/Tipografías (decisión en diseño, no al final).

### Pitfall 11: Los efectos visuales matan el performance (y la música tartamudea)

**Qué sale mal:** La estética zine (blur, ruido, texturas, stickers rotados, sombras enormes) hace que el scroll de sliders tire frames, el ventilador ruge, o en laptops modestas todo se arrastre — incluyendo percepción de/audio buffering.
**Culpables típicos en ESTA estética:**
- `backdrop-filter: blur()` y `filter: blur()` grandes, especialmente ANIMADOS — lo más caro del CSS moderno.
- `box-shadow` gigantes en muchos elementos, `mix-blend-mode` en capas amplias.
- Overlays de ruido/scanlines animados moviendo `background-position` → repinta toda la página por frame.
- Cientos de spans por-letra con filter/shadow para el estilo P5.
- Texturas de collage de varios MB en PNG sin comprimir → primer load eterno (el momento del regalo).
**Prevención:**
- Animar SOLO `transform` y `opacity` (compositados por GPU). Nada de animar top/left/width/height/background.
- Overlays de ruido estáticos: imagen tileada chica + opacidad fija; si el ruido debe "moverse", mover un pseudo-elemento del 200% de tamaño con `transform: translate` en loop, no `background-position`.
- `will-change` quirúrgico (solo el track de sliders), no global.
- Texturas: WebP/JPEG comprimido, tiles de ≤512px, `loading="lazy"` + `width/height` explícitos en stickers/imágenes (evita layout shift y decode masivo).
- Per-letra transforms: solo en títulos (≤20 letras visibles), sin filtros pesados por letra.
- **Medir en el dispositivo de entrega real** (ese device es el 100% del público), no en la máquina dev.
**Fase:** Estética (presupuesto de efectos definido en diseño) + Pulido/Entrega (profiling en el device).

### Pitfall 12: Flash de página blanca al abrir (rompe el momento del regalo)

**Qué sale mal:** Al hacer doble click, 0.5-2s de página blanca/default antes de que carguen CSS/fuentes → arruina la revelación.
**Prevención:** Estilos críticos inline en el `index.html` (fondo negro, acento rojo, tipografía del splash) antes de cualquier asset; splash "PULSÁ PARA ABRIR" (Pitfall 2) cubre el loading con algo bonito.
**Fase:** Pulido/Entrega.

### Pitfall 13: Expectativa de playback completo mal gestionada (embed vs SDK)

**Qué sale mal:** Se promete "playlist completa sonando" pero: sin sesión de Spotify logueada en ese navegador, el embed solo da previews de 30s por tema (política de Spotify desde ~2023 — **MEDIA confianza, no verificable hoy, validar**); y el Web Playback SDK (audio full controlado por la app) **requiere Spotify Premium**, confirmado en docs oficiales.
**Prevención:**
- Decisión de stack de audio consciente: **iFrame embed (recomendado)** — cero credenciales, cero backend, playback completo si el receptor está logueado en Spotify web en ese navegador. El Web Playback SDK trae un cascada de complejidad (OAuth, refresh de token, device registration) INCOMPATIBLE con un regalo sin backend.
- Gestionar expectativa con el usuario (quien arma el regalo): la experiencia completa requiere que la cuenta de Spotify del receptor esté logueada en el navegador donde abre el regalo. Documentarlo en el README del regalo.
- La playlist debe ser **pública** (las privadas/secretas pueden no embeber — MEDIA confianza, validar al definir la playlist final).
**Fase:** Decisión de stack + validación con la playlist real del usuario.

### Pitfall 14: Un iframe de Spotify POR slide — múltiples players y restart de música

**Qué sale mal:** Variante del Pitfall 1 que sobrevive a las pruebas: cada slide de Spotify monta su propio embed → 2+ iframes vivos, el audio duplica/se pelea, o cambiar de playlist reinicia el tema que sonaba.
**Prevención:** Una sola instancia del controller (mapa global/ref). Para cambiar de playlist: `controller.loadEntity(uri)` (verificado en docs oficiales) en vez de destruir/recrear el embed — avisa al usuario que la playlist nueva arranca desde el principio (comportamiento esperable).
**Fase:** Reproductor Spotify.

---

## Pitfalls Menores

### Pitfall 15: localStorage en modo incógnito / Safari privado
Escribe en memoria pero se evicta al cerrar; no rompe, pero las notas "desaparecen" si el receptor usa incógnito. No requiere fix, solo no prometer persistencia absoluta. En Safari viejo `setItem` en privado lanzaba — el wrapper con try/catch del Pitfall 4 lo cubre.

### Pitfall 16: Guardar "estado" UI sin validación de tipos
El índice de slide actual o el estado colapsado persistido como string `"3"` se comparan con `=== 3` y fallan silenciosamente. Normalizar tipos al leer (coerce + clamp a rango válido: un índice guardado de 7 slides con 5 slides actuales debe clampear, no colgar).

### Pitfall 17: Imágenes placeholder pesadas y layout shift
Las fotos del usuario llegarán DESPUÉS (lorem ipsum/placeholders hoy): dejar el pipeline listo (`loading="lazy"`, dimensiones explícitas, compresión documentada en un README interno) para que cambiar placeholders por fotos reales no rompa nada ni pese 50MB.

### Pitfall 18: Lorem ipsum olvidado / constante de playlist sin cambiar
Checklist de entrega: grep de "lorem", verificar constante `DEFAULT_PLAYLIST` visible y comentada. El usuario definió que la playlist llega después — dejar un comentario tipo `// ⚠ PEGÁ ACÁ LA PLAYLIST` en el único lugar a editar.

### Pitfall 19: `prefers-reduced-motion` ignorado
Un solo receptor, pero si abre la página en un contexto con motion reducido (accesibilidad SO), los sliders con animación violenta marean. Costo de soportarlo: una media query. Opcional, barato, cortesía.

---

## Mapa Pitfall → Fase

| Fase (sugerida) | Pitfalls que debe resolver | Por qué ahí |
|---|---|---|
| **0. Stack & Setup** | #3 (file://), #13 (embed vs SDK) | La decisión Vite-vs-plano y singlefile determina TODO el modo de entrega; imposible parchear después |
| **1. Sliders/Estructura** | #1, #14 (arquitectura del player), #11 (presupuesto de animación) | El player persistente se diseña JUNTO con la estructura, no después |
| **2. Reproductor Spotify** | #2 (autoplay), #5 (URI), #4-parcial (persistir playlist), #13 | El gesto de entrada y el normalizador se definen aquí |
| **3. Tablero Notas/Grafiti** | #6, #7, #8 (canvas), #4 (persistencia de trazos) | Modelo de datos de trazos se decide antes de escribir el draw loop |
| **4. Estética/Tipografías** | #9, #10 (fonts), #11 (efectos), #12 (splash) | Presupuesto de rendimiento y licencias se definen al diseñar |
| **5. Pulido & Entrega** | #3, #12 (test flujo real), #8 (test en device), #11 (profiling), #18 (checklist) | El regalo se valida en EL dispositivo y EL modo de entrega final |

## Fase-Specific Warnings (resumen operativo)

| Tema de fase | Pitfall probable | Mitigación |
|---|---|---|
| Player persistente | Desmontar/reparentar iframe corta audio (#1, #14) | Player en raíz de app; colapso solo-CSS; `loadEntity` para cambiar playlist |
| Autoplay | Primer play silenciosamente bloqueado (#2) | Splash de entrada con gesto explícito |
| Entrega | Build Vite no abre por doble click (#3) | `vite-plugin-singlefile` o JS clásico; test de doble click en cada integración |
| Persistencia | dataURL de dibujo explota cuota; parse corrupto tumba el boot (#4) | Trazos JSON versionados; wrapper read/write con try/catch y defaults |
| Spotify input | Formatos de playlist mezclados (#5) | Normalizador único → ID canónico; playlist pública |
| Canvas | Blur retina, touch no dibuja, export transparente (#6-8) | dpr + setTransform, Pointer Events + touch-action:none, fondo pintado antes de exportar |
| Fuentes | FOUT + canvas con fallback font (#9) | font-display:swap + preload + `document.fonts.load` antes de dibujar texto |
| Performance | Blur/backdrop-filter animados, texturas pesadas (#11) | Solo transform/opacity animados; WebP; medir en device final |

---

## Sources

| Fuente | Qué confirma | Confianza |
|---|---|---|
| Spotify iFrame API — developer.spotify.com/documentation/embeds/references/iframe-api (fetch 2026-12-21) | `createController(uri|url)`, `loadEntity` acepta URI y URL, `loadUri` solo URI (legacy), `destroy()`, nota oficial de autoplay bloqueado sin gesto | ALTA |
| Spotify Web Playback SDK — developer.spotify.com/documentation/web-playback-sdk (fetch 2026-12-21) | "The Web Playback SDK requires a Spotify Premium subscription"; limitaciones iOS; no usar en comerciales sin aprobación | ALTA |
| vite-plugin-singlefile README — github.com/richardtallent/vite-plugin-singlefile (fetch 2026-12-21) | Caso de uso offline/doble-click; qué funciona bajo `file://` (localStorage ✅, assets relativos ✅, fuentes/imágenes externas ✅); qué NO (History API, import() dinámico) | ALTA |
| Políticas de embed sin login (previews 30s, playlists privadas) | Conocimiento de ecosistema 2023+ | **MEDIA** — búsqueda no disponible esta sesión; **validar con la playlist/cuenta real en Fase 2** |
| Comportamiento HTML estándar: iframe se recarga al moverse en el DOM | Spec HTML / MDN | ALTA (estable, canónico) |
| MDN-nivel: devicePixelRatio, Pointer Events, `touch-action`, cuota localStorage ~5MB, límites de canvas iOS | Plataforma estable | ALTA-MEDIA (estables; no re-verificados en vivo por falta de búsqueda) |

**Gaps a validar en fases específicas:**
1. ¿El embed de Spotify funciona igual bajo `file://`? (probablemente sí por ser iframe externo — probar en Fase 5 con el flujo real de entrega)
2. Política exacta de previews 30s vs login con la cuenta REAL del receptor (Fase 2/5)
3. ¿La playlist definitiva del usuario es pública y embebible? (cuando la provea)
