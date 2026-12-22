---
phase: 01-responsive-pwa-rejigue-ui-ux-idea-v2
plan: 02
subsystem: pwa
tags: [pwa, vite-plugin-pwa, workbox, service-worker, manifest, offline, png, file-guard]

# Dependency graph
requires:
  - phase: 01-01 (Wave 0 mismo phase)
    provides: "10 checks Nyquist v2 needsFiles-gated (tool:pwa-config, pwa:manifest-config, pwa:file-guard, pwa:icons, pwa:dist-artifacts) + allowlist PWA en build:dist + mus02:config"
  - phase: v1.0 (milestone shipped)
    provides: "build singlefile con base './' (vite-plugin-singlefile 2.3.4), suite validate.mjs, public/LEEME.md con contrato readme:gift"
provides:
  - "dist/ servible por http(s) instalable como PWA: manifest.webmanifest + sw.js (precacheAndRoute, 10 entries) + workbox-*.js + 3 iconos punk"
  - "src/player/swRegister.js: registro manual via virtual:pwa-register con guard de protocolo https/localhost/127.0.0.1 — bajo file:// el registro ni se intenta (doble click sin errores de consola)"
  - "scripts/gen-pwa-icons.mjs: encoder PNG minimo (node:zlib + CRC32 manual) que regenera los iconos rojo/negro de tokens.css sin dependencias ni imagenes externas"
  - "public/LEEME.md con seccion 'Dos modos de entrega (v2)' (file:// fisico sin SW / PWA hosteada con shell offline y audio honesto) — viaja a dist/ en cada build"
  - "vite.config.js ampliado: VitePWA (autoUpdate, injectRegister null, manifest REGALO PUNK, globPatterns html/webmanifest/png/md, navigateFallback) coexistiendo con base './' + viteSingleFile INTACTOS"
affects: [01-03 (playerCard/trackMeta), 01-04 (responsive), 01-05 (uiux), entrega/UAT del regalo]

# Tech tracking
tech-stack:
  added: [vite-plugin-pwa 2.0.0 (+ workbox-build 7.4.1 transitivo, 323 paquetes npm)]
  patterns: [registro manual SW con guard de protocolo (Pattern 2 del research), TAREA ATOMICA plugin (install+config+guard en 1 commit), encoder PNG sin deps (chunks IHDR/IDAT/IEND + CRC32), globPatterns sin js/css por singlefile]

key-files:
  created: [scripts/gen-pwa-icons.mjs, src/player/swRegister.js, public/pwa-192.png, public/pwa-512.png, public/pwa-maskable-512.png]
  modified: [vite.config.js, src/main.js, package.json, package-lock.json, public/LEEME.md]

key-decisions:
  - "injectRegister: null + registro 100% manual via virtual:pwa-register bajo guard de protocolo — el auto-inject del plugin no tiene guard y lanza TypeError bajo file:// (Pitfall 4 del research)"
  - "TAREA ATOMICA del plugin PWA: npm install + vite.config.js + swRegister.js + import en main.js en UN solo commit — la suite jamas vio estado intermedio (39·9·0 → 43·5·0)"
  - "workbox.globPatterns SIN js/css (singlefile ya los inlinó y los borra de dist/) y SIN includeAssets (Pitfall 7: duplicados en precache) — precache limpio de 10 entries"
  - "Iconos punk como encoder PNG minimo en scripts/gen-pwa-icons.mjs (node:zlib + CRC32 manual RFC 2083, colores EXACTOS de tokens.css #0d0d0d/#e01e1e) — cero deps, regenerables, en public/ jamas src/"

patterns-established:
  - "Guard de protocolo para SW: esServible = https: || localhost || 127.0.0.1 — patron para cualquier API que exija secure context"
  - "Iconos/Assets generados por script commiteado en scripts/ (regenerables, reproducibles, sin binarios fuente)"

requirements-completed: [V2-PWA, V2-TOOL]

# Metrics
duration: 4 min
completed: 2026-12-22
---

# Phase 1 (v2) Plan 02: PWA instalable coexistiendo con file:// Summary

**PWA instalable con vite-plugin-pwa 2.0.0 sobre el build singlefile intacto: manifest punk REGALO, sw.js con precacheAndRoute (10 entries), guard file:// en el registro manual e iconos rojo/negro generados por script sin dependencias**

## Performance

- **Duration:** 4 min (288 s)
- **Started:** 2026-12-22T20:39:08Z
- **Completed:** 2026-12-22T20:43:56Z
- **Tasks:** 3
- **Files modified:** 10

