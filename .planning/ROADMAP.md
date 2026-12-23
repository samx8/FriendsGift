# Roadmap: Pagina Web Punk 2000s — Regalo de Navidad

## Milestones

- ✅ **v1.0 Regalo de Navidad** — Phases 1-4 (shipped 2026-12-22) — ver `.planning/milestones/v1.0-ROADMAP.md`

## Phases

<details>
<summary>✅ v1.0 Regalo de Navidad (Phases 1-4) — SHIPPED 2026-12-22</summary>

- [x] Phase 1: Fundaciones Punk — Shell SPA + Audio Persistente (4/4 plans) — completed 2026-12-21
- [x] Phase 2: Sliders de Contenido Punk (3/3 plans) — completed 2026-12-21
- [x] Phase 3: Tableros — Grafiti + Notas (3/3 plans) — completed 2026-12-22
- [x] Phase 4: Pulido Punk + Entrega (3/3 plans) — completed 2026-12-22

**13/13 plans · 34/34 requisitos v1 · suite Nyquist 38 checks en verde**

</details>

## Progress

**Execution Order:** Fases en orden numérico 1 → 2 → 3 → 4. Milestone v1.0 SHIPPED.

| Phase | Milestone | Plans Complete | Status | Completed |
|-------|-----------|----------------|--------|-----------|
| 1. Fundaciones Punk — Shell SPA + Audio Persistente | v1.0 | Complete    | 2026-12-22 | 2026-12-21 |
| 2. Sliders de Contenido Punk | v1.0 | Complete    | 2026-12-22 | 2026-12-21 |
| 3. Tableros — Grafiti + Notas | v1.0 | 3/3 | Complete | 2026-12-22 |
| 4. Pulido Punk + Entrega | v1.0 | Complete    | 2026-12-23 | 2026-12-22 |

**Milestone activo (post-v1.0):**

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 01. Responsive + PWA + rejigue UI/UX (idea v2) | 5/5 | Complete   | 2026-12-22 |

### Phase 01: Responsive + PWA + rejigue UI/UX (idea v2)

**Goal:** Evolucionar el regalo punk v1.0 a v2: responsive móvil/tablet, PWA instalable coexistiendo con el modo file:// (LEEME documenta ambos), UI/UX con bordes/hovers/focus en todos los componentes, embed de Spotify visible SOLO en su slider (CSS only), reproductor personalizado vertical izquierdo con carátula/botones/metadata (superficie REAL de la IFrame API), playlist default preservada — suite Nyquist siempre verde y reglas de oro intactas (mus05, player en capa raíz, toBlob, sin confirm()).
**Requirements**: V2-RESP, V2-TOOL, V2-PWA, V2-UIUX, V2-EMBED, V2-PLAYER, V2-PLST
**Depends on:** None (apertura del milestone post-v1.0)
**Plans:** 5/5 plans complete

Plans:
- [x] 01-01-PLAN.md — Wave 0: contrato Nyquist v2 (10 checks PENDING needsFiles-gated + mus02:config extendido con el ID de la playlist + allowlist PWA en build:dist) — suite 38 ok · 10 pendientes · 0 fallas
- [x] 01-02-PLAN.md — PWA instalable coexistiendo con file:// (iconos punk por script zero-dep + tarea atómica del plugin: npm install + vite.config + swRegister.js con guard file:// + LEEME dos modos de entrega)
- [x] 01-03-PLAN.md — Reproductor compacto izquierdo + embed solo en su slider (trackMeta.js oEmbed + playerCard.js con la superficie REAL de la API + slots estáticos + toggle simétrico .embed-hidden) — suite 46 ok · 2 pendientes · 0 fallas
- [x] 01-04-PLAN.md - Responsive móvil/tablet (responsive.css: breakpoint ≤768px + stickers ≤480px + note-grid 2 col ≥768px; canvas touch-action INTOCABLE)
- [x] 01-05-PLAN.md - UI/UX polish transversal (uiux.css: focus-visible + hovers transform/opacity + reduced-motion) + verificación final 48·0·0 ×2 + checkpoint

