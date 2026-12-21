# Paisaje de Features — Sitio Punk 2000s (Regalo de Navidad)

**Dominio:** Sitio web personal interactivo tipo zine/DIY con sliders, música y tablero de grafiti
**Investigado:** 2026-12-21
**Modo:** Ecosistema (features)

---

## Table Stakes

Features sin las cuales el regalo se siente roto o "chatarra". El requisito mínimo para que la primera impresión (que ES el regalo) funcione.

### Navegación y Sliders

| Feature | Por qué se espera | Complejidad | Notas |
|---------|-------------------|-------------|-------|
| Botones prev/next visibles con estilo punk (flechas X, tachones) | Es la interacción #1 del sitio; W3C APG exige controles prev/next explícitos | Baja | Botones nativos `<button>`; los pedidos del PROJECT.md ya lo exigen |
| Indicador de posición (puntos / contador "3/5") | Sin él el usuario no sabe cuánto contenido queda; todos los carruseles modernos lo tienen | Baja | Doble uso: puntos clicables = navegación directa (W3C "slide picker controls") |
| Navegación por teclado (flechas ← →) | Estándar de UX 2020s; cero costo real | Baja | `keydown` global excepto cuando el foco está en textarea/canvas |
| Soporte táctil (swipe en móvil/tablet) | La entrega puede ser en un dispositivo táctil; swipe es instinto universal | Media | Pointer Events unifica mouse+touch; umbral ~50px horizontal |
| Transición entre slides | Sin transición se siente un bug, no un slider | Baja | CSS transform/opacity; punk = cortes secos, glitch o tachón, NO fade suave corporativo |
| 3 sliders de texto con fuentes distintas | Requisito explícito del PROJECT.md | Baja | Ver fuentes verificadas más abajo |
| Slider de imágenes con lazy loading | Fotos placeholder ahora, reales después: `loading="lazy"` evita saltos de layout | Baja | Objet-fit + captions estilo zine |

### Spotify / Música

| Feature | Por qué se espera | Complejidad | Notas |
|---------|-------------------|-------------|-------|
| Embed que muestra portada + nombre de canción + artista | Requisito explícito del PROJECT.md; el embed estándar de Spotify ya lo trae | Baja | Verificado: embed compacto (152px) muestra portada/título/controles; embed completo (352px) añade lista de tracks de la playlist |
| Playlist default como constante editable en código | Requisito explícito; el usuario la dará después | Trivial | `const DEFAULT_PLAYLIST_URL = "..."` en un archivo de config con comentario gigante |
| Cambiar playlist pegando una URL de Spotify | Requisito explícito | Media | Requiere parser de URL → extraer ID (regex sobre `open.spotify.com/playlist/{id}` y `spotify:playlist:{id}`); validar antes de cargar |
| Playlist elegida GUARDADA en localStorage junto a la default | Requisito explícito | Baja | Clave única (`punk.playlist`), la default SIEMPRE accesible como fallback; botón "volver a la default" |
| **Música sigue sonando al cambiar de slider** | Requisito explícito y el momento "wow": si la música se corta al navegar, el regalo falla | Media | **Decisión arquitectónica:** el iframe/contenedor del reproductor debe vivir FUERA del árbol DOM que montan/desmontan los sliders. Con iFrame API: un solo `createController` al inicio, nunca `destroy()` ni remount. Si un slider desmonta un ancestro del iframe, el audio MUERE |
| Reproductor colapsable vertical compacto, transparente, con botón reabrir | Requisito explícito del PROJECT.md | Media | Colapsar = transform/translate + transition sobre el contenedor (el iframe NUNCA se re-crea); estado colapsado persistido en localStorage |
| Indicación de que la música requiere un click inicial | Verificado: Safari y Chrome bloquean autoplay sin interacción del usuario; el primer play SIEMPRE es un gesto | Baja | Estado "toca para escuchar" en el reproductor; evita la impresión de "los botones no funcionan" |

