# Idea: Pagina Web Punk 2000s - Regalo de Navidad

## Vision
Pagina web con estetica punk de los 2000, tipo sliders navegables con botones. Es un regalo de navidad personal.

## Paleta y Estetica
- Colores principales: rojo, negro y gris
- Estetica punk de los 2000 (collage, texturas, stickers, estilo zine/DIY)
- Tipografias inspiradas en Green Day y en Persona 5 (especialmente P5 - estilo jagged/distorted/display agresivo)

## Sliders requeridos
1. Tres sliders de contenido con lorem ipsum, cada uno con una fuente diferente inspirada en Green Day / Persona 5
2. Slider de imagenes (carrusel de fotos)
3. Slider de Spotify: playlist que funcione directamente en la pagina, mostrando portada del album, nombre de la cancion y todo el detalle del track

## Reproductor de musica (Spotify)
- Playlist por default: el usuario la dara DESPUES (item pendiente - dejar configurable facilmente)
- Poder elegir otra playlist y que quede GUARDADA junto a la default (persistencia)
- Al pasar del slider de la playlist a otro slider, la musica SIGUE sonando
- El reproductor se colapsa a la izquierda de forma vertical y compacta, todo transparente para acomodarse a la estetica
- Esto aplica tambien al cambiar de slider: queda un boton para revisar/abrir la playlist en cualquier momento

## Tablero de Notas / Grafiti
- Funcion de notas donde pueda escribir texto libre
- Tambien poder dibujar con el mouse (grafiti) - efecto graffiti al hacer click/dibujar
- Selector de colores para el dibujo
- Poder guardar algunas notas como imagenes (export/download)

## Stack sugerido
- Web estatica (HTML/CSS/JS) o Vite + React - decidir segun investigacion
- Spotify Web Playback SDK / Embed API para reproduccion
- localStorage para persistir playlists elegidas y notas

## Pendientes del usuario
- Playlist de Spotify default (se dara despues - dejarla como constante facil de cambiar)