### Phase 2: Rejigue P5 + ventanas XP + player flotante (idea v3)

**Goal:** Evolucionar el regalo punk v2 a v3: lenguaje UI/UX Persona 5 (diagonales, estrellas, cortes agresivos, texto jagged, cursors, wipe), sliders presentados como ventanas Windows XP (chrome vendorizado scoped, cero fuentes externas), reproductor flotante en ventana XP ARRASTRABLE con posición persistida (transform sobre el HOST, iframe jamás recreado), mejoras del player (foco en el track actual, seek ±10s con controller.seek verificado, shuffle real vía sync en build del embed público → JSON → loadEntity, barra de progreso real) y slider banda sonora con playlist activa + guardadas como cards clickeables — suite Nyquist jamás roja y reglas de oro intactas (mus05, player en capa raíz, toBlob, sin confirm()).
**Requirements**: V3-P5, V3-XP, V3-DRAG, V3-PLAYER, V3-SYNC, V3-BANDA
**Depends on:** Phase 1
**Plans:** 5/5 plans complete

Plans:
- [ ] 02-01-PLAN.md — Wave 0: contrato Nyquist v3 (13 checks PENDING needsFiles-gated) + sync prebuild shuffle (scripts/sync-tracks.mjs + package.json prebuild + src/data/playlist-tracks.json cache) — suite 50·11·0
- [ ] 02-02-PLAN.md — Ventanas XP vendorizadas (xp.css scoped, bevel verbatim 98.css) + capa P5 (p5.css: diagonales/estrellas/cortes/jagged .ch estáticos/cursors/wipe con reduced-motion) + chrome estático en index.html + trigger wipe en slider.js
- [ ] 02-03-PLAN.md — Player flotante arrastrable (drag.js: coercePos/clampPos unit + pointer capture + umbral click-vs-drag + persist punk:v1:playerPos + clamp boot/drag/resize; title-bar handle XP; transform del HOST)
- [ ] 02-04-PLAN.md — Mejoras del player (seekCore.js unit + card XP: foco track actual, seek ±10s con clamp y fallback restart, aleatorio loadEntity sobre el JSON del sync, barra de progreso scaleX desde playback_update)
- [ ] 02-05-PLAN.md — Banda sonora (banda.js: activa oEmbed + guardadas clickeables con cap 8, slots estáticos) + verificación doble 61·0·0 ×2 + sweep reglas de oro + LEEME v3 + checkpoint UAT

### Phase 3: Layout full-screen + player chico con track real + navegacion flechas SFX + stickers sin overlap (idea v4)

**Goal:** Evolucionar el regalo punk v3 a v4: sliders que aprovechan el viewport completo (menos contenido encogido al centro), fix del drag del player flotante para mover en X E Y (investigar clamp/delta de drag.js), pasada de pulido UI/UX general, player más chico (compacto estilo ventana XP), player que muestra SIEMPRE el track actual (nombre+carátula vía oEmbed por track: boot=track[0] de la lista de IDs del shuffle-sync, shuffle=track conocido de cada loadUri; si el bridge real trae metadata de track en playback_started/playback_update, usarla), navegación nueva sin prev/next: flechas punk FIJAS a los lados de la pantalla (left/right) + SFX sintetizado (WebAudio o data-URI, solo post-gate) + botón "continuar →" al final de cada texto, player OCULTO hasta que arranca la música post-gate (embed grande sigue con regla .embed-hidden), stickers reposicionados que jamás tapan texto legible — suite Nyquist jamás roja y reglas de oro intactas (mus05, player en capa raíz sin desmontar/reparentar, toBlob only, sin confirm(), est02:textures 0 archivos de imagen en src/).
**Requirements**: V4-FULL, V4-DRAG, V4-UIUX, V4-SIZE, V4-TRACK, V4-NAV, V4-HIDE, V4-STICK
**Depends on:** Phase 2
**Plans:** 5 plans

