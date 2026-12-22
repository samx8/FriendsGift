# Idea v3: Rejigue P5 + Ventanas XP + Player Flotante (post v2)

## Referencias (descargadas, leer offline)
- .planning/references/p5-portfolio/ — portafolio Persona 5 (index.html + css/style.css + js/): estudiar su lenguaje UI/UX (menus agresivos, cursors custom, diagonales, sfx, transiciones)
- .planning/references/calzonie/ — sitio neocities con ventanas estilo Windows retro: home.html + 98.css (la libreria que usa) + fonts.css. NOTA: existe XP.css (variante de 98.css especifica para Windows XP) — candidato concreto de herramienta para las ventanas.

## Requerimientos del usuario (22/12 tarde)

1. INSPIRACION P5: inspirarse en la UI/UX del repo p5-portfolio para el look general del sitio (es un regalo punk-P5 ya: llevar el lenguaje P5 mas lejos — diagonales, estrellas, cortes agresivos, texto jagged, cursors).
2. VENTANAS XP PARA LOS SLIDERS: cada slider (o el contenido de los sliders) presentado como ventana de Windows XP (title bar, botones, borde 3D, look retro) — ver calzonie/98.css/XP.css como referencia de estilo.
3. PLAYER FLOTANTE EN VENTANA XP: el reproductor personalizado debe vivir en una de estas ventanas XP y ser ARRASTRABLE por toda la pantalla (drag con pointer events; guardar posicion en localStorage).
4. PLAYER - MEJORAS:
   a. Enfocarse solo en la cancion que esta sonando (track actual prominente: nombre, artista, caratula).
   b. Botones de adelantar/atrasar (seek +/-). CONSTRAINT: el researcher v2 verifico que la IFrame API NO tiene track_changed/next/prev/volume; SI se sabe que playback_update da position/duration. Verificar contra la fuente real si existe seek()/seekBackwards/seekForward. Si no hay seek nativo, documentar honestamente y evaluar alternativas (o no, segun API).
   c. Boton de aleatorio (shuffle). CONSTRAINT: la IFrame API no expone shuffle ni la lista de tracks de la playlist. Verificar alternativas reales (no existen OAuth-free) — si es imposible sin Web API+OAuth, proponer alternativa honesta (ej: pseudo-random via loadUri de tracks si se tienen URIs; o marcar como no-factible y documentar).
5. SLIDER BANDA SONORA: debajo del embed, mostrar la playlist activa (nombre + caratula via oEmbed) y ADEMAS las playlists GUARDADAS (punk:v1:playlists saved[]) como items clickeables para cambiar entre ellas. CONSTRAINT: la lista track-por-track NO es posible sin Web API+OAuth (verificado v2) — el "listado" realista es: playlist activa + guardadas como cards/botones.

## Estado base
- Fase v2 completa (48 checks verdes): responsive, PWA (vite-plugin-pwa 2.0 + singlefile), uiux.css, playerCard con .embed-hidden CSS-only, playlist default 3ireYkOVjK08uKwmUKOo8p conectada + fix de migracion de default (4c4fac7).
- Reglas de oro INTOCABLES: mus05 (0 innerHTML/appendChild/removeChild/import(/destroy en src), player en capa raiz nunca desmonta/reparenta (el drag es CSS transform sobre el host, JAMAS reparent), toBlob only, sin confirm() nativo, suite nunca roja en ninguna frontera.
- Drag del player: mover el HOST con transform: translate() y guardar {x,y} en localStorage punk:v1:*; clamping a viewport; el embed no se recrea al arrastrar.
- XP.css/98.css como dependencia: evaluar integracion (CSS importado/scoped para no colisionar con tokens punk existentes — posiblemente solo sus clases .window/.title-bar dentro del player y sliders).
