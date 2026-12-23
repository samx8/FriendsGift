# Idea v6: Fondos locales propios + stickers interactivos de personajes

## Assets YA PREPARADOS (commit 3858ab3, listo en public/img/)
FONDOS (1600px, optimizados, total 1.17MB): dookie.jpg 234KB, persona5.jpg 116KB (key art rojo/negro), ok-computer.jpg 303KB, the-bends.jpg 103KB, in-rainbows.jpg 263KB, american-idiot.jpg 119KB, mcr.jpg 30KB.
STICKERS: billie.png 281KB (Billie Joe Armstrong, 71% alpha real via flood-fill, lunares de corbata intactos), chica-bate.png 319KB (transp), chico-gafas.png 98KB 326x420 (FONDO BLANCO OPAQUE — necesita tratamiento die-cut), kira.png 27KB (Killer Queen/Kira JoJos clipart, chico), dallon.webp 18KB (transp).

## Requerimientos (24/12) — 2 items

1. V6-BG-LOCAL: reemplazar las URLs remotas de Spotify CDN de la capa .banda-bg (v5) por los archivos LOCALES de public/img/bg/. Mapeo: vista1=dookie, vista2=persona5, vista3=ok-computer, vista4(fotos)=the-bends, vista5(tableros)=SIN imagen (canvas neutro, vigente), vista6(banda)=in-rainbows. Alternates: american-idiot, mcr. BENEFICIO: funciona offline bajo file:// (los CDN remotos no). PWA: incluir public/img en el precache (includeAssets/globPatterns) para offline completo. Constraint: est02:textures cuenta src/ — los archivos viven en public/, el invariant sigue en 0. Las rutas relativas (img/bg/dookie.jpg) funcionan bajo file:// dist/.
2. V6-STICK: stickers INTERACTIVOS alrededor de los bordes de la pantalla (layer fija):
   - Posiciones: esquinas/bordes (bottom-left, bottom-right, top-left, top-right, mid-right...) NUNCA sobre texto legible (leccion v4-stick).
   - Interaccion: hover wiggle (transform-only) + click -> SFX WebAudio (sistema existente) + animacion glitch/jump. Decorativos: aria-hidden, pointer-events auto, tabindex -1.
   - Die-cut CSS para chico-gafas.png (opaco blanco): borde blanco 3px, border-radius, sombra, leve rotacion = sticker fisico pegado. Los transparentes (billie, chica-bate, kira, dallon) flotan libres.
   - z-index ~40: debajo del player (z-65), encima del contenido.
   - Responsive <768px: reducir tamanos o esconder 1-2 stickers para no tapar contenido movil.
   - reduced-motion: sin wiggle/animaciones (vigente).
   - Cantidad: los 5 assets, 4-5 posiciones (uno puede quedar de reserva o rotar).

## Estado base
- v5 completa (81 checks): .banda-bg crossfade transform/opacity overlay+grain, player 382px, nota pineada fixed bottom-left z-65, reveal-banda punk:v1:playerRevealed, drag X/Y, track real oEmbed-predictivo, SFX WebAudio sistema con toggle, flechas punk laterales + continuar.
- Reglas de oro INTOCABLES: mus05, player nunca desmonta/reparenta, transform-only sin display:none del host, toBlob only, sin confirm(), suite nunca roja en ninguna frontera, est02 0 archivos imagen/audio en src/.
