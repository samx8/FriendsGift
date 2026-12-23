---
phase: 3
slug: layout-full-screen-player-chico-con-track-real-navegacion-flechas-sfx-stickers-sin-overlap-idea-v4
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-12-23
---

# Phase 3 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Suite Nyquist propia (scripts/validate.mjs — node puro, 1077 líneas, 61 checks vigentes) + units de módulos puros in-process |
| **Config file** | none — el runner ES scripts/validate.mjs (patrón del proyecto desde v1) |
| **Quick run command** | `node scripts/validate.mjs` |
| **Full suite command** | `npm run validate` (vite build && node scripts/validate.mjs — dist fresco) |
| **Estimated runtime** | ~10-20 s (quick) · ~40-60 s (full con build) |

---

## Sampling Rate

- **After every task commit:** Run `node scripts/validate.mjs`
- **After every plan wave:** Run `npm run validate`
- **Before `/gsd-verify-work`:** Full suite must be green — DOBLE corrida (node directo + build fresco) 0 fallas ×2
- **Max feedback latency:** ~20 seconds
- **Regla de oro:** la aritmética de la suite (ok·pendientes·fallas) JAMÁS tiene fallas>0 en ninguna frontera — los checks nuevos nacen PENDING needsFiles-gated en Wave 0

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 03-01-* | 01 | 1 | Todos (contrato Wave 0) | estático PENDING needsFiles-gated | `node scripts/validate.mjs` | ❌ W0 | ⬜ pending |
| 03-0N (drag) | 0N | — | V4-DRAG | unit + estático | `node scripts/validate.mjs` (drag:unit extendido + player:drag) | ✅ extender | ⬜ pending |
| 03-0N (track) | 0N | — | V4-TRACK | unit + estático | `node scripts/validate.mjs` (unit boot/shuffle + player:track) | ❌ W0 | ⬜ pending |
| 03-0N (full) | 0N | — | V4-FULL/V4-UIUX | estático | `node scripts/validate.mjs` (checks v4-full:*) | ❌ W0 | ⬜ pending |
| 03-0N (size) | 0N | — | V4-SIZE/V4-HIDE | estático | `node scripts/validate.mjs` (checks v4-size:/v4-hide:*) | ❌ W0 | ⬜ pending |
| 03-0N (nav) | 0N | — | V4-NAV | unit + estático | `node scripts/validate.mjs` (sfxCore unit + checks v4-nav:*) | ❌ W0 | ⬜ pending |
| 03-0N (stick) | 0N | — | V4-STICK | estático | `node scripts/validate.mjs` (checks v4-stick:*) | ❌ W0 | ⬜ pending |
| 03-0N (oro) | 0N | — | Reglas de oro | estático sweep | `node scripts/validate.mjs` ×2 + git grep tokens | ✅ vigente | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky — el planner rellena los Task IDs exactos al crear los planes (los checks v4-* y sus nombres definitivos se declaran en el plan Wave 0, patrón v2/v3).*

---

## Wave 0 Requirements

- [ ] `scripts/validate.mjs` — checks Nyquist v4 nacen PENDING needsFiles-gated (V4-FULL, V4-DRAG ext, V4-SIZE, V4-TRACK, V4-NAV, V4-HIDE, V4-STICK + reglas de oro) ANTES del artefacto
- [ ] `src/player/sfxCore.js` — núcleo PURO del SFX (envolvente/notas/toggle coerce, top-level sin window/document) + su unit en Wave 0 o en el plan de SFX
- [ ] Extensión drag:unit — contrato "rect = .player-panel" (clampPos/coercePos existentes NO cambian)

*No framework install — infraestructura vigente cubre todo.*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Drag del player se mueve fluido en X e Y con sesión real | V4-DRAG | gesto + iframe vivo requiere browser real | 1. Abrir dist/index.html → gate → arrastrar la ventana XP por el title-bar hacia arriba/abajo/lados 2. Verificar movimiento en ambos ejes 3. Recargar → posición persistida 4. Encoger ventana → re-clamp |
| Track SIEMPRE real (nombre+carátula) en boot/shuffle/playlist | V4-TRACK | playback real con sesión Spotify | 1. Post-gate: card muestra "Brutal Love" + carátula SIN esperar evento 2. ⚄ aleatorio → nombre/caráñula del track elegido 3. Cargar playlist por form → primer track real |
| SFX suena al cambiar de slider y el toggle lo silencia | V4-NAV | audio requiere dispositivo | 1. Flechas laterales cambian slider + SFX suena (post-gate) 2. Toggle sonido → silencio 3. "continuar →" avanza y suena |
| Player oculto hasta el gate; chico y legible | V4-HIDE/SIZE | visual | 1. Carga inicial: player invisible 2. Click gate → aparece la ventana XP compacta 3. Embed grande SOLO en banda sonora |
| Stickers no tapan texto | V4-STICK | visual | 1. Recorrer las 6 vistas 2. Verificar stickers en bordes/márgenes 3. Canvas del tablero sin stickers encima |

*(patrón del proyecto: checklist sensorial en {N}-0N-UAT.md como pending-human-device-test con checkpoint auto-aprobado en modo yolo)*

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 20 s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending (se cierra al aprobar los planes con el checker)
