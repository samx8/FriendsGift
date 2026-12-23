---
phase: 5
slug: fondos-locales-propios-stickers-interactivos-de-personajes-idea-v6
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-12-23
---

# Phase 5 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | validate.mjs custom (node:assert) — 81 checks al iniciar la fase |
| **Config file** | scripts/validate.mjs (`check(name, needsFiles, fn)` con needsFiles-gating → PENDING) |
| **Quick run command** | `node scripts/validate.mjs` |
| **Full suite command** | `npm run validate` (vite build + validate.mjs sobre dist fresco) |
| **Estimated runtime** | ~3 seconds |

---

## Sampling Rate

- **After every task commit:** Run `node scripts/validate.mjs`
- **After every plan wave:** Run `npm run validate`
- **Before `/gsd-verify-work`:** Full suite must be green — doble corrida ×2 (node directo + npm run validate), patrón del proyecto (81·0·0 ×2 en v5)
- **Max feedback latency:** 5 seconds

**Invariante de aritmética (regla de oro):** la suite JAMÁS ve una frontera roja — los checks nuevos nacen PENDING needsFiles-gated en Wave 0 y pasan a OK al existir sus artefactos; las actualizaciones de cuerpos EXISTENTES (v5bg:urls, pwa:manifest-config, pwa:dist-artifacts) viajan EN LA MISMA TAREA ATÓMICA que cambia el artefacto (patrón "tarea atómica" v2); `fallas = 0` en TODAS las fronteras.

**Aritmética esperada por frontera:** 81·0·0 → (Wave 0: +1 unit GREEN, +2 PENDING) 82·2·0 → (05-02 bg+PWA atómico) 82·2·0 → (05-03 stkv HTML+CSS: layer OK) 83·1·0 → (05-04 wiring: wire OK) 84·0·0 → cierre doble corrida 84·0·0 ×2.

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 05-01-* | 01 | 0 | V6-STICK (contrato) | unit (stickerCore) | `node scripts/validate.mjs` (v6stkv:unit) | ❌ W0 (stickerCore.js + checks v6) | ⬜ pending |
| 05-02-* | 02 | 1 | V6-BG-LOCAL | static (v5.css + vite.config + dist/sw.js) | `node scripts/validate.mjs` + `npm run validate` (v5bg:urls/pwa:* actualizados atómicos) | ✅ (checks existen, cuerpos viajan atómicos) | ⬜ pending |
| 05-03-* | 03 | 1 | V6-STICK | static (HTML + v6.css) | `node scripts/validate.mjs` (v6stkv:layer) | ❌ W0-gated (v6.css) | ⬜ pending |
| 05-04-* | 04 | 2 | V6-STICK | static (wiring + mus05 + cascada) | `node scripts/validate.mjs` (v6stkv:wire) | ❌ W0-gated (stickers.js) | ⬜ pending |
| 05-05-* | 05 | 3 | cierre fase | suite doble ×2 + sweep reglas de oro | `node scripts/validate.mjs` + `npm run validate` | ✅ | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `src/views/stickerCore.js` — registro PURO congelado de los 5 stickers (id/clase/pos/dieCut/ocultosEnMobile) + helpers; importable desde validate.mjs
- [ ] Checks v6 en `scripts/validate.mjs`: `v6stkv:unit` (GREEN en Wave 0) + `v6stkv:layer` (gate src/styles/v6.css) + `v6stkv:wire` (gate src/views/stickers.js)
- [ ] Las actualizaciones de cuerpos existentes NO van en Wave 0 (serían rojas): v5bg:urls → tarea atómica del swap; pwa:manifest-config + pwa:dist-artifacts → tarea atómica de precache
- [ ] Sin instalación de frameworks — infraestructura existente cubre todo

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Sensación del hover wiggle y del glitch post-click en cada sticker | V6-STICK | Estético/sensorial | 05-05-UAT.md: pasar el mouse por cada stkv (wiggle transform-only) y click (SFX + glitch/jump) |
| Look físico del die-cut de chico-gafas (borde blanco + sombra + rotación) | V6-STICK | Estético/sensorial | 05-05-UAT.md: comparar contra stickers transparentes flotando libres |
| Fondos locales offline reales (file:// sin red) | V6-BG-LOCAL | Requiere entorno offline real | 05-05-UAT.md: abrir dist/index.html sin red → los 5 fondos pintan desde dist/img/ (antes: texturas) |
| Precache PWA completo offline (segunda visita sin red) | V6-BG-LOCAL | Requiere SW activo + red cortada | 05-05-UAT.md: cargar con red (SW instala precache ~1.9MB), cortar red, recargar → imágenes locales servidas del SW |
| Stickers no tapan contenido en móvil real 375px | V6-STICK | Interacción física en dispositivo | 05-05-UAT.md: chica-bate/billie ocultos, los otros 3 reducidos, nada sobre texto ni ♪/flechas/dots |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 5s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
