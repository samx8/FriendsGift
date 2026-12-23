# Idea v4: Layout full-screen + player chico con track real + navegacion flechas SFX + stickers sin overlap

## Feedback del usuario (23/12) — 8 requerimientos

1. FULL-SCREEN: la UI no aprovecha toda la pantalla — los sliders deben usar mas viewport (ancho/alto), menos contenido encogido al centro.
2. BUG DRAG: el reproductor flotante SOLO se mueve horizontal — debe moverse en X e Y. Investigar drag.js: probablemente el clamp o el delta solo aplica X (o el clamp Y clampa mal al viewport real).
3. UI/UX GENERAL: "aun no me convence" — otra pasada de pulido, con foco en aprovechar pantalla y jerarquia visual.
4. PLAYER MAS CHICO: el player se ve mal por grande — reducirlo (compacto, estilo ventana XP chica, tipografias y caratula escaladas down).
5. PLAYER DEBE MOSTRAR LA CANCION: por default muestra nombre de la PLAYLIST y su caratula hasta que cambia de cancion. Debe mostrar SIEMPRE el track actual. PISTA TECNICA CLAVE: con el shuffle-sync (v3) el sitio YA conoce la lista de 100 track IDs — el primer track de la playlist es la cancion inicial (embed arranca en track[0]) y cada loadUri de shuffle conoce SU track → actualizar nombre+caratula via oEmbed del track (open.spotify.com/oembed?url=track/ID devuelve title y thumbnail_url = caratula del album). Verificar igualmente si playback_started/playback_update del bridge real traen metadata de track (si existe, usarla; si no, el approach oEmbed-predictivo cubre todo: boot=track[0], shuffle=track conocido).
6. NAVEGACION: quitar los botones prev/next actuales. En su lugar: flechas con estetica punk A LOS LADOS de la pantalla (fijas, left/right) para pasar de slider + SFX al cambiar (efecto de sonido, sintetizado via WebAudio o data-URI — respetar autoplay: solo tras el gate; reduced-motion no silencia audio pero considerar toggle). ADEMÁS: boton "continuar →" al FINAL de cada texto que avanza al siguiente slider.
7. PLAYER OCULTO DE PRIMERAS: el reproductor no debe aparecer al inicio (ni prev/next) — aparece cuando arranca la musica (post-gate "toca para escuchar"). El embed grande sigue solo en banda sonora (regla .embed-hidden vigente).
8. STICKERS SIN OVERLAP: en algunos sliders aparecen stickers tipo "hecho a mano" SOBRE el texto — reposicionar stickers a esquinas/bordes/margenes sin tapar texto, o reducirlos en las vistas con texto largo. Nada se superpone al contenido legible.

## Estado base
- Fase v3 completa (61 checks verdes): ventanas XP .punk-window, player flotante con drag.js (punk:v1:playerPos), seek ±10s, shuffle-sync prebuild (100 IDs en src/data/playlist-tracks.json), banda sonora con activa+guardadas, rejigue P5.
- Reglas de oro INTOCABLES: mus05, player en capa raiz nunca desmonta/reparenta (drag solo transform), toBlob only, sin confirm() nativo, suite nunca roja, est02:textures (0 archivos de imagen en src/ — SFX: WebAudio sintetizado o data-URI, NO archivos).
