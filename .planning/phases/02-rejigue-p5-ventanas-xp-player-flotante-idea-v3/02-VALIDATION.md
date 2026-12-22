---
phase: 2
slug: rejigue-p5-ventanas-xp-player-flotante-idea-v3
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-12-22
---

# Phase 2 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Suite Nyquist propia del proyecto: scripts/validate.mjs (Node 22, node:assert, zero deps) — 48 checks verdes como punto de partida |
| **Config file** | none — Wave 0 añade los checks v3 (nacen PENDING needsFiles-gated) |
| **Quick run command** | `node scripts/validate.mjs` |
| **Full suite command** | `npm run validate` (vite build && node scripts/validate.mjs — dist fresco) |
| **Estimated runtime** | ~4 s quick (build añade ~3-8 s) |

---

## Sampling Rate

- **After every task commit:** Run `node scripts/validate.mjs`
- **After every plan wave:** Run `npm run validate`
- **Before `/gsd-verify-work`:** Full suite must be green ×2 (node directo + npm run validate con build fresco)
- **Max feedback latency:** ~5 s

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 02-01-T* | 01 | 1 | TODAS (contrato) | static (PENDING declarado) | `node scripts/validate.mjs` (checks nuevos PENDING, suite jamás roja) | ❌ W0 | ⬜ pending |
| 02-02-T* | 02 | 1 | V3-SYNC | unit (extraerTrackIds/dedupe) + static (prebuild, cota IDs) | `node scripts/validate.mjs` → sync:unit, sync:tracks | ❌ W0 | ⬜ pending |
| 02-03-T* | 03 | 2 | V3-XP | static (xp.css scoped sin fuentes, chrome estático) | `node scripts/validate.mjs` → xp:windows | ❌ W0 | ⬜ pending |
| 02-03-T* | 03 | 2 | V3-P5 | static (p5.css, spans .ch estáticos, reduced-motion) | `node scripts/validate.mjs` → p5:style, p5:wipe | ❌ W0 | ⬜ pending |
| 02-03-T* | 03 | 2 | V3-DRAG | unit (coercePos/clampPos) + static (transform HOST, sin reparent, clamp, CSS en T1) | `node scripts/validate.mjs` → drag:unit, player:drag | ❌ W0 | ⬜ pending |
| 02-04-T* | 04 | 4 | V3-PLAYER | ATÓMICA: unit (seekSeconds/pickRandomTrack) + static (seek/aleatorio/progreso/foco track) en UN commit | `node scripts/validate.mjs` → seek:unit, player:seek, player:shuffle, player:progress, player:track | ❌ W0 | ⬜ pending |
| 02-05-T* | 05 | 3 | V3-BANDA | static (slots activa+guardadas, click→setPlaylist) | `node scripts/validate.mjs` → banda:slots | ❌ W0 | ⬜ pending |
| 02-05-T* | 05 | 3 | TODAS | build+static (verificación doble: node + npm validate) | `npm run validate` | ✅ | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `scripts/validate.mjs` — 13 checks v3 nuevos: sync:unit, sync:tracks, xp:windows, p5:style, p5:wipe, drag:unit, player:drag, seek:unit, player:seek, player:shuffle, player:progress, player:track, banda:slots (nacen PENDING needsFiles-gated sobre archivos que los planes CREAN — los 4 de wiring del card gatean sobre seekCore.js, jamás sobre archivos existentes; cuerpos VERBATIM = contrato de los planes; plan 04 es TAREA ATÓMICA)
- [ ] `src/data/playlist-tracks.json` — cache commiteado del primer sync exitoso (cota mínima anclada en sync:tracks)
- [ ] Sin framework install (validate.mjs corre en Node 22 con zero deps)

*Los checks existentes (48) NO cambian de conteo en Wave 0 salvo extensiones count-NEUTRO declaradas (patrón v2: mus02:config).*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| seek ± mueve el cursor en TRACKS con sesión real | V3-PLAYER | Comportamiento runtime de la IFrame API con sesión (docs describen "podcast episode") | Abrir el regalo, play, click -10s/+10s, verificar salto audible en el dispositivo real |
| Shuffle carga un track aleatorio y suena | V3-SYNC | Requiere sesión Spotify real + embed vivo | Click "aleatorio" varias veces: carátula/título cambian por tracks distintos |
| Drag del player por toda la pantalla + persistencia visual | V3-DRAG | Interacción física (pointer capture + clamp) | Arrastrar la ventana a 3 posiciones, recargar: posición se restaura; arrastrar fuera de bordas = clamp |
| seek fallback honesto si seek no aplica a tracks | V3-PLAYER | Depende de runtime (Pitfall 6) | Si -10s no salta: verificar que restart() funciona y el title/aria lo declara |

*(Se registran en el checkpoint UAT del plan final como pending-human-device-test — patrón del proyecto.)*

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 5 s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
