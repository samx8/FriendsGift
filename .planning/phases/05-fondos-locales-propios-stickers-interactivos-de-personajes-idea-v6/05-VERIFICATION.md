---
phase: 05-fondos-locales-propios-stickers-interactivos-de-personajes-idea-v6
verified: 2026-12-23
status: human_needed
must_haves_total: 7
must_haves_verified: 7
gaps: 0
---

# VERIFICATION — Phase 5: Fondos locales propios + stickers interactivos de personajes (idea v6)

**Método:** goal-backward contra el CÓDIGO REAL (no SUMMARYs) — batería de 20 asserts ejecutada en vivo por el verifier + suite Nyquist 84·0·0 ×2 (node directo + build fresco) + sweep 0 violaciones en 19 tokens + Mia VOBO SECURITY ✓ (0 critical/high; 4 moderate = cadena devDep de v5, sin regresión) + Zoe VOBO ✓ (10/10 edge cases: prototype-pollution ids inertes, jerarquía z, bytes dist===public, 1 solo createOscillator).

**Veredicto:** 7/7 must-haves VERIFIED en lo automatizable · 0 gaps · verificación sensorial → 05-05-UAT.md (pending-human-device-test, 12 pasos).

## Must-Haves

### MH-1 — V6-BG-LOCAL: fondos locales con mapeo LOCKED ✓ VERIFIED
Las 5 reglas .bg-vN de v5.css pinta rutas relativas locales `img/bg/*.jpg` — mapeo LOCKED EXACTO: vista1=dookie, vista2=persona5, vista3=ok-computer, vista4 fotos=the-bends, vista6 banda=in-rainbows (decisión v6 — cambia vs Black Parade v5). **0 URLs CDN** (`image-cdn-` === 0 — reemplazo REAL, no override) y la hi-res `ab67616d00008274` sigue PROHIBIDA (0). Los 5 assets existen EN DISCO (public/ y dist/, bytes verificados). Capa v5 INTACTA: fixed inset:0 z-1 grid, crossfade opacity/scale .6s, overlay rgba(13,13,13,.72), grain feTurbulence, vista5 SIN panel (canvas neutro). Wiring bg.js/bgCore/slider.js intacto (disparo único aplicarVistaBg(current) en show()).
Evidencia: batería MH-1a..MH-1e + checks v5bg:urls (cuerpo nuevo)/v5bg:layer/crossfade/offline OK + est02:textures OK (los archivos viven en public/ — invariant 0 en src/).

### MH-2 — Precache PWA de public/img ✓ VERIFIED
`globPatterns: ['**/*.{html,webmanifest,png,md,jpg,webp}']` en vite.config.js (SIN includeAssets — Pitfall 7). dist/sw.js FRESCO manifiesta las 12 entradas img/ (7 fondos jpg + 4 stickers png + dallon.webp); dist/img/ completo (7+5 archivos, bytes EXACTOS de public/ — verificado por Zoe). El modo offline PWA queda completo (la música sigue siendo streaming — honesto en LEEME).
Evidencia: batería MH-2a..MH-2c + checks pwa:manifest-config (string nuevo)/pwa:dist-artifacts (extendido) OK sobre build fresco 699ms.

