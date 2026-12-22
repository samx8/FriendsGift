# Pagina Web Punk 2000s — Regalo de Navidad

## What This Is

Pagina web personal con estetica punk de los 2000 (collage, texturas, stickers, estilo zine/DIY) pensada como regalo de Navidad. Es un sitio estatico interactivo con sliders navegables de contenido, imagenes y musica (Spotify), mas un tablero de notas/grafiti para dejar mensajes y dibujos. Un solo usuario final: la persona que recibe el regalo.

## Core Value

Que al abrir la pagina se sienta un regalo punk autentico: sliders navegables con la estetica rojo/negro/gris tipografias Green Day / Persona 5, musica de Spotify que sigue sonando mientras se navega, y un tablero donde poder escribir y dibujar.

## Requirements

### Validated

<!-- Shipped and confirmed valuable. -->

- ✓ Shell SPA de un solo HTML abrible por doble click (file://) con estetica punk base (paleta/texturas/tipografias) — Phase 1
- ✓ Reproductor Spotify persistente: suena tras primer gesto, musica no se corta al navegar, colapsable vertical con persistencia — Phase 1
- ✓ Playlist default como constante editable + selector con normalizacion/persistencia/fallback — Phase 1
- ✓ Vistas placeholder navegables para el test de humo — Phase 1
- ✓ Suite de validacion Nyquist (validate.mjs, 13 checks) + build singlefile verificado — Phase 1
- ✓ Sliders navegables: carrusel APG de 6 vistas (3 texto con fuentes GD/P5, carrusel fotos lazy, slide Spotify que revela el player, vista TABLEROS con tabs), botones punk + dots + teclado + swipe + glitch steps() — Phase 2
- ✓ Navegacion accesible W3C APG (aria-live, dots aria-disabled, guard de foco isTypingTarget) — Phase 2
- ✓ Tablero de grafiti: trazos vectoriales normalizados, brush/spray/eraser, undo LIFO mixto, overlay punk, export PNG con fondo, persistencia con coerción corrupto — Phase 3
- ✓ Tablero de notas: draft debounced 500ms, 8 slots con fecha, export imagen con fuente zine — Phase 3
- ✓ Pulido zine: 13 stickers/collage CSS-only (tape, clip-path, rayo SVG, wobble reduced-motion) — Phase 4
- ✓ README del regalo (public/LEEME.md) que viaja a dist/ en cada build + suite 38 checks — Phase 4

### Active

<!-- Current scope. Building toward these. -->

(None — milestone v1.0 completo en lo automatizable. Pendiente del usuario: recorrer los UATs de dispositivo (01-04, 02-03, 03-03, 04-03) y proveer la playlist default definitiva en `DEFAULT_PLAYLIST_URL`.)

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
*Last updated: 2026-12-22 after milestone v1.0 (all 4 phases)*