Plans:
- [ ] 03-01-PLAN.md — Wave 0: contrato Nyquist v4 (10 checks: 9 PENDING needsFiles-gated sobre artefactos de 03-02..03-04 + v4sfx:unit GREEN) + sfxCore.js puro (núcleo del SFX) — suite 62·9·0
- [ ] 03-02-PLAN.md — Player V4 (drag X e Y: rect = ventana real .player-panel vía playerV4.js puro; track SIEMPRE real: boot track[0] + shuffle id conocido vía oEmbed; player chico: cover 64 + scale .8 en estado card; oculto post-gate is-boot-hidden) — V4-DRAG/SIZE/TRACK/HIDE
- [ ] 03-03-PLAN.md — Navegación V4 (QUITAR prev/next; flechas punk fijas left/right fuera del contenedor de swipe; continuar → ×5; sfx.js WebAudio LAZY post-gate + toggle punk:v1:sfx) — V4-NAV — paralelo con 03-02 (0 overlap de archivos)
- [ ] 03-04-PLAN.md — Layout full-screen + jerarquía clamp + stickers sin overlap (v4.css última capa: margen 440 destrabado salvo banda sonora view-embedded, st-pos-bl/br al borde inferior) — V4-FULL/UIUX/STICK
- [ ] 03-05-PLAN.md — Cierre: verificación doble 71·0·0 ×2 + sweep reglas de oro + LEEME v4 + checkpoint UAT (pending-human-device-test)

### Phase 4: Player proporcionado + nota musical fija + backgrounds de banda por slider (idea v5)

**Goal:** Evolucionar el regalo punk v4 a v5 (4 items de .planning/idea-v5.md): V5-PROP rehacer la geometria del panel del player (proporciones/internas consistentes: caratula cuadrada, texto sin overflow, botones alineados; compacto per v4), V5-NOTE boton nota musical PINEADO FIJO en esquina inferior izquierda (siempre accesible, no flota con el drag), V5-BG background que cambia entre sliders con crossfade usando caratulas de banda CON DATOS VERIFICADOS EN VIVO (Dookie URL exacta confirmada 200, PERSONA5 OST via oEmbed del album 4pJT0WKggr4xk149X8A6KC, OK Computer via track 10nyNJ6zNy2YVYLrcwLccB, extras de la playlist propia del usuario; constraint CDN: solo URLs exactas 300px de image-cdn-ak.spotifycdn.com — la variante hi-res da 404; overlay oscuro + grain como estetica decidida, fallback offline a texturas punk), capa alineada a la vista activa, crossfade transform/opacity — V5-STICK es FUTURO anotado NO en esta fase. Suite Nyquist jamas roja y reglas de oro intactas (mus05, player en capa raiz nunca desmonta/reparenta, transform-only sin display:none del host, toBlob only, sin confirm(), est02 0 archivos de imagen/audio en src/ — los covers van como URLs remotas en config/CSS, NO archivos).
**Requirements**: V5-PROP, V5-NOTE, V5-BG
**Depends on:** Phase 3
**Plans:** 5/5 plans complete

Plans:
- [x] 04-01-PLAN.md — Wave 0: contrato Nyquist v5 (7 checks: 6 PENDING needsFiles-gated + v5bg:unit GREEN) + bgCore.js puro (mapeo vista→cover, vista5=null canvas neutro) + v4hide actualizado a selector hermano — suite 75·6·0
- [x] 04-02-PLAN.md — V5-PROP geometría del panel (382px exacto = embed 352+30 chrome, internos 336px, cover cuadrada 64, botones nowrap centrados; contratos v4size intactos) — paralelo con 04-03 (0 overlap de archivos)
- [x] 04-03-PLAN.md — V5-NOTE nota musical pineada (♪ hermana del aside en HTML estático + v5.css última capa: fixed bottom-left z-65 44px + selector hermano is-boot-hidden) — paralelo con 04-02
- [x] 04-04-PLAN.md — V5-BG background crossfade (capa .banda-bg fixed z-1 + 5 paneles estáticos + URLs re-verificadas con curl por el executor + bg.js class-only + slider.js disparo único; vista5 neutra, fallback offline) — cierra el contrato 81·0·0
- [x] 04-05-PLAN.md — Cierre: limpieza regla muerta + sweep reglas de oro + LEEME v5 + doble corrida 81·0·0 ×2 + checkpoint UAT (pending-human-device-test)

