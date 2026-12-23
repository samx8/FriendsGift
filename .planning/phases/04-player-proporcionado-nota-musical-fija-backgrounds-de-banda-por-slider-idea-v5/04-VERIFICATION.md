---
phase: 04-player-proporcionado-nota-musical-fija-backgrounds-de-banda-por-slider-idea-v5
verified: 2026-12-23
status: human_needed
must_haves_total: 8
must_haves_verified: 8
gaps: 0
---

# VERIFICATION — Phase 4: Player proporcionado + nota musical fija + backgrounds de banda por slider (idea v5)

**Método:** goal-backward contra el CÓDIGO REAL (no SUMMARYs) — batería de 38 asserts ejecutada en vivo por el verifier + suite Nyquist 81·0·0 ×2 + Mia VOBO SECURITY ✓ + Zoe VOBO ✓ (25/25 edge cases).

**Veredicto:** 8/8 must-haves VERIFIED en lo automatizable · 0 gaps · verificación sensorial → 04-05-UAT.md (pending-human-device-test).

## Must-Haves

### MH-1 — V5-PROP: geometría del panel bien proporcionada ✓ VERIFIED
Panel 382px exacto (352 embed + 30 chrome — fin del desborde de 2px del content-box), cover cuadrada 64×64, texto/progreso a 336px con ellipsis, 5 botones nowrap centrados (252px < 336px). Compacto per v4 INTACTO (scale .8 card, cover 64, btn 44, embed 352×352 MUS-01).
Evidencia: regex asserts sobre player.css + aritmética viva 382/336/252 (Zoe) + check v5prop:geometry OK.

### MH-2 — V5-NOTE: ♪ pineada FIJA esquina inferior izquierda ✓ VERIFIED
La ♪ es HERMANA POSTERIOR del aside (iAside < iAsideEnd < iToggle en index.html) — FUERA del HOST transformado: position:fixed ancla al viewport real, matemáticamente NO puede flotar con el drag. Pin left:10px bottom:10px z-65, 44px WCAG, horizontal-tb. V4-HIDE preservado por selector hermano adyacente (v4hide:reveal-banda OK). Regla muerta descendente eliminada. collapse.js intacto (querySelector global).
Evidencia: prueba estructural en vivo (true) + check v5note:pin OK + suite.

### MH-3 — V5-BG: background crossfade entre sliders con carátulas verificadas ✓ VERIFIED
Capa .banda-bg (aria-hidden) como primer hijo de body, fixed inset:0 z-index:-1 (bajo TODO el contenido), 5 paneles estáticos grid-area 1/1 SIN bg-v5 (tableros neutros para el canvas). Crossfade opacity/scale .6s solo compositadas + overlay oscuro rgba(13,13,13,.72) + grain feTurbulence + reduced-motion. Las 5 URLs EXACTAS hardcodeadas tras curl 200 EN VIVO por el executor (dookie/persona5-fa/okcomputer/thebends/blackparade); 0 hi-res (404). Wiring class-only: aplicarVistaBg(current) único punto en show(); bg.js con guard, 0 DOM generado.
Evidencia: checks v5bg:layer/crossfade/urls/offline OK + batería del verifier.

### MH-4 — Reglas de oro INTOCABLES ✓ VERIFIED (8 tokens)
mus05 (1 createController, 0 appendChild/innerHTML/removeChild/.destroy(/import( en TODO src/) · player en capa raíz nunca desmonta/reparenta (0 createElement en código src/player; colapso/ocultación solo clases compositadas) · transform-only sin display:none del host (0 en player.css/v5.css) · toBlob only (0 toDataURL) · sin confirm() · suite jamás roja en TODAS las fronteras (74·0·0 → 75·0·0 → 74·7·0 → 76·5·0 → 81·0·0 → 81·0·0 ×2) · est02 0 archivos imagen/audio en src/ · mus02 playlist default intacta · z-65 del player intacto.
Evidencia: sweep con 0 violaciones + batería del verifier + aritmética monótona documentada en SUMMARYs.

### MH-5 — V5-STICK diferido ✓ VERIFIED
Sin stickers de personajes en esta fase (0 st-v5 en HTML/CSS). El diferido está anotado en idea-v5.md y STATE.md para v6 (cuando el usuario pase las imágenes: fase propia con data-URI o public/, est02 exige 0 archivos imagen en src/).

### MH-6 — Suite Nyquist 81·0·0 ✓ VERIFIED
74 checks heredados + 7 v5 (1 unit GREEN en Wave 0 + 6 needsFiles-gated pasados al primer corrida de sus artefactos). Doble corrida ×2 (node directo + npm run validate con build fresco). dist/index.html contiene banda-bg y player-toggle.

### MH-7 — Requisitos cubiertos ✓ VERIFIED
V5-PROP → 04-02 · V5-NOTE → 04-03 · V5-BG → 04-04 (los 3 IDs en frontmatter requirements; el roadmap del phase los declara y cada uno tiene implementación + check en verde). V5-STICK fuera de alcance.

### MH-8 — Documentación de entrega ✓ VERIFIED
LEEME v5 en public/LEEME.md (viaja al dist en cada build): nota fija, proporciones, fondos de banda, aviso offline honesto.

## Requirements Traceability

| Req ID | Plan | Evidencia automatizada | Status |
|--------|------|------------------------|--------|
| V5-PROP | 04-02 | v5prop:geometry + v4size:compacto + aritmética 382/336/252 | ✓ SATISFIED |
| V5-NOTE | 04-03 | v5note:pin + v4hide:reveal-banda (hermano) + prueba estructural | ✓ SATISFIED |
| V5-BG | 04-04 | v5bg:unit/layer/crossfade/urls/offline + curl 200 ×5 EN VIVO | ✓ SATISFIED |

## Human Verification Needed (sensorial — dispositivo del receptor)

Los 10 pasos de 04-05-UAT.md (pending-human-device-test): crossfade sensorial + legibilidad sobre cada cover, proporción percibida del panel, ♪ accesible tras arrastrar, persistencia visual, fallback offline real sin red, móvil 375px. **Ninguno bloquea el cierre en lo automatizable** (patrón 01-04/02-03/03-03/04-03/03-05-UAT.md).

## Gaps

Ninguno — 0 gaps automatizables.
