---
phase: 1
slug: fundaciones-punk-shell-spa-audio-persistente
status: complete
nyquist_compliant: true
wave_0_complete: true
created: 2026-12-21
---

# Phase 1 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.
> Fuente: `01-RESEARCH.md` → sección `## Validation Architecture` (Nyquist para sitio estático vanilla: chequeos estáticos automatizables + checklist manual de navegador; sin frameworks de test).

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Script propio `scripts/validate.mjs` (Node ≥ 20, `node:assert`) + `vite build` — cero dependencias nuevas |
| **Config file** | ninguno (script plano; `vite.config.js` ya existe por el build) |
| **Quick run command** | `node scripts/validate.mjs` (chequeos estáticos + unit del normalizador, < 5s) |
| **Full suite command** | `npm run validate` (= `vite build && node scripts/validate.mjs`, < 30s — build PRIMERO para que los checks del dist validen output fresco) |
| **Estimated runtime** | ~5s quick / ~30s full |

---

## Sampling Rate

- **After every task commit:** Run `node scripts/validate.mjs` (< 5s — invariantes grep + unit normalizador)
- **After every plan wave:** Run `npm run validate` (incluye `vite build` + chequeos del dist, < 30s)
- **Before `/gsd-verify-work`:** Full suite must be green **+ checklist manual de navegador completa** (audio, colapso, persistencia, doble click)
- **Max feedback latency:** 30 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| (Wave 0) scaffold + validate.mjs | 01 | 0 | infra | build+script | `npm run validate` | ❌ W0 | ⬜ pending |
| (t) config DEFAULT_PLAYLIST_URL | 01 | 0 | MUS-02 | static-grep | `node scripts/validate.mjs` (grep `DEFAULT_PLAYLIST_URL` + `PEGÁ ACÁ`) | ❌ W0 | ⬜ pending |
| (t) normalizador playlist | 02 | 1 | MUS-03 | unit (pura) | validate.mjs: 8+ casos `normalizePlaylistId` (URL+`?si=`, `/intl-`, URI, ID, 21chars→null, vacío→null, null→null, spotify.link→null) | ❌ W0 | ⬜ pending |
| (t) storage facade `punk:v1:*` | 02 | 1 | MUS-04 | unit + manual | validate.mjs: prefijo `punk:v1:` + shape validator; manual: persistencia + fallback | ❌ W0 | ⬜ pending |
| (t) player layer R1-R3 | 02 | 1 | MUS-05 | static-grep + manual | EXACTAMENTE 1 `createController(` en src/, 0 `.destroy(`, 0 `import(`, `#embed-iframe` fuera de `#view-container`; manual: test de humo play → 5 vistas → sigue sonando | ❌ W0 | ⬜ pending |
| (t) welcome gate | 03 | 1 | MUS-07 | static-grep + manual | `#welcome-gate` en index.html; manual: gate aparece, click → suena (edge: click antes de `ready` → pendingPlay) | ❌ W0 | ⬜ pending |
| (t) colapso CSS + persistencia | 03 | 1 | MUS-06 | static-grep + manual | `.is-collapsed` via transform/opacity (nodo siempre en DOM); clave `punk:v1:player`; manual: colapsar → recargar → sigue colapsado | ❌ W0 | ⬜ pending |
| (t) tokens + texturas + fuentes | 04 | 2 | EST-01/02/04/05/06 | static-grep + manual | `tokens.css` con `--punk-red/-black/-gray` en `:root`; `textures.css` con `feTurbulence` data-URI y 0 assets de imagen pesados en src/; families `Permanent+Marker`, `Rubik+Glitch`, `Special+Elite` en el link de fonts; manual: computed font de títulos | ❌ W0 | ⬜ pending |
| (t) dist file:// | 04 | 2 | (Criterio #1) | build + manual | `npm run build` exit 0; `dist/index.html` existe con `<script>` inlineado (>1000 chars); 0 .js/.css sueltos en dist/; manual: doble click → shell punk sin flash blanco | ❌ W0 | ⬜ pending |
| (t) embed MUS-01 | manual | 2 | MUS-01 | manual-browser | Checklist: portada + track/artista + controles visibles tras primer play | ❌ manual | ⬜ pending |
| (t) riesgo embed bajo file:// | manual | 2 | (Riesgo entrega) | manual | Primer doble click del build con red: portada visible; plan B `npx serve dist` | ❌ manual | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `package.json` con scripts `dev` / `build` / `validate` + devDeps `vite@8.4.5`, `vite-plugin-singlefile@2.3.4`
- [ ] `vite.config.js` (`base: './'` + `viteSingleFile()`)
- [ ] `scripts/validate.mjs` — todos los chequeos estáticos y unit del normalizador del mapa anterior
- [ ] `index.html` (documento único: gate + player layer + view container en su lugar estructural)
- [ ] `src/config.js` con `DEFAULT_PLAYLIST_URL` + comentario ⚠ "PEGÁ ACÁ LA PLAYLIST"
- [ ] Framework install: `npm install --save-dev vite@8.4.5 vite-plugin-singlefile@2.3.4` (greenfield — no hay nada instalado)

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Embed muestra portada + track/artista + controles | MUS-01 | Comportamiento nativo del iframe de Spotify (nada que automatizar) | Tras primer play, verificar visualmente el embed (352px) |
| Música sigue sonando al cambiar de vista 5+ veces | MUS-05 | Audio en navegador real; DevTools confirma mismo nodo iframe | play → cambiar vista 5+ veces → audio continúa; DevTools Elements: mismo iframe |
| Gate: click → suena (edge click-antes-de-ready) | MUS-07 | Autoplay/gesto requiere navegador real | Recargar → gate visible → click → audio (probar con DevTools "Slow 3G" para el edge) |
| Colapso persiste tras recarga | MUS-06 | Estado visual + localStorage en navegador | Colapsar → F5 → sigue colapsado; reabrir con botón |
| Playlist guardada sobrevive recarga; basura → fallback a default | MUS-04 | localStorage en navegador real | Pegar URL válida → recargar → sigue; escribir basura → recargar → default |
| Doble click `file://` sin flash blanco | (Criterio #1) | Solo verificable abriendo el dist en el navegador | Abrir `dist/index.html` con doble click → shell punk visible |
| Embed funciona bajo `file://` | (Riesgo) | Riesgo de entrega; iframe externo HTTPS | Primer doble click con red → portada visible; si falla: `npx serve dist` |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references
- [x] No watch-mode flags
- [x] Feedback latency < 30s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** approved 2026-12-21 (suite 13/13 verde ×2 corridas; QA exploratorio 43/43; verificación manual de navegador deferida a 01-04-UAT.md — dispositivo real)