### Phase 5: Fondos locales propios + stickers interactivos de personajes (idea v6)

**Goal:** Evolucionar el regalo punk v5 a v6 (2 requerimientos de .planning/idea-v6.md): V6-BG-LOCAL reemplaza las URLs remotas de Spotify CDN de la capa .banda-bg por los archivos LOCALES YA PREPARADOS en public/img/bg/ (commit 3858ab3 — mapeo por vista: vista1=dookie, vista2=persona5, vista3=ok-computer, vista4 fotos=the-bends, vista5 tableros=SIN imagen canvas neutro vigente, vista6 banda=in-rainbows; alternates american-idiot y mcr sin wire; beneficio offline bajo file:// que los CDN remotos no dan; PWA: public/img completo en el precache globPatterns jpg+webp para offline total; constraint est02:textures cuenta src/ — los archivos viven en public/, el invariant sigue en 0), y V6-STICK stickers INTERACTIVOS en los bordes de la pantalla con los 5 assets YA PREPARADOS en public/img/stickers/ (interacción hover wiggle transform-only + click SFX WebAudio del sistema existente + glitch; die-cut CSS para chico-gafas.png de fondo blanco opaco — borde blanco 3px + radius + sombra + rotación; z-index 40 debajo del player z-65 y de las flechas z-60, encima del contenido; responsive <768px esconde los 2 más grandes y reduce el resto; reduced-motion sin animaciones; NUNCA sobre texto legible — lección v4-stick). Suite Nyquist jamás roja en ninguna frontera y reglas de oro intactas (mus05, player en capa raíz nunca desmonta/reparenta, transform-only sin display:none del host, toBlob only, sin confirm(), est02 0 archivos imagen/audio en src/ — los assets viven en public/).
**Requirements**: V6-BG-LOCAL, V6-STICK
**Depends on:** Phase 4
**Plans:** 5 plans

Plans:
- [ ] 05-01-PLAN.md — Wave 0: contrato Nyquist v6 (3 checks: v6stkv:unit GREEN + v6stkv:layer/v6stkv:wire PENDING needsFiles-gated) + stickerCore.js puro (registro congelado de los 5 stickers: id/clase/src/pos/dieCut + ocultos móvil + z capa) — suite 82·2·0
- [ ] 05-02-PLAN.md — V6-BG-LOCAL swap atómico de los 5 fondos (v5.css remotos → locales img/bg/*.jpg, mapeo LOCKED vista6=in-rainbows) + v5bg:urls cuerpo nuevo EN LA MISMA tarea + precache PWA public/img (globPatterns jpg+webp atómico con pwa:manifest-config + pwa:dist-artifacts) + dist fresco commiteado — suite 82·2·0
- [ ] 05-03-PLAN.md — V6-STICK parte 1: 5 slots estáticos en index.html (capa .stkv-layer tras la ♪, clases EXACTAS del registro) + v6.css última capa (z-40, contenedor no-clickeable, die-cut, wiggle/glitch compositables, responsive, reduced-motion) — suite 83·1·0
- [ ] 05-04-PLAN.md — V6-STICK parte 2: wiring stickers.js (initStkv class-only: click → dispararSfx sistema + is-glitch limpiada en animationend) + main.js (import v6.css última capa + boot) — cierra el contrato 84·0·0
- [ ] 05-05-PLAN.md — Cierre: sweep reglas de oro v6 (incluye image-cdn-/includeAssets/z-40) + LEEME v6 + doble corrida 84·0·0 ×2 + checkpoint UAT (pending-human-device-test)

---
*Roadmap reorganized after milestone v1.0 shipped 2026-12-22 — full v1.0 roadmap archived in `.planning/milestones/v1.0-ROADMAP.md`*
