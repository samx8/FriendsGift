# Idea v5: Player proporcionado + nota fija + backgrounds de banda por slider

## Requerimientos del usuario (23/12 noche) — 4 items

1. V5-PROP: el recuadro (panel) del reproductor se ve MAL PROPORCIONADO — rehacer su geometria (proporciones/internas consistentes: caratula cuadrada, texto sin overflow, botones alineados; compacto per v4).
2. V5-NOTE: el boton con forma de nota musical (toggle del player) — quitarlo o PINEARLO FIJO EN UNA ESQUINA (decision: fijo en esquina inferior izquierda, siempre accesible, no flota con el drag).
3. V5-BG: background que CAMBIA ENTRE SLIDERS con caratulas de Persona, Green Day y Radiohead. DATOS VERIFICADOS EN VIVO (oEmbed/curl):
   - Dookie (Green Day): https://image-cdn-ak.spotifycdn.com/image/ab67616d00001e02db89b08034de626ebee6823d (200 jpeg 300px, album 4uG8q3GPuWHQlRbswMIRS6)
   - PERSONA5 ORIGINAL SOUNDTRACK: album 4pJT0WKggr4xk149X8A6KC -> caratula via oEmbed del album
   - Radiohead OK Computer: via track 10nyNJ6zNy2YVYLrcwLccB ("No Surprises") -> caratula del album via oEmbed del track
   - Extras de SU PROPIA PLAYLIST (100 IDs en src/data/playlist-tracks.json): The Bends via 73CKjW3vsUXRpy3NnX4H7F ("Fake Plastic Trees"), In Rainbows via 35YyxFpE0ZTOoqFx5bADW8 ("Nude"), The Black Parade (MCR) via 1Em47th7cwzwyrL1lhkbV5 ("Dead!")
   - NOTA CDN: la variante hi-res (ab67616d00008274) devuelve 404 — solo funcionan las URLs exactas de 300px que devuelve oEmbed (formato image-cdn-ak.spotifycdn.com). Con overlay oscuro + grain/filter CSS el upscale leve es estetica zine aceptable (decidido con el usuario).
   - Implementacion: capa de fondo fija (crossfade transform/opacity al cambiar de slider, alineada a la vista activa), overlay oscuro punk para legibilidad del texto, fallback offline a las texturas punk actuales (los covers son URLs remotas: bajo file:// sin red la pagina NO se rompe). Mapeo sugerido: vista1=Dookie, vista2=P5, vista3=OK Computer, vista4=fotos=The Bends, vista5=tableros=textura actual (el canvas necesita fondo neutro para dibujar), vista6=banda=In Rainbows o Black Parade. El executor debe verificar cada URL con curl antes de hardcodearla.
4. V5-STICK (FUTURO, NO ESTA FASE): stickers interactivos alrededor de los bordes — personajes de Persona, JoJos, Green Day "y cosas asi". El usuario VA A BUSCAR Y PASAR imagenes especificas cuando se las pidamos. Dejar anotado como pendiente v6; cuando lleguen las imagenes: fase propia con inline como data-URI o public/ (est02 exige 0 archivos de imagen en src/).

## Estado base
- v4 completa (71 checks) + debug player (74 checks): reveal-banda (punk:v1:playerRevealed), drag X/Y, track real via oEmbed-predictivo, z-fix player z-65 > arrows z-60, host click-through, SFX WebAudio, flechas punk laterales + continuar.
- Reglas de oro INTOCABLES: mus05, player en capa raiz nunca desmonta/reparenta, transform-only (sin display:none del host), toBlob only, sin confirm(), suite nunca roja, est02 (0 archivos imagen/audio en src/ — los covers van como URLs remotas en config/CSS, no archivos).