### Tablero de Notas

| Feature | Por qué se espera | Complejidad | Notas |
|---------|-------------------|-------------|-------|
| Escribir texto libre | Requisito explícito | Baja | `<textarea>` o contenteditable |
| Auto-guardado en localStorage (debounced ~500ms) | La nota que desaparece al recargar mata la confianza; guardar solo al botón es frágil | Baja | Verificado patrón MDN: `JSON.stringify` para objetos; feature-detect de localStorage disponible |
| Notas como lista (agregar/eliminar) con fecha | Una sola nota gigante es insufrible con el tiempo | Baja | Array de `{texto, fecha}` |
| Guardar nota como imagen (export/download) | Requisito explícito | Media | Canvas 2D: dibujar fondo de papel + texto → `canvas.toBlob()` → `<a download>`; **componer fondo antes de exportar o sale PNG transparente** |

### Tablero de Grafiti

| Feature | Por qué se espera | Complejidad | Notas |
|---------|-------------------|-------------|-------|
| Dibujar con el mouse con trazo suave | Requisito explícito | Media | Canvas 2D + Pointer Events (`pointerdown/move/up` + `setPointerCapture`); suavizado con curvas cuadráticas por punto medio (patrón estándar); soporte touch gratis |
| Selector de colores | Requisito explícito | Baja | Swatches punk predefinidos (rojo/negro/blanco/gris) + `<input type="color">` nativo para libre |
| Grosor de pincel ajustable | Tabla estándar de cualquier drawing board | Baja | Slider 1–30px |
| Borrador | Sin él, un error = borrar todo el dibujo | Baja | `globalCompositeOperation = "destination-out"` o pintar con color de fondo |
| Limpiar todo (con confirmación) | Estándar; confirmación evita llantos | Baja | Sin `confirm()` nativo (se ve barato): mini-overlay punk |
| Deshacer (undo, al menos 10 pasos) | Los drawing boards sin undo frustran en 30 segundos | Media | Pila de strokes vectoriales → redibujar; NO snapshots PNG (memoria) |
| Efecto graffiti (spray) | Requisito explícito ("efecto graffiti"); es lo que lo hace graffiti y no Paint | Media | Spray = N puntos aleatorios dentro de radio por frame (densidad ajustable); opcional goteo (drip) = línea vertical aleatoria desde el punto |
| Exportar dibujo como imagen PNG | Requisito explícito | Baja | `canvas.toBlob()` + fondo compuesto antes de exportar |
| Escalar canvas por devicePixelRatio | Sin esto, el dibujo se ve borroso en pantallas retina (casi todos los laptops modernos) | Baja | Verificado en MDN: canvas físico = tamaño CSS × dpr |
| **Persistencia del dibujo en localStorage** | El regalo se abre varias veces; perder el grafiti al cerrar rompe la ilusión | Media | ⚠️ Guardar strokes vectoriales (JSON, KBs), NO dataURL PNG (localStorage quota ~5MB y un PNG dataURL come megas) |

### Estética Punk 2000s

| Feature | Por qué se espera | Complejidad | Notas |
|---------|-------------------|-------------|-------|
| Paleta rojo/negro/gris consistente | Requisito explícito | Baja | Variables CSS; el rojo punk clásico ≈ `#CC0000`–`#E01E1E` |
| Texturas de papel/cartón/ruido de fondo | Zine sin textura = PowerPoint con fuente rara | Media | CSS: capas de `background-image` con noise PNG liviano + blend modes; NO texturas stock pesadas (>200KB) |
| Stickers/collage decorativos | Requisito explícito | Media | PNGs con recorte irregular, rotaciones CSS `--rot: -3deg`; "tape" (cinta adhesiva) sobre esquinas = sello visual zine |
| Tipografía display estilo Green Day (hand-drawn) | Requisito explícito | Baja | **Verificadas en Google Fonts:** `Permanent Marker` (marker hecho a mano, look Dookie), `Sedgwick Ave Display` (graffiti), `Rock Salt` (alternativa) |
| Tipografía estilo Persona 5 (jagged/agresiva) | Requisito explícito | Baja | **Verificadas en Google Fonts:** `Rubik Glitch`, `Rubik Distressed`, `Nosifer` (dripping), `Bangers` (impacto cómic); tipografía de cuerpo legible: `Special Elite` (typewriter, muy zine) — las 9 confirmadas vía CSS API de Google Fonts |
| Tipografía de cuerpo legible para contenido | Las display punk son ilegibles en párrafos; sin una de cuerpo el texto lorem ipsum se lee horrible | Baja | `Special Elite` (verificada) o una sans neutra del sistema |

