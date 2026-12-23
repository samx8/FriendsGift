---
phase: 03-layout-full-screen-player-chico-con-track-real-navegacion-flechas-sfx-stickers-sin-overlap-idea-v4
plan: 01
status: complete
started: 2026-12-23
completed: 2026-12-23
duration: ~4 min
commits: [6018f71, 4889c6b]
key-files:
  created: [src/player/sfxCore.js]
  modified: [scripts/validate.mjs]
requirements: [V4-FULL, V4-DRAG, V4-UIUX, V4-SIZE, V4-TRACK, V4-NAV, V4-HIDE, V4-STICK]
---

# Plan 03-01 — Wave 0: contrato Nyquist v4 + sfxCore puro

## What Was Built

Wave 0 (6ª vez del proyecto): **10 checks v4** añadidos a scripts/validate.mjs. `v4sfx:unit` quedó GREEN en esta misma tarea (sfxCore.js nace acá); los otros **9 nacen PENDING needsFiles-gated** sobre archivos que los planes 03-02..03-04 CREAN (`src/player/playerV4.js` ×5: v4player:unit/v4drag:rect/v4track:always/v4size:compacto/v4hide:postgate · `src/player/sfx.js` ×2: v4nav:arrows/v4sfx:wire · `src/styles/v4.css` ×2: v4full:viewport/v4stick:margins). Cuerpos = CONTRATO verbatim (patrón v2/v3, anti false-completion).

**sfxCore.js** (módulo puro, top-level sin window/document/audio): `esSfxOn` (coerce del toggle, patrón esTrue de collapse.js), `notasSfx` (prev desciende G3→D3, next asciende D3→G3), `DURACION_SFX = 0.09`, `gananciaEn` (envolvente exponencial pura 0.12→0.0001 con clamp — la math que sfx.js aplicará con exponentialRampToValueAtTime).

## Verification

- Suite tras T1: **62 ok · 0 pendientes · 0 fallas** (v4sfx:unit GREEN al primer corrida tras auto-captura del propio check: el comentario de cabecera contenía el literal "AudioContext" — el sweep es sobre el texto completo, patrón mus05)
- Suite tras T2: **62 ok · 9 pendientes · 0 fallas** (los 9 PENDING con su needsFiles exacto — suite jamás roja)
- `npm run validate` (build fresco): **62 ok · 9 pendientes · 0 fallas** ×2 modos
- Los 61 checks vigentes conservan EXACTAMENTE su estado (61 ok)

## Self-Check: PASSED

- key-files.created existen en disk: src/player/sfxCore.js ✅
- Commits presentes: 6018f71 (sfxCore + v4sfx:unit), 4889c6b (contrato 9 checks) ✅

## Deviations from Plan

**[Rule 1 - Bug] Literal "AudioContext" en el comentario de cabecera de sfxCore.js** — Found during: Task 1 | Issue: el check v4sfx:unit barre el texto COMPLETO (comentarios incluidos, patrón mus05 de los sweeps del proyecto) y el comentario decía "libre de window/document/AudioContext" | Fix: comentario re-wording ("libre de window/document y de APIs de audio") — cero cambios de código | Files: src/player/sfxCore.js | Verification: v4sfx:unit GREEN | Commit: 6018f71

**[Doc] Criterio de aceptación T2 contradictorio** — El criterio decía `grep -c "nav-prev" scripts/validate.mjs → 0` pero su propia aclaración permitía los strings dentro de los asserts (v4nav:arrows NECESITA el literal para prohibirlo en index.html/slider.js). Intent respetado: el string vive SOLO dentro del assert del check. Sin cambio de código.

**Total deviations:** 1 auto-fixed (Rule 1) + 1 doc. **Impact:** ninguno.

## Authentication Gates

None.

## Next Phase Readiness

03-02 (player V4) y 03-03 (navegación V4) implementan contra los cuerpos ya fijados en validate.mjs — 03-02/03-03 corren en PARALELO (0 overlap de archivos). 03-04 cierra los 2 checks de v4.css.
