# Idea v2: Responsive + PWA + Rejigue UI/UX (post v1.0, milestone siguiente)

## Requerimientos del usuario (22/12)

1. RESPONSIVE: la pagina debe adaptarse a movil y tablet (layouts fluidos, media queries, tipografia escalable, swipe tactil ya existe; el player colapsado, los tableros, la grilla de notas y los stickers deben acomodarse en pantallas chicas).
2. MAS HERRAMIENTAS PERMITIDAS: el usuario no quiere limitarse a HTML/CSS/JS basicos; puede incorporarse tooling donde aporte valor (ej: vite-plugin-pwa para la PWA). El researcher/planner decide con criterio: herramienta donde paga, reescritura de framework NO si no aporta.
3. PWA: version instalable (manifest + service worker + cache offline + iconos punk). CONSTRAINT TECNICO: los service workers NO funcionan bajo file:// (doble click); si bajo localhost/https. El LEEME debe documentar los dos modos de entrega (file:// para el regalo fisico; PWA si se sirve/hostea). El embed de Spotify necesita red para el audio, pero el shell/activos deben cachearse.
4. UI/UX MAS DETALLADA: bordes, hovers, focus states, micro-detalles en TODOS los componentes (botones, dots, photo-cards, note-cards, forms, overlay, gate, player). Lenguaje punk consistente; micro-interacciones solo transform/opacity (guard de performance existente); respetar reduced-motion.
5. EMBED SOLO EN SU SLIDER: el recuadro grande de Spotify debe verse EXCLUSIVAMENTE en el slider de la playlist. En el resto de las vistas debe ocultarse (CSS only, JAMAS desmontar ni reparentar — invariant mus05) y en su lugar queda el reproductor compacto.
6. REPRODUCTOR PERSONALIZADO IZQUIERDO: vertical, compacto, transparente, con la estetica del sitio; muestra foto del album (metadata de track_changed del IFrame API), botones tipicos en forma vertical (play/pause, next, prev, volumen) y nombre del track si entra; un click puede volver al slider de playlist. Es la evolucion del colapso actual. El IFrame API expone eventos (play/pause/track_changed con metadata) — el researcher debe verificar la superficie exacta de la API.
7. PLAYLIST DEFAULT: ya conectada (3ireYkOVjK08uKwmUKOo8p, commit 7f81daa). El usuario agregara mas canciones despues — no requiere accion.

## Estado base
- Milestone v1.0 SHIPPED (tag v1.0): 4 fases completas, 38 checks verdes, suite Nyquist como contrato.
- Stack: vanilla JS + Vite 8.4.5 + vite-plugin-singlefile. Dev server corriendo en localhost:5173.
- Reglas de oro a respetar: mus05 (0 innerHTML/appendChild/removeChild/import(/destroy en src), player en capa raiz nunca desmonta/reparenta, toBlob only, sin confirm() nativo, suite nunca roja en ninguna frontera de tarea.