---

## Differentiators

Features que elevan el regalo de "página con fuente rara" a "esto lo hizo alguien que me conoce". Ordenadas por ratio impacto/esfuerzo.

| Feature | Propuesta de valor | Complejidad | Notas |
|---------|-------------------|-------------|-------|
| **Barra de progreso + "now playing" custom fuera del iframe** | El embed compacto es visualmente Spotify-corporate; una barra punk roja + portada en el reproductor colapsable integra la música a la estética | Media | **Verificado y SIN auth:** iFrame API da eventos `playback_update` (posición/duración en ms, `isPaused`) y `playback_started` (URI del track); oEmbed (`GET open.spotify.com/oembed?url=...`, sin token) devuelve `title` + `thumbnail_url` → portada y nombre del track actual fuera del iframe |
| **Intro/splash de carga punk** | La primera pantalla ES el momento del regalo; un splash tipo P5 ("LOADING… ANARCHY IN PROGRESS") con reveal dramático multiplica el impacto emocional | Baja-Media | Overlay con animación CSS 1.5–2s, skippable al click; no bloquear el contenido más de 2s |
| **Stickers arrastrables (drag & drop)** | La persona puede "decorar" la página ella misma: convierte espectadora en participante; encaja perfecto con el tablero DIY | Media | Pointer Events + guardar posición en localStorage; 6–10 stickers |
| **Pincel con estilos variados (spray / marcador / goteo)** | El "efecto graffiti" genérico se siente juguete; 3 pinceles con carácter (spray denso, marcador con opacidad, drip) se siente herramienta de tag | Media | Spray ya es table stakes del estilo; marcador = `globalAlpha` + lineCap round; drip = extensión del spray |
| **Export del tablero con marco zine** | El PNG descargado viene con fondo de papel + borde rasgado + fecha/firma → la imagen exportada es un recuerdo, no un screenshot | Baja | Composición canvas previa al `toBlob` |
| **Hover effects reactivos** (stickers que se inclinan, links que "tachan", cursor custom spray) | La página responde a cada micro-gesto = sensación de "viva"; es LA cualidad de los sitios neobrutalist/punk modernos | Baja | CSS puro en su mayoría; cursor custom = PNG 32px |
| **Marquee/ticker de texto** | GUIÑO auténtico de web 2000s (`<marquee>` legacy con implementación CSS moderna); perfecto para "FELIZ NAVIDAD ★ ANARCHY IN THE HOLIDAYS ★" | Baja | CSS animation infinita, pausable al hover |
| **Konami code / easter egg oculto** | Los regalos con secretos se enseñan a otros; "dibuja algo con Ctrl y pasa algo" crea momento boca-a-oreja | Media | Ej: secuencia de teclas → lluvia de stickers o confeti rojo |
| **Contador de "tags"** ("X firmas en la pared") | Sensación de comunidad aunque sea 1 persona; motivación a dejar más | Baja | Contador desde localStorage |

---

## Anti-Features

Cosas que se deciden NO construir. Esto es importante: cada una parece razonable en teoría y mata el proyecto en la práctica.

