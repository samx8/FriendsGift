# LEEME — tu regalo punk 🎸

## Novedades v6 — fondos propios sin internet y stickers de personajes
- **Los fondos de cada slide son FOTOS PROPIAS que viven dentro del regalo**:
  dookie (Green Day), persona 5, ok computer, the bends e in rainbows — ya no
  vienen de internet, así que **funcionan SIN wifi**: abrir el regalo por doble
  click sin conexión se ve igual de bien. El tablero de dibujo mantiene su
  fondo neutro para pintar tranquilo (como siempre).
- **Los stickers de los personajes están pegados en los bordes de la pantalla**:
  billie, kira, la chica del bate, dallon y el chico de gafas. Al pasar el mouse
  se mecen (wiggle) y al hacerles click suenan un blip punk y hacen glitch.
- **El chico de gafas viene pegado como sticker físico de verdad**: borde
  blanco, sombra y una leve inclinación (los otros cuatro flotan con su
  recorte transparente).
- **En celular los dos stickers más grandes se esconden** para que nada tape
  el texto ni los botones; los demás se ven más chicos.
- **Si instalás la página como app (PWA)**, las fotos propias también quedan
  guardadas: el modo sin conexión es completo (la música de Spotify sigue
  necesitando internet, igual que siempre).

## Novedades v5 — la nota fija, el reproductor a proporción y fondos de banda
- **La nota musical ♪ vive FIJA abajo a la izquierda**: aunque arrastres la
  ventana de la música a cualquier rincón, la ♪ no se mueve de su esquina —
  siempre a mano para abrir y cerrar la música.
- **Reproductor bien proporcionado**: la carátula entra justa en su marco, el
  nombre del tema no se corta feo y los botones quedan en una sola fila
  prolija.
- **Cada slide tiene su fondo de banda**: dookie (Green Day), persona 5, ok
  computer (Radiohead), the bends y the black parade — con un fundido suave
  al cambiar de slide y un velo oscuro con textura para que el texto se lea
  siempre. El tablero de dibujo mantiene su fondo neutro para pintar tranquilo.
- **Los fondos vienen de internet**: si abrís el regalo SIN conexión, la
  página se ve con sus texturas punk de siempre — no se rompe nada.
  (Desde v6 ya no es así: los fondos son fotos propias dentro del regalo y
  funcionan sin conexión — mirá "Novedades v6" arriba.)

## Novedades v4 — pantalla completa, reproductor chico con el tema real y sonido
- **Pantalla completa**: el contenido usa TODO el viewport (adiós al contenido
  encogido al centro). Solo el slide de la banda sonora reserva su margen
  para el reproductor grande.
- **Flechas punk a los lados**: los botones "← PREV / NEXT →" de abajo se
  fueron. Ahora navegás con las flechas gigantes FIJAS a los lados de la
  pantalla, con el botón "continuar →" al final de cada texto (y los dots y
  el swipe de siempre siguen funcionando).
- **Sonido al cambiar**: cada cambio de slide suena (un blip punk sintetizado
  — no lleva archivos). ¿Molesta? El botón "sfx" de abajo (al lado del
  contador) lo apaga y lo prende. El sonido solo arranca después del
  "TOCÁ PARA ABRIR" (respetamos el autoplay del navegador).
- **Reproductor chico**: la ventana del reproductor ahora es compacta
  (carátula y tipografías escaladas down). El reproductor GRANDE sigue
  apareciendo solo en el slide banda sonora, como siempre.
- **El tema SIEMPRE visible**: la ventana muestra el nombre y la carátula del
  tema que está sonando — también al abrir el regalo (el primer tema de la
  playlist) y al tocar ⚄ (tema aleatorio).
- **El reproductor aparece al abrir**: antes de "TOCÁ PARA ABRIR" no se ve
  nada del reproductor; aparece justo cuando arranca la música.
- **Drag en todas las direcciones**: el bug que hacía que la ventana solo se
  moviera de lado a lado está corregido — arrastrala por la barra de título
  hacia arriba, abajo y los lados. Donde la dejes, queda.

## Cómo abrirlo
Abrilo con doble click en `index.html` (el que está al lado de este archivo).
No hace falta instalar nada ni tener servidor: es una sola página que vive en
esta carpeta. Necesitás internet para la música y las tipografías (lo demás
funciona offline).

Tu navegador recuerda tus dibujos, notas y playlist (localStorage): no borres
los datos del sitio desde el navegador si querés conservarlos. Los dibujos y
notas también se exportan como PNG desde el tablero — ese es el backup ideal.

## Música (Spotify) — qué esperar
- Sin una sesión de Spotify Premium logueada en ESE navegador, el reproductor
  toca previews de ~30 segundos por tema. Con sesión Premium logueada: temas
  completos. No está roto el regalo — así funciona el reproductor embebido.
- La playlist debe ser PÚBLICA para poder embeberse.
- El primer play necesita un click tuyo ("TOCÁ PARA ABRIR"): los navegadores
  bloquean el autoplay.

