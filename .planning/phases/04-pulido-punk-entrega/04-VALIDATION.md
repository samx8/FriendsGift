---
phase: 4
slug: pulido-punk-entrega
status: complete
nyquist_compliant: true
wave_0_complete: true
created: 2026-12-22
---

# Phase 4 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.
> Fuente: `04-RESEARCH.md` → `## Validation Architecture`. Se EXTIENDE `scripts/validate.mjs` (patrón Phases 1-3) — cero frameworks nuevos. Lo sensorial (look zine, performance, doble click real, audio con playlist real) es manual-browser/dispositivo → UAT pending-human-device-test.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Script propio `scripts/validate.mjs` (Node ≥ 20, `node:assert`) + `vite build` — SIN dependencias nuevas |
| **Config file** | ninguno (script plano, igual que Phases 1-3) |
| **Quick run command** | `node scripts/validate.mjs` (checks estáticos + units, < 5s) |
| **Full suite command** | `npm run validate` (= `vite build` + script sobre dist fresco, < 30s) |
| **Estado hoy (verificado en vivo)** | 35 ok · 0 pendientes · 0 fallas → 38 esperados al cierre |

---

## Sampling Rate

- **After every task commit:** Run `node scripts/validate.mjs` (< 5s)
- **After every plan wave:** Run `npm run validate` (build + checks sobre dist fresco, < 30s)
- **Before `/gsd-verify-work`:** Full suite must be green **+ UAT del dispositivo real** (los 4 criterios de éxito uno a uno, flujo de entrega copiar→doble click como paso central)
- **Max feedback latency:** 30 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| (W0) check `est03:stickers` (≥6 stickers aria-hidden, pointer-events none, position absolute, rotate, tape ::before, z-index ≤40 si aparece, keyframes solo transform/opacity, 0 transition:all, 0 hex, reduced-motion si animation:, drawImage===0 en src) | 01 | 0 | EST-03 | static-grep | `node scripts/validate.mjs` — needsFiles `['src/styles/stickers.css', 'index.html']` → ⏭ hasta Wave 1 | ❌ W0 | ⬜ pending |
| (W0) check `readme:gift` (LEEME con DEFAULT_PLAYLIST_URL, 30 seg/previews, doble click, PEGÁ ACÁ ×2, DEFAULT_PHOTOS, npm run build, localStorage) | 01 | 0 | (Criterio 3) | static-grep | needsFiles `['public/LEEME.md']` → ⏭ hasta Wave 2 | ❌ W0 | ⬜ pending |
| (W0) check `delivery:readme-dist` (dist/LEEME.md existe tras el build — copy public→as-is de Vite) | 01 | 0 | (Criterio 3) | build + static | needsFiles `['dist/LEEME.md']` → ⏭ hasta primer build con public/ | ❌ W0 | ⬜ pending |
| (W1) stickers.css + HTML stickers + import | 02 | 1 | EST-03 | static-grep + manual | est03:stickers ✅; est02:textures SIN modificaciones sigue verde (0 imágenes en src/); manual: look zine + performance | ❌ W0 | ⬜ pending |
| (W2) public/LEEME.md (previews, playlist 2 formas, fotos, checklist, localStorage file://) | 03 | 2 | (Criterios 3-4) | static-grep + build | readme:gift ✅; delivery:readme-dist ✅ (build copia public/ as-is) | ❌ W0 | ⬜ pending |
| (W2) mark-complete EST-03 (34/34 v1 al cerrar) + checkpoint UAT entrega | 03 | 2 | EST-03 + (Criterios 2-4) | manual-dispositivo | UAT: flujo real copiar dist → doble click → sin flash blanco → música → 6 vistas → dibujo/nota → F5 persiste; playback real; LEEME con ojos de receptor; inventario placeholders | ⚠ checkpoint | ⬜ pending |
| (Regresión global) Nada de Phases 1-3 se rompe | todas | todas | (heredado) | heredado | LOS 35 checks existentes INTACTOS y en verde en cada tarea | ✅ existe | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

**Nota crítica de proceso (patrón Phases 1-3):** los 3 checks nuevos van needsFiles-gated → ⏭ PENDING hoy (suite `35 ok · 0 pendientes · 0 fallas` intacta); los 35 existentes quedan INTACTOS; est02:textures jamás se debilita (stickers 100% CSS/data-URI).

---

## Wave 0 Requirements

- [ ] `scripts/validate.mjs` — checks `est03:stickers`, `readme:gift`, `delivery:readme-dist` (todos needsFiles-gated PENDING; suite nunca roja)
- [ ] `src/styles/stickers.css` — no existe (Wave 1); `public/LEEME.md` — no existe (Wave 2); el directorio `public/` nace con el archivo
- [ ] Framework install: NINGUNO — infraestructura existente, solo se extiende

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| El look zine SE SIENTE terminado; stickers no tapan contenido/controles | EST-03 | Sensorial | Recorrer las 6 vistas: collage + tape; hover/interacción intacta |
| Performance fluida con stickers | EST-03 | Perf real | Navegar glitch + dibujar en canvas: sin jank (DevTools Performance opcional) |
| **Flujo de entrega real** | (Criterio 2) | Dispositivo real | Copiar dist/ a otra carpeta → doble click → sin flash blanco → gate → música → 6 vistas → dibujo/nota → F5 → persiste (localStorage bajo file:// es implementation-defined — solo el dispositivo real lo verifica) |
| Playback con la playlist actual en el dispositivo | (Criterio 3) | Sesión/navegador del receptor | Tocar para escuchar; registrar preview ~30s vs completo según login Premium; playlist pública |
| LEEME legible "con ojos de receptor" | (Criterio 3) | Lectura humana | ¿Entende cómo abrir, qué esperar de Spotify, cómo cambiar playlist/fotos? |
| Checklist de entrega: inventario de placeholders | (Criterio 4) | Inventario manual | playlist pendiente/documentada, fotos ×6 identificadas, lorem = decidido por constraint |
| (Heredado) UATs 01-04/02-03/03-03 recorribles en la misma sesión | cierre de milestone | Dispositivo real | La entrega final es EL momento de cerrar los UATs pendientes |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references
- [x] No watch-mode flags
- [x] Feedback latency < 30s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** approved 2026-12-22 (suite 38/38 verde doble vía; QA extra 60/60; verificación de dispositivo deferida a 04-03-UAT.md)