| Anti-Feature | Por qué evitarla | Qué hacer en su lugar |
|--------------|------------------|----------------------|
| **Web Playback SDK de Spotify** | Requiere OAuth + cuenta Premium + backend de callback implícito; para reproducir una playlist ya está el embed. Overkill técnico puro y riesgo de timeline (PROJECT.md lo lista como dependencia a verificar → veredicto: NO usar) | iFrame API del embed (verificada arriba): da control play/pause/load + eventos, sin auth |
| **Autoplay de música al cargar** | Verificado: Safari y Chrome lo bloquean sin gesto del usuario; además arrancar audio sin permiso es invasivo | Primer click = play; diseño el CTA "subir el volumen" como sticker atractivo |
| **Rotación automática de sliders (auto-carousel)** | W3C APG documenta el caos de accesibilidad; en este sitio además compite con la música por la atención. Un slider que cambia solo mientras dibujas = frustración | Navegación 100% manual (que es además el requisito: "con botones") |
| **Backend, login, sync entre dispositivos** | Ya excluidos en PROJECT.md y correcto: suman 3 días de trabajo para un regalo de 1 usuario en 1 dispositivo | localStorage + botón de export PNG como "backup" manual |
| **Editor de imagen completo (capas, filtros, formas)** | Scope creep clásico del drawing board; nadie pinta Mondrian en una web de regalo | 3 pinceles con carácter > 20 herramientas genéricas |
| **Subida de fotos por el usuario** | Las fotos las aporta el creador del regalo editando constantes; UI de upload añade complejidad que el receptor jamás usará | Fotos como constantes/placeholder claros, igual que la playlist |
| **Compartir en redes sociales / QR / analytics** | El regalo es íntimo y local; estos widgets traccion dependencias, telemetría y ruido visual | Nada. La intimidad ES el producto |
| **`confirm()`/`alert()` nativos del navegador** | Rompen la estética instantáneamente (dialog gris del sistema en un zine punk) | Overlays propios mini reutilizables |
| **Sonidos UI adicionales (click, spray al dibujar)** | Pelean con la música de Spotify por el espacio sonoro del regalo | Silencio UI; la música es la única banda sonora |

---

## Dependencias entre Features

```
Constante DEFAULT_PLAYLIST (config)
    └─→ Parser de URL de playlist
          └─→ Selector "elegir otra playlist"
                └─→ Persistencia localStorage de playlist elegida
                      └─→ Fallback a default si localStorage vacío/inválido

Arquitectura: reproductor FUERA del ciclo de vida de sliders  ← DECISIÓN CRÍTICA
    ├─→ "La música sigue sonando al cambiar de slider" (requiere esto)
    ├─→ Colapso/expansión sin remount del iframe
    └─→ Now-playing custom (iFrame API events + oEmbed)

Feature-detect localStorage (MDN)
    └─→ Persistencia de: playlist, notas, grafiti (strokes), estado colapsado, stickers

Canvas escalado por devicePixelRatio
    └─→ Trazo nítido
          ├─→ Pinceles (spray/marcador/drip)
          ├─→ Undo (pila de strokes)
          ├─→ Persistencia de strokes (JSON)
          └─→ Export PNG (componer fondo → toBlob → download)

Navegación de sliders (botones/teclado/swipe)
    └─→ Cada slider de contenido (texto×3, imágenes, Spotify)

Estética (paleta + texturas + stickers + fuentes)
    └─→ TODO lo anterior se le aplica; no es una feature más, es una capa transversal
```

**Cadena crítica:** la arquitectura del reproductor persistente es el único punto donde un error de diseño temprano (iframe dentro de un slider) rompe un requisito explícito y no se arregla con CSS. Se decide en la fase 1 sí o sí.

---

## Recomendación MVP

### Priorizar (table stakes completos = el regalo funciona)
1. Sliders navegables (botones + indicador + teclado) con los 5 contenidos
2. Reproductor Spotify persistente (arquitectura fuera de sliders) + playlist constante editable + selector con persistencia
3. Tablero de grafiti completo (trazo suave, colores, spray, undo, export PNG)
4. Tablero de notas con auto-guardado + export imagen
5. Estética punk transversal (paleta, texturas, stickers, 2 familias tipográficas + 1 de cuerpo)
6. Reproductor colapsable vertical con botón reabrir