## Cambiar la playlist (2 formas)
1. Rápida (solo este navegador): andá al slide 5, "LA BANDA SONORA 🎸", pegá
   la URL de una playlist pública y tocá "cargar". Queda guardada en este
   navegador; "volver a la default" restaura la original.
2. Permanente (para cualquier navegador): abrí `src/config.js` (línea 6) y
   reemplazá la URL en `DEFAULT_PLAYLIST_URL`, donde dice "PEGÁ ACÁ LA
   PLAYLIST DE SPOTIFY". Después corré `npm install` + `npm run build` y la
   carpeta `dist/` se regenera con tu playlist adentro.

## Cambiar las fotos
En `src/config.js` buscá `DEFAULT_PHOTOS` (línea 20; comentario "PEGÁ ACÁ
TUS FOTOS" en la línea 9): son 6 entradas `{ src, caption, alt }`. El `src` acepta una
data-URI (como los placeholders), una ruta relativa tipo `fotos/mi-foto.jpg`
o una URL. Rebuild igual que arriba (`npm run build`).

## Ojo: los datos NO viajan con la carpeta
Los dibujos y las notas viven en el localStorage DEL NAVEGADOR de la máquina
donde se usan (bajo file://, cada navegador guarda lo suyo). Si copiás esta
carpeta a otra máquina, el muro arranca limpio ahí. Exportá PNG como backup
antes de cambiar de máquina.

## Checklist de entrega
- ✅ Build verificado: un solo `index.html` + este LEEME en la carpeta.
- ⏳ Playlist definitiva: reemplazar `DEFAULT_PLAYLIST_URL` en `src/config.js`
  (hoy: "Today's Top Hits", pública — placeholder consciente) + rebuild.
- ⏳ Fotos reales: reemplazar las 6 entradas de `DEFAULT_PHOTOS` en
  `src/config.js` (hoy: placeholders SVG con "PEGÁ ACÁ TUS FOTOS") + rebuild.
- ✅ Los textos de los 3 sliders de contenido son lorem ipsum POR DECISIÓN de
  diseño (constraint del proyecto): no es contenido faltante — el regalo
  habla en fotos, música y muro.

## Novedades v3 — ventanas XP, player flotante y más
- **Ventanas XP**: cada slide vive en una ventana retro (title bar, botones,
  borde 3D) con estética Persona 5: diagonales, estrellas, cortes y letras
  jagged. Las transiciones entre slides tienen un "wipe" de tres franjas.
- **Player flotante**: el reproductor es una ventana que podés ARRASTRAR por
  toda la pantalla desde su barra de título ("♪ LA BANDA SONORA —
  ARRASTRÁME"). Donde la dejes, queda: se recuerda aunque cierres el regalo.
- **Buscar dentro del tema**: botones «10 / 10» para atrasar o adelantar 10
  segundos; una barra muestra el progreso del tema.
- **Tema aleatorio**: el botón ⚄ salta a un tema al azar de tu playlist. La
  lista de temas se actualiza sola al construir el regalo (`npm run build`).
  Nota honesta: al saltar a un tema suelto, al terminar se pausa — tocá ⚄ de
  nuevo para otro tema.
- **Banda sonora**: en el slide 5, debajo del reproductor grande, ves qué
  playlist está sonando y tus playlists guardadas: un click cambia entre ellas.

## Dos modos de entrega (v2)

**Modo 1 — el regalo físico (doble click en `index.html`, file://):**
Así como siempre: un solo HTML con TODO adentro (música, dibujos, notas). No hay
instalación ni service worker — los navegadores no permiten service workers bajo
file://, y no hacen falta: todo lo necesario ya viaja inline en la página. La
consola NO muestra errores de SW.

**Modo 2 — PWA instalable (si alguien hostea la carpeta):**
Serví la carpeta `dist/` por http(s) (por ejemplo `npm install` una vez y luego
`npx serve dist`, o cualquier hosting estático) y abrila en el navegador: aparece
"Instalar app" → queda como app con el ícono punk, y el shell (HTML, iconos y
activos ya cacheados) carga SIN internet. Honesto: la MÚSICA de Spotify
SIEMPRE necesita internet (el audio es streaming del embed y NO se cachea),
y sin sesión Premium logueada son previews de ~30 seg por tema — igual que
en el modo físico.

## Reproductor compacto (v2) — qué puede y qué no
El reproductor de la izquierda responde a la API pública del embed de Spotify:
- ✅ Play/pausa (▶ / ❚❚) y reiniciar el tema actual (⟲).
- ✅ Carátula y nombre del tema (vía oEmbed público de Spotify).
- ✅ Un click en el reproductor te lleva al slide de la playlist.
- ❌ Siguiente/anterior dentro de la playlist y volumen: la API del embed
  NO los expone (verificado contra el SDK vigente) — para eso usá los
  controles del recuadro grande (slide 5) o el propio Spotify.
