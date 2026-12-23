---
phase: 4
slug: player-proporcionado-nota-musical-fija-backgrounds-de-banda-por-slider-idea-v5
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-12-23
---

# Phase 4 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | validate.mjs custom (node:assert) — 74 checks al iniciar la fase |
| **Config file** | scripts/validate.mjs (`check(name, needsFiles, fn)` con needsFiles-gating → PENDING) |
| **Quick run command** | `node scripts/validate.mjs` |
| **Full suite command** | `npm run validate` (vite build + validate.mjs sobre dist fresco) |
| **Estimated runtime** | ~3 seconds |

---

## Sampling Rate

- **After every task commit:** Run `node scripts/validate.mjs`
- **After every plan wave:** Run `npm run validate`
- **Before `/gsd-verify-work`:** Full suite must be green — doble corrida ×2 (node directo + npm run validate), patrón del proyecto (71·0·0 ×2 en v4)
- **Max feedback latency:** 5 seconds

**Invariante de aritmética (regla de oro):** la suite JAMÁS ve una frontera roja — los checks nuevos nacen PENDING needsFiles-gated en Wave 0 y pasan a OK al existir sus artefactos; `fallas = 0` en TODAS las fronteras.

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 04-01-* | 01 | 0 | V5-BG (contrato) + V5-PROP/V5-NOTE (checks declarados) | unit + static | `node scripts/validate.mjs` | ❌ W0 (bgCore.js + checks v5) | ⬜ pending |
| 04-02-* | 02 | 1 | V5-PROP | static (asserts CSS) | `node scripts/validate.mjs` (v5prop:geometry) | ❌ W0-gated | ⬜ pending |
| 04-03-* | 03 | 1 | V5-NOTE | static (orden HTML + selector hermano) | `node scripts/validate.mjs` (v5note:pin) | ❌ W0-gated | ⬜ pending |
| 04-04-* | 04 | 1 | V5-BG | unit + static | `node scripts/validate.mjs` (v5bg:unit/layer/crossfade/urls/offline) | ❌ W0-gated (unit GREEN en W0) | ⬜ pending |
| 04-05-* | 05 | 2 | cierre fase | suite doble ×2 + sweep reglas de oro | `node scripts/validate.mjs` + `npm run validate` | ✅ | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `src/views/bgCore.js` — módulo PURO del mapeo vista→clase bg (vista5 → null: canvas neutro); importable desde validate.mjs
- [ ] Checks v5 en `scripts/validate.mjs`: `v5bg:unit` (GREEN en Wave 0) + `v5prop:geometry`, `v5note:pin`, `v5bg:layer`, `v5bg:crossfade`, `v5bg:urls`, `v5bg:offline` (PENDING needsFiles-gated)
- [ ] Actualización quirúrgica del assert `v4hide:reveal-banda` (`.player-layer.is-boot-hidden .player-toggle` → `.player-layer.is-boot-hidden + .player-toggle`) — needsFiles-gated
- [ ] Sin instalación de frameworks — infraestructura existente cubre todo

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Sensación visual del crossfade (suavidad, overlay legible) | V5-BG | Estético/sensorial | 04-05-UAT.md: cambiar sliders 1→6 y observar crossfade + legibilidad del texto sobre cada cover |
| Proporción percibida del panel (¿bien proporcionado?) | V5-PROP | Estético/sensorial | 04-05-UAT.md: comparar panel antes/después en card + embed |
| ♪ pineada accesible tras arrastrar la ventana | V5-NOTE | Interacción física | 04-05-UAT.md: arrastrar la ventana XP a cualquier esquina → la ♪ sigue en bottom-left fija |
| Covers bajo file:// sin red (fallback) | V5-BG | Requiere entorno offline real | 04-05-UAT.md: abrir dist/index.html sin red → charcoal + overlay + grain, sin errores de consola |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 5s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
