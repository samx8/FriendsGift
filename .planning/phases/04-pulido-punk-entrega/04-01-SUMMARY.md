---
phase: 04-pulido-punk-entrega
plan: 01
subsystem: testing
tags: [validate-mjs, needs-files-gated, pending-checks, est-03, readme-entrega, vite-public-dir, canvas-taint-guard]

# Dependency graph
requires:
  - phase: 01-fundaciones-punk-shell-spa-audio-persistente
    provides: scripts/validate.mjs con helper check(name, needsFiles, fn) + build:dist + est02:textures (35 checks en verde)
  - phase: 03-tableros-grafiti-notas
    provides: suite 35 ok · 0 pendientes · 0 fallas (baseline verificado en vivo antes de insertar)
provides:
  - "check est03:stickers needsFiles-gated ['src/styles/stickers.css', 'index.html']: contrato EST-03 completo (asserts a-h) + guard drawImage === 0 en TODO src/"
  - "check readme:gift needsFiles-gated ['public/LEEME.md']: 9 needles exactos del README del regalo (criterio 3)"
  - "check delivery:readme-dist needsFiles-gated ['dist/LEEME.md']: el README viaja en el build fresco (copy public→as-is de Vite 8)"
  - "Suite declara el contrato COMPLETO de Phase 4: 38 checks (35 ✅ + 3 ⏭) — cero rojo en toda la fase"
affects: [04-02-stickers, 04-03-leeme-entrega, cierre-milestone-v1.0]

# Tech tracking
tech-stack:
  added: [] # cero dependencias nuevas — solo extensión del script propio
  patterns: ["needsFiles-gated PENDING: el check se declara ANTES del artefacto (RED = PENDING, no FAIL) — 4ta fase consecutiva", "assert drawImage === 0 sobre srcJs() joint como defensa permanente de canvas-taint"]

key-files:
  created: []
  modified:
    - scripts/validate.mjs (+72 líneas, 100% adiciones — los 35 checks originales byte a byte intactos)

key-decisions:
  - "Wave 0 patrón 4ta vez: est03:stickers/readme:gift/delivery:readme-dist nacen ⏭ PENDING (needsFiles gates sobre stickers.css/public/LEEME.md/dist/LEEME.md) — la suite pasa de 35·0·0 a 35·3·0 sin un solo check rojo"
  - "Gate de est03:stickers ES stickers.css (index.html ya existe) → 04-02 debe agregar PRIMERO el HTML y DESPUÉS el CSS para que la suite jamás quede roja"
  - "delivery:readme-dist gated sobre dist/LEEME.md (gitignored + emptyOutDir): la única forma sostenible de verde es que Vite copie public/LEEME.md en cada build — el check verifica el mecanismo en la práctica, no solo el archivo fuente"
  - "EST-03 NO marked-complete (requirements-completed: []): anti false-completion, patrón 02-01/03-01 — se marca al cerrar 04-02 con est03:stickers en ✅"
  - "insert verbatim del plan (los needles son contrato): 0 auto-fixes, 0 debilitamientos, git diff = solo adiciones (57 + 15 líneas)"

patterns-established:
  - "Guard drawImage: ningún check de la suite lo exigía — ahora est03:stickers lo prohíbe en TODO src/ permanentemente (advertencia de auditoría Mia blindada)"
  - "Assert numérico de z-index con matchAll: 0 ocurrencias válidas o todas ≤ 40 (jerarquía gate=100/overlay=90/player=50 intocable)"

requirements-completed: [] # EST-03 figura en el frontmatter del PLAN como target, pero el check queda ⏭ PENDING hasta que 04-02 cree stickers.css+HTML y 04-03 cree public/LEEME.md — mark-complete al cerrar esos planes con checks en verde (anti false-completion, patrón 02-01/03-01)

# Metrics
duration: 2 min
completed: 2026-12-21
---

# Phase 4 Plan 1: Wave 0 — Contrato Nyquist de la fase Summary

**3 checks needsFiles-gated en validate.mjs (est03:stickers con guard drawImage + readme:gift + delivery:readme-dist) declaran el contrato completo de Phase 4: suite pasa de 35·0·0 a 35·3·0 sin un solo check en rojo**

## Performance

- **Duration:** 2 min
- **Started:** 2026-12-21T19:39:47Z
- **Completed:** 2026-12-21T19:41:18Z
- **Tasks:** 2
- **Files modified:** 1

