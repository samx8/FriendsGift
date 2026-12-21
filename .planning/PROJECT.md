# Pagina Web Punk 2000s — Regalo de Navidad

## What This Is

Pagina web personal con estetica punk de los 2000 (collage, texturas, stickers, estilo zine/DIY) pensada como regalo de Navidad. Es un sitio estatico interactivo con sliders navegables de contenido, imagenes y musica (Spotify), mas un tablero de notas/grafiti para dejar mensajes y dibujos. Un solo usuario final: la persona que recibe el regalo.

## Core Value

Que al abrir la pagina se sienta un regalo punk autentico: sliders navegables con la estetica rojo/negro/gris tipografias Green Day / Persona 5, musica de Spotify que sigue sonando mientras se navega, y un tablero donde poder escribir y dibujar.

## Requirements

### Validated

<!-- Shipped and confirmed valuable. -->

(None yet — ship to validate)

### Active

<!-- Current scope. Building toward these. -->

- [ ] Sliders navegables con botones (navegacion entre sliders)
- [ ] Tres sliders de contenido con lorem ipsum, cada uno con fuente distinta inspirada en Green Day / Persona 5
- [ ] Slider de imagenes (carrusel de fotos)
- [ ] Slider de Spotify: playlist embebida con portada de album, nombre de cancion y detalle del track
- [ ] Playlist default configurable como constante facil de cambiar (el usuario la dara despues)
- [ ] Poder elegir otra playlist y que quede GUARDADA junto a la default (persistencia localStorage)
- [ ] La musica sigue sonando al cambiar de slider (reproductor persistente)
- [ ] Reproductor colapsable a la izquierda, vertical y compacto, transparente, con boton para reabrir la playlist
- [ ] Tablero de notas: escribir texto libre
- [ ] Tablero de grafiti: dibujar con el mouse con efecto graffiti
- [ ] Selector de colores para el dibujo
- [ ] Guardar notas como imagenes (export/download)
- [ ] Estetica punk 2000s: rojo, negro y gris; collage, texturas, stickers, zine/DIY
- [ ] Tipografias inspiradas en Green Day y Persona 5 (jagged/distorted/display agresivo)

### Out of Scope

<!-- Explicit boundaries. Includes reasoning to prevent re-adding. -->

- Backend/servidor propia — sitio estatico; persistencia local con localStorage
- Cuentas de usuario / login — regalo personal de un solo usuario
- Definir la playlist default de Spotify — pendiente del usuario; se deja como constante facil de cambiar
- Subida a produccion/dominio — fuera del alcance de esta inicializacion

## Context

- Regalo de Navidad personal: la entrega es un dispositivo/navegador unico; prioridad a experiencia visual y sonora.
- La playlist default de Spotify la dara el usuario DESPUES: el codigo debe exponerla como constante claramente editable.
- Spotify se integra via Spotify Embed API / Web Playback SDK (iframe embed o SDK segun investigacion).
- localStorage persiste: playlist elegida por el usuario, notas y estado.
- Estetica de referencia: zines punk, flyers DIY, collage; tipografias agresivas tipo P5 (jagged/distorted) y Green Day (hand-drawn/punk).
- Stack por decidir segun investigacion: web estatica (HTML/CSS/JS) o Vite + React.

## Constraints

- **Tech stack**: Web estatica o Vite+React — decidir segun investigacion; sin backend
- **Dependencies**: Spotify Embed API (iframe) o Web Playback SDK (requiere Premium para playback completo via SDK; el embed tiene limitaciones) — verificar en investigacion
- **Persistencia**: localStorage (sin servidor)
- **Timeline**: regalo de Navidad — entrega completa
- **Contenido**: lorem ipsum en sliders de texto; imagenes placeholder hasta que el usuario aporte fotos

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Playlist default como constante en codigo (pendiente del usuario) | El usuario la dara despues; debe ser trivial de cambiar | — Pending |
| Persistencia 100% local (localStorage) | Sitio estatico sin backend | — Pending |
| Reproductor de musica fuera del ciclo de vida de los sliders | La musica debe seguir sonando al cambiar de slider | — Pending |

---
*Last updated: 2026-12-21 after initialization*