### MH-3 — V6-STICK: banda de stickers interactivos disciplinada ✓ VERIFIED
EXACTO 5 slots `<img>` ESTÁTICOS en index.html (capa .stkv-layer DESPUÉS de la ♪ — orden aside</aside<♪ intacto) con clases/src EXACTAS del registro congelado stickerCore.js (billie=tr, kira=tl, chico-gafas=bl+diecut, chica-bate=mr, dallon=br) y atributos decorativos (aria-hidden + tabindex="-1" + alt="" + draggable="false"). Capa .stkv-layer **z-40 EXACTO** (bajo #view-nav z-60, ♪/player z-65, wipe/overlay z-90) con contenedor pointer-events:none y stickers pointer-events:auto (patrón #nav-arrows — solo las cajas capturan). **Die-cut LOCKED** en chico-gafas: border 3px solid var(--punk-white) + border-radius 12px + box-shadow + rotate(-3deg) = sticker físico; los transparentes flotan libres. Wiggle SOLO en :hover con `rotate` INDIVIDUAL compositable + glitch `.is-glitch` con `translate` individual + steps(2) — @keyframes 100% compositables (walker canónico: 0 propiedades caras, ambos con transform/opacity). Responsive <768px: mr/tr OCULTOS (visibility:hidden + pointer-events:none — OCULTOS_EN_MOBILE del registro) + height 120→84px. Reduced-motion: animation/transition none. Disciplina: 0 display:none, 0 hex, 0 touch-action, 0 transition:all (sin comentarios — patrón v4size). Jamás sobre texto: posiciones en zonas libres verificadas (bl a bottom:64px POR ENCIMA de la ♪; mr POR DEBAJO de la flecha a calc(50% + 48px)).
Evidencia: batería MH-3a..MH-3g (MH-3d re-verificada con el walker canónico tras detectar que la heurística ad-hoc del verifier mal-extraía los bloques — el check de la suite v6stkv:layer ya lo auditaba en verde) + checks v6stkv:unit (GREEN desde Wave 0)/v6stkv:layer/v6stkv:wire OK + est03:stickers OK (13 stickers decorativos intactos — namespace stkv aislado).

### MH-4 — Wiring class-only con el SFX del sistema ✓ VERIFIED
`initStkv()`: querySelectorAll('.stkv') + guard no-op honesto; click → `dispararSfx('next')` (SFX WebAudio del SISTEMA v4 — LAZY post-gate, toggle punk:v1:sfx compartido; **0 AudioContext propio** en stickers.js; EXACTO 1 createOscillator en todo src/ según Zoe) + classList.add('is-glitch') limpiada en animationend + animationcancel (patrón nav05). mus05: 0 appendChild/innerHTML/removeChild/createElement. main.js diff EXACTO 3 líneas: import v6.css DESPUÉS de v5.css y ANTES de swRegister.js (última capa) + import initStkv + llamada en el boot tras initSfx(). El player NO fue tocado (createController === 1, R2 intacto).
Evidencia: batería MH-4a..MH-4b + check v6stkv:wire OK + mus05:player-static OK.

### MH-5 — Reglas de oro INTOCABLES ✓ VERIFIED (19 tokens + batería)
mus05 (1 createController, 0 appendChild/innerHTML/removeChild/.destroy(/import( en TODO src/) · player en capa raíz nunca desmonta/reparenta (0 cambios en playerLayer/collapse; colapso solo clases compositadas) · transform-only sin display:none del host (0 en player.css/v5.css/v6.css) · toBlob only (0 toDataURL) · sin confirm() · **suite jamás roja en TODAS las fronteras** (81·0·0 → 82·0·0 → 82·2·0 → 82·2·0 → 83·1·0 → 84·0·0 → 84·0·0 ×2 — la 1 corrida roja transitoria ocurrió DENTRO de la ventana de trabajo de 05-03 Task 2 por el conteo display:none sobre comentarios, corregida con el patrón v4size ANTES del commit) · est02 0 archivos imagen/audio en src/ (los assets viven en public/ — invariant vigente) · mus02 playlist default intacta · drawImage === 0 (canvas taint).
Evidencia: sweep 0 violaciones reales (19 tokens, declaraciones sin comentarios) + batería MH-5.

### MH-6 — Suite Nyquist 84·0·0 ✓ VERIFIED
81 checks heredados (todos OK — 0 regresiones) + 3 checks v6: v6stkv:unit (GREEN en Wave 0, 25 asserts) + v6stkv:layer + v6stkv:wire (pasaron al primer corrida de sus artefactos con el contrato corregido). Doble corrida ×2 (node directo + npm run validate con build fresco 699ms/805ms). dist/index.html contiene stkv-layer, banda-bg, urls locales y stkv-diecut.

### MH-7 — Requisitos cubiertos + documentación ✓ VERIFIED
V6-BG-LOCAL → 05-01 (contrato) + 05-02 · V6-STICK → 05-01 (contrato) + 05-03 + 05-04 (los IDs en frontmatter requirements de TODOS los planes; REQUIREMENTS.md marcado por phase complete). LEEME v6 en public/LEEME.md (viaja al dist): fondos propios sin internet, stickers interactivos, die-cut, móvil, PWA offline completo + nota honesta en el bullet v5 desactualizado.

## Requirements Traceability

| Req ID | Plan(s) | Evidencia automatizada | Status |
|--------|---------|------------------------|--------|
| V6-BG-LOCAL | 05-01 (contrato), 05-02 | v5bg:urls (cuerpo nuevo) + pwa:manifest-config + pwa:dist-artifacts + batería MH-1/MH-2 | ✓ SATISFIED |
| V6-STICK | 05-01 (contrato), 05-03, 05-04 | v6stkv:unit/layer/wire + batería MH-3/MH-4 + Zoe 10/10 | ✓ SATISFIED |

## Human Verification Needed (sensorial — dispositivo del receptor)

Los 12 pasos de 05-05-UAT.md (pending-human-device-test): fondos offline reales bajo file:// sin red, crossfade sensorial, wiggle/glitch/SFX percibidos por sticker, look físico del die-cut, nunca-sobre-texto con el player arrastrado encima, toggle de sonido respetado, móvil 375px (2 ocultos + 3 reducidos), reduce-motion, PWA offline completo, persistencia v5. **Ninguno bloquea el cierre en lo automatizable** (patrón 01-04/02-03/03-05/04-05-UAT.md).

## Gaps

Ninguno — 0 gaps automatizables.