## Accomplishments
- Contrato EST-03 completo vive en la suite: check `est03:stickers` con asserts (a) ≥6 stickers todos aria-hidden, (b) disciplina CSS (pointer-events:none, position:absolute, rotate(, ::before tape), (c) z-index 0 o ≤40, (d) keyframes SOLO transform/opacity, (e) 0 transition:all, (f) 0 hex, (g) reduced-motion si hay animation, (h) guard drawImage === 0 en TODO src/
- Criterio 3 automatizado: `readme:gift` (9 needles exactos sobre public/LEEME.md) y `delivery:readme-dist` (dist/LEEME.md existe tras build fresco — verifica el copy public→as-is de Vite 8 en la práctica)
- Suite JAMÁS roja: verificación en cada frontera — baseline 35·0·0 → Task 1: `35 ok · 1 pendientes · 0 fallas` → Task 2: `35 ok · 3 pendientes · 0 fallas` (npm run validate exit 0 en ambos)

## Task Commits

Each task was committed atomically:

1. **Task 1: check est03:stickers — contrato EST-03 completo (disciplina + guard drawImage)** - `9167527` (feat)
2. **Task 2: checks readme:gift + delivery:readme-dist — criterio 3 automatizado** - `0e594e2` (feat)

**Plan metadata:** (ver commit docs al cierre)

## Files Created/Modified
- `scripts/validate.mjs` - 3 checks nuevos needsFiles-gated insertados entre reveal:spotify-view y la sección 13 (build:dist); los 35 checks existentes intactos byte a byte (git diff: 72 adiciones, 0 eliminaciones)

## Decisions Made
- Insert verbatim del plan — los needles son contrato que 04-02/04-03 satisfarán; cero ajustes
- Gate de est03:stickers = stickers.css únicamente (index.html ya existe) → orden 04-02: HTML primero, CSS después (suite jamás roja)
- EST-03 sin mark-complete: anti false-completion (patrón 02-01/03-01); el requisito se cierra cuando los checks pasen a ✅
- requirements mark-complete OMITIDO en esta ejecución (REQUIREMENTS.md intocado): el frontmatter lista EST-03 pero el check está PENDING — consistente con la convención del proyecto documentada en STATE.md (Phases 02/03)

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered
None. Baseline verificado en vivo antes de insertar (35 ok · 0 pendientes · 0 fallas, exit 0); cada frontera de task verificada con salida EXACTA esperada; `build:dist` y `est02:textures` confirman ✅ tras cada inserción (un futuro .md en dist/ está permitido por la letra y el espíritu del check — solo prohíbe .js/.css sueltos).

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness
- 04-02 (Wave 1, stickers EST-03): al crear `src/styles/stickers.css` + ≥6 `<span class="sticker" aria-hidden="true">` en index.html, `est03:stickers` pasa solo a ✅ (recordar orden: HTML PRIMERO para que el gate nunca se abra sin CSS en verde)
- 04-03 (Wave 2, LEEME + entrega): al crear `public/LEEME.md` con los 9 needles y correr `npm run validate` (build fresco), `readme:gift` y `delivery:readme-dist` pasan solos a ✅ → suite final `38 ok · 0 pendientes · 0 fallas`
- En src/ hay 0 ocurrencias de drawImage (verificado) — el guard (h) llega en verde sin trabajo extra
- `.planning/idea.md` permanece untracked (pre-existente, fuera del alcance del plan)

---
*Phase: 04-pulido-punk-entrega*
*Completed: 2026-12-21*

## Self-Check: PASSED

- `scripts/validate.mjs` modificado y commiteado (2 commits: 9167527, 0e594e2) — FOUND
- `node scripts/validate.mjs` → exit 0, `VALIDACIÓN: 35 ok · 3 pendientes · 0 fallas` — FOUND (corrida final tras Task 2)
- `npm run validate` → exit 0 (vite build + script), salida EXACTA `35 ok · 3 pendientes · 0 fallas` — FOUND
- grep `await check(` = 38 (35 + 3 nuevos) — FOUND
- Los 3 checks nuevos en ⏭ con needsFiles exactos (stickers.css / public/LEEME.md / dist/LEEME.md) — FOUND en el reporte
- git diff de cada task = solo adiciones (57 y 15 líneas, 0 eliminaciones) — FOUND
- Los 35 checks previos ✅ uno a uno (incl. est02:textures y build:dist) — FOUND
