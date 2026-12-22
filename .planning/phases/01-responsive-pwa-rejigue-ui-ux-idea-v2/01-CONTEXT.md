# Phase 1: Responsive + PWA + rejigue UI/UX (idea v2) - Context

**Gathered:** 2026-12-22
**Status:** Ready for planning
**Source:** PRD Express Path (.planning/idea-v2.md)

<domain>
## Phase Boundary

Evolución del regalo punk v1.0 (SHIPPED, tag v1.0, 4 fases, suite Nyquist 38 checks verde) hacia v2:
responsive real móvil/tablet, tooling ampliado donde pague, PWA instalable (con modo file:// coexistente),
UI/UX con bordes/hovers/focus states en TODOS los componentes, embed de Spotify visible EXCLUSIVAMENTE en
su slider, reproductor personalizado vertical izquierdo (carátula + botones + metadata) y playlist default
ya conectada (no requiere acción, solo preservarla).

NO entra en esta fase: reescritura de framework (vanilla JS se mantiene), backend, cambiar la playlist
default, contenido nuevo de sliders/fotos (el usuario lo agrega después).

Requirement IDs de la fase (TODOS deben aparecer en `requirements` de algún PLAN):
- `V2-RESP` — Responsive móvil/tablet (layouts fluidos, media queries, tipografía escalable; player colapsado, tableros, grilla de notas y stickers se acomodan en pantallas chicas)
- `V2-TOOL` — Tooling ampliado donde aporte valor (ej: vite-plugin-pwa para la PWA). Herramienta donde paga; reescritura de framework NO
- `V2-PWA` — PWA instalable: manifest + service worker + cache offline + iconos punk. Constraint: SW NO funciona bajo file:// (doble click); sí bajo localhost/https. LEEME documenta los dos modos de entrega
- `V2-UIUX` — Bordes, hovers, focus states y micro-detalles en TODOS los componentes (botones, dots, photo-cards, note-cards, forms, overlay, gate, player); micro-interacciones solo transform/opacity (guard de performance existente); respetar reduced-motion
- `V2-EMBED` — El recuadro grande de Spotify se ve EXCLUSIVAMENTE en el slider de la playlist; en el resto de vistas se oculta (CSS only) y queda el reproductor compacto
- `V2-PLAYER` — Reproductor personalizado izquierdo: vertical, compacto, transparente, estética del sitio; foto del álbum (metadata de track_changed del IFrame API), botones verticales (play/pause, next, prev, volumen), nombre del track si entra, un click vuelve al slider de playlist
- `V2-PLST` — Playlist default ya conectada (`DEFAULT_PLAYLIST_URL` = 3ireYkOVjK08uKwmUKOo8p, commit 7f81daa): preservar comentario PEGÁ ACÁ y comportamiento; el receptor agregará más canciones después — no requiere acción más allá de no romperla

</domain>

<decisions>
## Implementation Decisions

Todo lo siguiente es decisión BLOQUEADA (viene del usuario vía PRD):

### Responsive (V2-RESP)
- La página debe adaptarse a móvil y tablet: layouts fluidos, media queries, tipografía escalable.
- El swipe táctil ya existe; lo que debe acomodarse en pantallas chicas: player colapsado, los tableros (grafiti/notas), la grilla de notas y los stickers.

### Tooling (V2-TOOL)
- Se permite tooling donde aporte valor (ejemplo del usuario: vite-plugin-pwa para la PWA).
- El researcher/planner decide con criterio: herramienta donde paga; reescritura de framework NO (vanilla JS + Vite se mantiene).

### PWA (V2-PWA)
- Versión instalable: manifest + service worker + cache offline + iconos punk.
- CONSTRAINT TÉCNICO bloqueado: los service workers NO funcionan bajo file:// (doble click); sí bajo localhost/https.
- El LEEME debe documentar los DOS modos de entrega: file:// para el regalo físico; PWA si se sirve/hostea.
- El embed de Spotify necesita red para el audio, pero el shell/activos deben cachearse.
- Tensión a resolver por el researcher: vite-plugin-singlefile inlinea TODO en dist/index.html; manifest/sw/icons son archivos separados. La decisión v1 (base './') y el build singlefile NO se descartan; la PWA debe coexistir con el modo file:// en la misma salida de build o con una variante documentada.

### UI/UX detallada (V2-UIUX)
- Bordes, hovers, focus states, micro-detalles en TODOS los componentes: botones, dots, photo-cards, note-cards, forms, overlay, gate, player.
- Lenguaje punk consistente (tokens var(--punk-*) y var(--font-*) de tokens.css, única fuente de verdad).
- Micro-interacciones SOLO transform/opacity (guard de performance existente); respetar reduced-motion.

### Embed solo en su slider (V2-EMBED)
- El recuadro grande de Spotify se ve EXCLUSIVAMENTE en el slider de la playlist.
- En el resto de las vistas se oculta con CSS only (misma técnica del contrato de colapso: clase + transform/opacity/pointer-events/visibility, JAMÁS display:none ni reparenting del elemento que contiene el iframe) y en su lugar queda el reproductor compacto.

### Reproductor personalizado izquierdo (V2-PLAYER)
- Vertical, compacto, transparente, con la estética del sitio; es la evolución del colapso actual.
- Muestra foto del álbum (metadata del evento track_changed del IFrame API), botones típicos en forma vertical (play/pause, next, prev, volumen) y nombre del track si entra.
- Un click vuelve al slider de playlist.
- El researcher DEBE verificar la superficie exacta de la IFrame API (eventos play/pause/track_changed con metadata, métodos next/prev/volume del controller) antes de planificar.

### Playlist default (V2-PLST)
- Ya conectada: `DEFAULT_PLAYLIST_URL` en src/config.js línea 6 = https://open.spotify.com/playlist/3ireYkOVjK08uKwmUKOo8p (commit 7f81daa), con comentario PEGÁ ACÁ intacto.
- No requiere acción más allá de preservarla intacta (el usuario agregará más canciones después).

### Reglas de oro (Estado base — BLOQUEADAS, la suite ya las audita)
- **mus05**: 0 ocurrencias de innerHTML / appendChild / removeChild / import( / destroy en src/.
- **Player persistente en capa raíz**: nunca se desmonta ni reparenta (un solo createController, jamás destroy/remount; colapso/ocultamiento SOLO con clase CSS, jamás display:none del host del iframe).
- **toBlob only**: exportaciones de canvas únicamente vía toBlob (0 drawImage sobre src/ según auditoría v1; mantener guard).
- **Sin confirm() nativo**: cero confirm() en el código (usar el overlay punk existente).
- **Suite nunca roja en ninguna frontera de tarea**: scripts/validate.mjs (38 checks) debe estar verde al final de CADA tarea/plan; checks nuevos entran PENDING (needsFiles-gated) y se marcan completos solo con la suite en verde (patrón anti false-completion de v1).

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Contrato del proyecto y decisiones acumuladas
- `.planning/idea-v2.md` — PRD fuente: los 7 requerimientos v2 + Estado base (reglas de oro)
- `.planning/PROJECT.md` — core value, requisitos v1 shipped (34/34), decisiones R1-R3, out-of-scope
- `.planning/STATE.md` — decisiones acumuladas por fase (contrato de colapso `.is-collapsed`, boot de fase, tokens.css como única fuente de verdad, toBlob, mus05, needsFiles-gating, anti false-completion)
- `.planning/ROADMAP.md` — sección "### Phase 1: Responsive + PWA + rejigue UI/UX (idea v2)" (goal de la fase)

### Código existente que la fase evoluciona (NO reescribir)
- `src/player/playerLayer.js` — capa raíz del player (nunca desmonta/reparenta; setup() con options.uri)
- `src/player/collapse.js` — colapso actual que el reproductor custom izquierdo evoluciona (una clase `.is-collapsed` + persistencia punk:v1:player)
- `src/views/slider.js` — slide Spotify, revealPlayer derivado del DOM, trigger del reveal
- `src/styles/tokens.css` — única fuente de verdad de color/fuente (todas las nuevas reglas usan var(--punk-*)/var(--font-*))
- `src/config.js` — DEFAULT_PLAYLIST_URL línea 6 (preservar) + DEFAULT_PHOTOS con PEGÁ ACÁ
- `src/main.js` — orden de boot (storage → player → initCollapse → initViews → initGate) y cascada de imports CSS (stickers.css es la ÚLTIMA capa)

### Suite y build (contrato de verificación)
- `scripts/validate.mjs` — suite Nyquist 38 checks: DEBE estar verde en cada frontera de tarea; checks nuevos needsFiles-gated
- `vite.config.js` — base './' + vite-plugin-singlefile (la PWA debe coexistir con este build)
- `package.json` — scripts npm (validate = vite build && node scripts/validate.mjs)

### Entrega y documentación
- `public/LEEME.md` — LEEME del regalo que viaja a dist/: v2 agrega documentación de los DOS modos de entrega (file:// y PWA hosteada) sin romper los needles existentes del contrato readme:gift
- `.planning/milestones/v1.0-REQUIREMENTS.md` — trazabilidad v1 (referencia de IDs y patrón mark-complete)
- `.planning/milestones/v1.0-ROADMAP.md` — roadmap archivado v1.0 (contexto R1-R3)

</canonical_refs>

<specifics>
## Specific Ideas

- El reproductor compacto izquierdo reemplaza funcionalmente al colapso actual ("es la evolución del colapso actual"): el revealPlayer del slider debe seguir funcionando, pero la presencia del player en vistas no-slider ahora muestra el reproductor compacto (con carátula/botones), no el recuadro grande.
- La foto del álbum viene de la metadata del evento de la IFrame API — si la API no expone artwork confiable, el researcher debe documentar el fallback (carátula placeholder punk) antes de planificar.
- Iconos PWA "punk": generados como assets simples coherentes con la estética rojo/negro (no imágenes externas).
- El audio del embed necesita red SIEMPRE: el cache offline cubre shell/activos, no el streaming de Spotify (documentarlo honestamente en el LEEME).

</specifics>

<deferred>
## Deferred Ideas

- Agregar más canciones a la playlist default — lo hará el usuario después (no requiere acción).
- Subida a producción/dominio/hosting real — fuera de alcance (la PWA se documenta para quien hostee).
- Contenido nuevo de sliders/fotos — el usuario lo aporta (placeholders actuales intactos).

</deferred>

---

*Phase: 01-responsive-pwa-rejigue-ui-ux-idea-v2*
*Context gathered: 2026-12-22 via PRD Express Path*