## Accomplishments
- dist/ es instalable como PWA: `manifest.webmanifest` (446 B) + `sw.js` (precacheAndRoute, 10 entries · 60.62 KiB) + `workbox-9c191d2f.js` + link relativo `./manifest.webmanifest` inyectado en el index.html singlefile (50.18 kB) + 3 iconos punk
- El doble click file:// sigue funcionando SIN errores de consola de SW: `src/player/swRegister.js` con guard `https:`/`localhost`/`127.0.0.1` — bajo file:// el registro ni se intenta (constraint bloqueado del PRD respetado)
- Iconos punk (192/512/512-maskable) generados por `scripts/gen-pwa-icons.mjs`: encoder PNG minimo con node:zlib + CRC32 manual, colores EXACTOS de tokens.css (#0d0d0d fondo, #e01e1e marco 8% + franjas diagonales), maskable-safe full-bleed
- LEEME documenta los DOS modos de entrega con honestidad sobre el audio (embed streaming SIEMPRE necesita red; shell/activos SI cachean) — los 9 needles de readme:gift intactos via append-only
- Decisiones v1 del build INTACTAS: `base: './'` + `viteSingleFile()` verbatim en vite.config.js (checks infra:vite-config y build:dist en verde toda la corrida)

## Task Commits

Each task was committed atomically:

1. **Task 1: Iconos punk PWA generados por script** - `e8b1978` (feat)
2. **Task 2: TAREA ATOMICA del plugin PWA (npm install + vite.config + swRegister.js + import)** - `0c79bc1` (feat)
3. **Task 3: LEEME — seccion Dos modos de entrega** - `78bf65e` (docs)

**Plan metadata:** *(este commit docs va al final de la ejecución)*

## Files Created/Modified
- `scripts/gen-pwa-icons.mjs` — encoder PNG minimo (IHDR/IDAT/IEND + CRC32), regenera los 3 iconos punk sin deps
- `public/pwa-192.png` (945 B), `public/pwa-512.png` (3879 B), `public/pwa-maskable-512.png` (3879 B) — iconos rojo/negro, firma PNG valida, maskable full-bleed
- `vite.config.js` — ampliado con VitePWA (manifest punk + workbox globPatterns + navigateFallback + devOptions off); base './' y viteSingleFile INTACTOS, SIN includeAssets
- `src/player/swRegister.js` — registro SW manual con guard de protocolo (file:// ni intenta)
- `src/main.js` — UNA linea de import tras stickers.css (boot intacto: storage → player → collapse → slider → boards → gate)
- `package.json` / `package-lock.json` — solo suma `"vite-plugin-pwa": "^2.0.0"` en devDependencies (git diff verificado)
- `public/LEEME.md` — append-only de la seccion "Dos modos de entrega (v2)" (viaja a dist/LEEME.md en cada build)

## Decisions Made
- `injectRegister: null` + registro manual bajo guard: el template auto del plugin solo chequea `'serviceWorker' in navigator` (sin guard de protocolo) — manual es el unico camino seguro para coexistir con file://
- TAREA ATOMICA aplicada literalmente: la suite jamas vio el plugin instalado sin config ni config sin guard (regla de oro del proyecto)
- globPatterns `['**/*.{html,webmanifest,png,md}']` sin js/css y SIN includeAssets: precache limpio (10 entries) sin duplicados (Pitfall 7)
- Iconos como script commiteado (no generador npm): cero devDeps extra, reproducible, arte deterministico desde tokens.css

## Deviations from Plan

None - plan executed exactly as written. Los 3 tasks pasaron sus checks al primer corrida (patron verbatim: los cuerpos de los checks de Wave 0 son contrato y los artefactos se implementaron EXACTAMENTE para pasarlos).

**Auto-aprobaciones auto-mode:** este plan no contiene checkpoints (`type="checkpoint:*"` = 0) — no hubo checkpoints que auto-aprobar. Las fronteras de suite fueron verificadas automaticamente en cada task.

## Issues Encountered
- Ninguno que bloqueara: suite 39·9·0 (T1) → 43·5·0 (T2) → 43·5·0 (T3), JAMAS roja, exit 0 en las 4 corridas.
- Descubrimiento out-of-scope (NO arreglado, registrado en `deferred-items.md` del phase dir): `npm audit` reporta 4 vulnerabilidades moderadas en dependencias transitivas de vite-plugin-pwa/workbox + warning deprecacion glob@11 — advisories del registry sobre tooling, sin impacto en build/suite; decision de mantenimiento posterior.

## User Setup Required

None - no external service configuration required. (Verificar instalacion PWA real en un dispositivo requiere servir dist/ por http(s) — `npx serve dist` — queda como paso UAT pending-human-device-test.)

## Next Phase Readiness
- V2-PWA y V2-TOOL entregados con sus 5 checks en ✅ (tool:pwa-config, pwa:manifest-config, pwa:file-guard, pwa:icons, pwa:dist-artifacts) — evidencia anti false-completion de la suite (43·5·0)
- `requirements mark-complete` no encontro `.planning/REQUIREMENTS.md` (no existe para v2; los IDs viven en ROADMAP/idea-v2) — el frontmatter `requirements-completed: [V2-PWA, V2-TOOL]` queda registrado aca
- Ready for 01-03: playerCard.js + trackMeta.js (V2-PLAYER/V2-EMBED) — gates pendientes: resp:responsive (01-04), uiux:polish (01-05), embed:css-only + player:card + trackmeta:unit (01-03)
- El shell offline de la PWA ya cachea LEEME.md (globPatterns .md) — el LEEME nuevo viaja al precache en cada build

---
*Phase: 01-responsive-pwa-rejigue-ui-ux-idea-v2*
*Completed: 2026-12-22*

## Self-Check: PASSED

- 9/9 archivos clave FOUND en disco (5 creados + 4 modificados + SUMMARY)
- 3/3 commits de task FOUND (e8b1978, 0c79bc1, 78bf65e)
- Suite final verificada: `VALIDACIÓN: 43 ok · 5 pendientes · 0 fallas`, exit 0 (dos corridas consecutivas de `npm run validate`)
