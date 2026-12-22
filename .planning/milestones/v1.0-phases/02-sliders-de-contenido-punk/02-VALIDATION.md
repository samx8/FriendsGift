---
phase: 2
slug: sliders-de-contenido-punk
status: complete
nyquist_compliant: true
wave_0_complete: true
created: 2026-12-21
---

# Phase 2 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.
> Fuente: `02-RESEARCH.md` → `## Validation Architecture`. Se EXTIENDE la infraestructura existente (`scripts/validate.mjs`, patrón Phase 1: checks estáticos + unit de módulos puros) — cero frameworks de test nuevos.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Script propio `scripts/validate.mjs` (Node ≥ 20, `node:assert`) + `vite build` — SIN dependencias nuevas |
| **Config file** | ninguno (script plano, igual que Phase 1) |
| **Quick run command** | `node scripts/validate.mjs` (chequeos estáticos + unit sliderCore, < 5s) |
| **Full suite command** | `npm run validate` (= `vite build` + script, < 30s) |
| **Estimated runtime** | ~5s quick / ~30s full |

---

## Sampling Rate

- **After every task commit:** Run `node scripts/validate.mjs` (< 5s — invariantes + unit sliderCore)
- **After every plan wave:** Run `npm run validate` (build + checks sobre dist, < 30s)
- **Before `/gsd-verify-work`:** Full suite must be green **+ checklist manual de navegador** (5 criterios de éxito del ROADMAP uno a uno + test de humo de audio con las 5 vistas)
- **Max feedback latency:** 30 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| (W0) extender validate.mjs: AGREGAR checks `nav02:dots`, `nav03:keyboard`, `nav04:swipe`, `nav05:transition`, `nav06:fonts-slides`, `nav07:photos`, `aria:carousel` (setInterval===0) + unit sliderCore — todos needsFiles-gated → ⏭ PENDING (el swap `views:placeholder`→`views:slider` NO es de este plan: ocurre en la plan 02, ver abajo) | 01 | 0 | infra | script | `node scripts/validate.mjs` | ❌ W0 | ⬜ pending |
| (W0) `src/views/sliderCore.js` módulo puro (nextIndex/classifySwipe/isTypingTarget) | 01 | 0 | NAV-02/03/04 | unit (pura) | validate.mjs: asserts nextIndex circular, classifySwipe (dx=49→null, dx=50→'prev', dx=-50→'next', dy dominante→null), isTypingTarget (INPUT/TEXTAREA/CANVAS→true, BUTTON→false) | ❌ W0 | ⬜ pending |
| (W0) `src/config.js` + `DEFAULT_PHOTOS` (data-URI SVG + captions, comentario ⚠ PEGÁ ACÁ) | 01 | 0 | NAV-07 | static-grep | grep `DEFAULT_PHOTOS` + `PEGÁ ACÁ` | ❌ W0 | ⬜ pending |
| (t) HTML 5 vistas + ARIA APG + dots + swap `views:placeholder`→`views:slider` EN LA MISMA TAREA | 02 | 1 | NAV-01/02 + ARIA | static-grep | `views:slider` (5 secciones, slider.js, dots), `aria:carousel` (aria-roledescription ×5, aria-live=polite, role=group, setInterval===0 en src/) | ❌ W0 | ⬜ pending |
| (t) slider.js wiring (teclado guard + swipe pointer events) | 02 | 1 | NAV-03/04 | static-grep + unit | `nav03:keyboard` (keydown/ArrowLeft/ArrowRight + activeElement+isTypingTarget), `nav04:swipe` (pointerdown/up/cancel + touch-action en slides.css) | ❌ W0 | ⬜ pending |
| (t) transición glitch + fuentes por slide + carrusel fotos (checks anclados W0; pasan a ✅ con slides.css de la plan 03) | 02→03 | 1→2 | NAV-05/06/07 | static-grep | `nav05:transition` (keyframes + steps(), sin `transition: all`), `nav06:fonts-slides` (var(--font-gd)/var(--font-p5)/3er token por data-view, lorem en vistas 1-3), `nav07:photos` (scroll-snap-type + figcaption + loading="lazy" + width/height) | ❌ W0 | ⬜ pending |
| (t) revealPlayer() en collapse.js + slide Spotify | 02 | 1 | (R1-R3) | static-grep + manual | mus05/mus06 SIN modificaciones siguen verdes; reveal mínimo (classList+save); manual: entrar al slide 5 → player revelado, audio intacto | ❌ W0 | ⬜ pending |
| (build) dist singlefile sobrevive | 02 | 1 | (Criterio general) | build | `build:dist` existente en verde (5 vistas + ARIA sobreviven el inlineado) | ✅ existe | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

**Nota crítica de proceso (must-have de tarea):** el check `views:placeholder` ACTUAL se REEMPLAZA por `views:slider` en la MISMA tarea que reemplaza el HTML. Nunca dejar la suite roja entre tareas; jamás debilitar los otros 12 checks (mus02-07, est01/02/0456, build:dist quedan INTACTOS).

---

## Wave 0 Requirements

- [ ] `scripts/validate.mjs` — reemplazo de `views:placeholder` por `views:slider` + 7 checks nuevos + unit sliderCore (con skip PENDING hasta que existan los artefactos, patrón Phase 1)
- [ ] `src/views/sliderCore.js` — módulo puro (tests RED en validate.mjs desde Wave 0)
- [ ] `src/config.js` — `DEFAULT_PHOTOS` (constantes data-URI + captions) con comentario ⚠ PEGÁ ACÁ
- [ ] Framework install: NINGUNO — infraestructura existente, solo se extiende

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| El glitch SE VE punk (no como bug) | NAV-05 | Sensorial | Recorrer slides: transición = corte seco + jitter steps(), visible NO-fade |
| Swipe real en dispositivo táctil | NAV-04 | Gesto físico | Swipe horizontal ~50px cambia slide; swipe vertical no |
| Teclado no roba foco al input de playlist | NAV-03 | Comportamiento en navegador | Foco en input → flechas NO cambian slide; foco fuera → sí |
| Test de humo MUS-05 con navegación real | MUS-05 (re-validación) | Audio en navegador real | play → recorrer las 5 vistas (incluida Spotify con reveal) → audio ininterrumpido + UN solo iframe en DevTools |
| Dots saltan directo + estética punk | NAV-01/02 | Visual/click real | Click en dot 4 → salta directo; dots/contador con look punk |
| Fotos offline + captions zine + snap | NAV-07 | Visual | Placeholders SVG visibles sin red; captions legibles; strip con scroll-snap |
| (Heredado Phase 1) doble click file:// + audio real | (Criterio #1 P1) | Dispositivo real | 01-04-UAT.md sigue pendiente de recorrido |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references
- [x] No watch-mode flags
- [x] Feedback latency < 30s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** approved 2026-12-21 (suite 21/21 verde doble vía; QA exploratorio 43/43; verificación manual deferida a 02-03-UAT.md)