### Un diferenciador en el MVP
- **Splash/intro punk** (coste bajo, es el primer segundo del regalo)

### Diferir (diferenciadores post-MVP si sobra tiempo)
- Now-playing custom con progreso punk: `[MEDIO]` — puliría mucho pero el embed ya muestra info del track
- Stickers arrastrables, pincel drip, marco zine en export, marquee, easter egg, contador de tags: `[BAJO-MEDIO]` cada uno, independientes entre sí

### Nunca
- Web Playback SDK, autoplay, auto-rotación de sliders, backend, uploads, sonidos UI

---

## Hallazgos verificados que afectan el diseño de features

1. **Tamaños del embed de Spotify (oficial):** mínimo 280px de ancho para audio; 152px = player compacto (portada + track + controles); 352px = player completo con lista de tracks de playlist. 232px y 80px son legacy → para el reproductor compacto vertical usar 152px de alto; para el slider de playlist, 352px.
2. **iFrame API (oficial):** `createController` una vez + `loadEntity()` para cambiar contenido sin recrear iframe → es la base técnica de "la música sigue sonando" y del cambio de playlist sin perder playback... (Nota: cambiar de playlist sí corta el audio, obviamente — pero cambiar de SLIDER no debe tocar el iframe).
3. **Eventos sin auth (oficial):** `playback_started` (`playingURI`), `playback_update` (`isPaused`, `position`, `duration` en ms) → suficientes para un now-playing custom; `oEmbed` (sin token) da `title` + `thumbnail_url`.
4. **`theme: "dark"`** existe como parámetro en la iFrame API → el embed se integra al negro punk sin hacks.
5. **localStorage (MDN oficial):** valores solo string (usar `JSON.stringify`), feature-detect obligatorio (modo privado con quota 0), `QuotaExceededError` manejable → los strokes vectoriales (KB) en vez de dataURLs (MB) no es optimización, es requisito.
6. **Canvas (MDN oficial):** paths + `globalCompositeOperation` (borrador, spray con alpha), `toBlob()` para export, escalado dpr documentado con sus gotchas.
7. **Autoplay (oficial Spotify + MDN):** bloqueado sin gesto en Safari/Chrome → feature "indicación de click inicial" es table stakes, no nice-to-have.

### Fuentes (confianza)

| Fuente | Nivel | Uso |
|--------|-------|-----|
| developer.spotify.com — Embeds, iFrame API, oEmbed, Creating an Embed (2026) | ALTA | Tamaños, eventos, autoplay, theme dark, oEmbed sin auth |
| W3C WAI ARIA APG — Carousel Pattern | ALTA | Table stakes de navegación de sliders, anti-auto-rotación |
| MDN — Canvas API Tutorial (act. nov 2026) | ALTA | Trazo, composición, export, dpr |
| MDN — Using the Web Storage API (act. may 2026) | ALTA | localStorage: detección, quota, JSON |
| fonts.googleapis.com CSS API (respuesta verificada) | ALTA | 9 tipografías punk disponibles: Rubik Glitch, Rubik Distressed, Rubik Spray Paint, Nosifer, Creepster, Special Elite, Permanent Marker, Bangers, Sedgwick Ave Display |
| Mapeo "Permanent Marker ≈ Green Day hand-drawn" y "Rubik Glitch ≈ P5 jagged" | MEDIA | Analogías de comunidad — son las opciones gratuitas estándar; la P5 real es una fuente custom propietaria (no descargable legalmente) |
| `perfect-freehand` para trazos expresivos (lib popular) | BAJA | Solo si se quiere presión/curvatura extra; el suavizado manual con curvas cuadráticas cubre el MVP — WebSearch caída, no se pudo verificar estado 2026 |
