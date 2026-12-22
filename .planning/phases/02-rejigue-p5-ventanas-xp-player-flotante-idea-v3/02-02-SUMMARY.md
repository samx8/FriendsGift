---
phase: 02-rejigue-p5-ventanas-xp-player-flotante-idea-v3
plan: 02
status: complete
started: 2026-12-22
completed: 2026-12-22
duration: ~8 min
commits: [6015a1f]
key-files:
  created: [src/styles/xp.css, src/styles/p5.css]
  modified: [index.html, src/main.js, src/views/slider.js]
requirements: [V3-XP, V3-P5]
---

# Plan 02-02 — Ventanas XP vendorizadas + capa P5

## What Was Built

**V3-XP**: `src/styles/xp.css` con el chrome de ventana vendorizado y scoped (`.punk-window/.punk-title-bar/.punk-title-bar-text/.punk-title-bar-controls/.punk-window-body`), bevel verbatim de 98.css, fondo `var(--punk-charcoal)` (desvío documentado: tema punk en vez de silver), glifos de controles como SVG data-URI en spans decorativos aria-hidden (no buttons sin función). **Las 6 vistas** del index.html envuelven su contenido en la ventana XP (title bar con el nombre del slide) — los stickers siguen flotando como hijos directos de la .view.

**V3-P5**: `src/styles/p5.css` con diagonales 115deg (estáticas), halftone radial-gradient, cortes clip-path en vistas 1-4, corte diagonal en las fotos, texto jagged con ~78 spans `.ch` PRE-ESCRITOS en los 6 h2 (aria-label en el h2 para AT), offsets estáticos por nth-child (transform-only, sin animación → reduced-motion safe por diseño), cursor punk data-URI (solo pointer:fine), wipe de 3 panes skewX disparado desde `slider.js show()` con reflow anti clase-zombi, y opt-out `prefers-reduced-motion` completo.

## Verification

- Suite tras T1: **51 ok · 10 pendientes · 0 fallas** (xp:windows verde)
- Suite tras T2: **53 ok · 8 pendientes · 0 fallas** (p5:style + p5:wipe verdes)
- `npm run validate` (build fresco): **53 ok · 8 pendientes · 0 fallas**
- mus05/nav01-07/aria/est03/nav06/mus07 — TODOS los checks existentes intactos

## Self-Check: PASSED

- key-files.created existen: src/styles/xp.css ✅, src/styles/p5.css ✅
- Commit 6015a1f ✅

## Deviations from Plan

**[Rule 1 - Bug] Comentarios `//` en CSS rompían el build de PostCSS** — Found during: Task 2 | Issue: los headers de xp.css/p5.css usaban comentarios `//` (inválidos en CSS — CssSyntaxError en vite build) | Fix: convertidos a `/* */` | Files: xp.css, p5.css | Verification: build fresco verde | Commit: (incluido en el commit de T2)

**[Rule 3 - Blocking] Check xp:windows atrapa strings en comentarios** — Found during: Task 1 | Issue: los comentarios del header contenían lasExtensiones prohibidas (".woff"/"@import" como TEXTO) y el count del contrato las cuenta | Fix: comentarios reescritos sin los tokens | Files: xp.css | Verification: xp:windows verde | Commit: 6015a1f

**Total deviations:** 2 auto-fixed (R1 + R3). **Impact:** ninguno — superficie/artefactos exactamente según contrato.

## Authentication Gates

None.

## Next Phase Readiness

Plan 02-03 puede añadir el handle de drag al player (el chrome .punk-* ya existe) y las reglas de transform del HOST.
