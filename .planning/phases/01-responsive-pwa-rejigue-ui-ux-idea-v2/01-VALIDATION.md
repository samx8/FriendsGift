---
phase: 1
slug: responsive-pwa-rejigue-ui-ux-idea-v2
status: complete
nyquist_compliant: true
wave_0_complete: true
created: 2026-12-22
---

# Phase 1 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.
> Fuente: `01-RESEARCH.md` → sección `## Validation Architecture` (Nyquist para sitio estático vanilla: chequeos estáticos automatizables + unit pura + checklist manual de navegador; sin frameworks de test — la suite sigue zero-dep).

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Script propio `scripts/validate.mjs` (Node ≥ 20, `node:assert`) + `vite build` — cero dependencias de test nuevas (vite-plugin-pwa es devDep de build, no del runtime de la suite) |
| **Config file** | ninguno (script único; gates via needsFiles del helper `check()`) |
| **Quick run command** | `node scripts/validate.mjs` (< 5s — invariantes grep + unit trackMeta) |
| **Full suite command** | `npm run validate` (= `vite build && node scripts/validate.mjs`, < 30s — build PRIMERO para que los checks del dist validen output fresco) |
| **Estimated runtime** | ~5s quick / ~30s full |

---

## Sampling Rate

- **After every task commit:** Run `node scripts/validate.mjs` (< 5s — la suite JAMÁS se ve roja en ninguna frontera de tarea; checks nuevos nacen PENDING needsFiles-gated)
- **After every plan wave:** Run `npm run validate` (incluye `vite build` + chequeos del dist, < 30s)
- **Before `/gsd-verify-work`:** Full suite must be green (38+N ok · 0 pendientes · 0 fallas) **+ checklist manual de navegador** (responsive en viewport chico, PWA instalable bajo http(s) local, reproductor custom con audio real)
- **Max feedback latency:** 30 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| (Wave 0) checks nuevos PENDING gates: responsive.css / uiux.css / swRegister.js / trackMeta.js / playerCard.js / public/pwa-192.png | 01 | 0 | V2-RESP/TOOL/PWA/UIUX/EMBED/PLAYER | static-grep (needsFiles) | `node scripts/validate.mjs` → `38+N ok · N pendientes · 0 fallas` | ❌ W0 | ⬜ pending |
| (Wave 0) extensión mus02:config (ID exacto playlist 3ireYkOVjK08uKwmUKOo8p) + allowlist build:dist (sw.js/workbox) | 01 | 0 | V2-PLST / V2-TOOL | static-grep (count NEUTRO, pasa HOY) | `node scripts/validate.mjs` | ✅ | ⬜ pending |
| (t) plugin PWA en UNA tarea: npm i -D vite-plugin-pwa + vite.config.js (injectRegister null + manual) + swRegister.js con guard file:// + build:dist allowlist | 0X | X | V2-PWA | build+grep | `npm run validate` → dist/sw.js + manifest.webmanifest + link relativo; `pwa:file-guard` ✅ (0 register sin guard) | ❌ W0 | ⬜ pending |
| (t) manifest punk + iconos public/pwa-192/512.png | 0X | X | V2-PWA | static grep | `pwa:manifest-config` + `pwa:icons` ✅ (name/theme_color/display/icons) | ❌ W0 | ⬜ pending |
| (t) responsive.css: media queries + override margin-left 440px + embed fluido + stickers/note-grid | 0X | X | V2-RESP | static grep + manual | `resp:responsive` ✅; manual: viewport 375px/768px sin overflow | ❌ W0 | ⬜ pending |
| (t) uiux.css: :focus-visible en nav/form/toggle/overlay/gate, 0 hex nuevos, keyframes solo transform/opacity, reduced-motion | 0X | X | V2-UIUX | static grep | `uiux:polish` ✅ | ❌ W0 | ⬜ pending |
| (t) embed solo en slider: clase ortogonal (.embed-hidden) transform/opacity/pointer-events/visibility; PROHIBIDO display:none en .player-layer | 0X | X | V2-EMBED | static grep | `embed:css-only` ✅ | ❌ W0 | ⬜ pending |
| (t) playerCard.js + trackMeta.js: listeners REALES (playback_started/playback_update), togglePlay/restart, oEmbed carátula con fallback, slots estáticos | 0X | X | V2-PLAYER | static grep + unit | `player:card` + `trackmeta:unit` (oembedUrl/normalize/cache, fetch inyectado patrón slidercore:unit) ✅ | ❌ W0 | ⬜ pending |
| (t) reglas de oro intactas sobre TODO src/ | todas | todas | golden rules | static grep | mus05 (0 innerHTML/appendChild/removeChild/import(/destroy), mus06 colapso, 0 drawImage, 0 confirm() — checks existentes corren en cada corrida | ✅ | ⬜ pending |
| (t) embed MUS-01 + audio real con reproductor custom | manual | final | MUS-01/V2-PLAYER | manual-browser | Checklist: carátula visible, play/pause responde, música sigue al navegar | ❌ manual | ⬜ pending |
| (t) PWA instalable bajo http(s) local + doble click file:// sin TypeError de SW | manual | final | V2-PWA | manual | `npx serve dist` → instalar PWA; doble click file:// → consola sin errores de registro | ❌ manual | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] Checks nuevos en `scripts/validate.mjs` — gates needsFiles sobre archivos que aún no existen, TODOS PENDING al nacer (~8-10: resp:responsive, tool:pwa-config, pwa:manifest-config, pwa:file-guard, pwa:dist-artifacts, pwa:icons, uiux:polish, embed:css-only, player:card, trackmeta:unit — el planner calcula N exacto)
- [ ] Cuerpos nuevos de checks existentes que pasan HOY: extensión `mus02:config` (ID exacto playlist) + allowlist `build:dist` (dist/ suma sw.js + workbox-*.js cuando el plugin entre)
- [ ] Framework install: nada — la suite es zero-dep y sigue siéndolo

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Audio real con reproductor custom (play/pause, carátula, música persistente al navegar) | V2-PLAYER + MUS-01 | el audio requiere sesión real de Spotify del receptor | doble click dist/index.html → TOCÁ PARA ABRIR → verificar carátula/botones/audio al navegar las 6 vistas |
| PWA instalable (A2HS) con iconos punk | V2-PWA | instalar requiere http(s): localhost o serve local | `npx serve dist` → abrir en navegador → instalar → verificar icono y shell offline |
| Responsive sensorial en dispositivo real (swipe, stickers, tableros en pantalla chica) | V2-RESP | device-test | viewport 375×667 y 768×1024: sin overflow horizontal, player/tableros/notas acomodados |
| file:// sin errores de SW en consola | V2-PWA | el constraint es de protocolo | doble click dist/index.html → DevTools consola sin TypeError de serviceWorker |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 30s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
