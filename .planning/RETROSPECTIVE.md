# Retrospective

## Milestone: v1.0 — Regalo de Navidad - Pagina Web Punk 2000s

**Shipped:** 2026-12-22
**Phases:** 4 | **Plans:** 13 | **Tasks:** 34 | **Requirements:** 34/34 v1
**Suite final:** 38 checks (13 al inicio → 38 al cierre), 0 fallas en el cierre

### What Was Built

- Shell SPA singlefile (Vite 8 + vite-plugin-singlefile) abrible por doble click file:// sin flash blanco
- Reproductor de Spotify persistente (iFrame API, un solo createController) con Welcome Gate, colapso CSS-only y selector de playlists con persistencia/fallback
- Carrusel APG de 6 vistas: 3 sliders de texto con fuentes punk, carrusel de fotos lazy, slide Spotify que revela el player, vista TABLEROS
- Tablero de grafiti (vector strokes, spray seeded, undo, export PNG) y tablero de notas (debounce, slots, export)
- Estética zine completa: tokens CSS, texturas feTurbulence, tipografías punk, 13 stickers
- README del regalo que viaja a dist/ (public/LEEME.md)

### What Worked

- **Suite Nyquist evolutiva (needsFiles-gated PENDING):** la suite creció 13→38 checks sin romperse jamás en ningún boundary; cada plan "implementaba PARA PASAR" checks ya declarados — anti false-completion efectivo.
- **Plan-checker con verificación por ejecución:** cazó asserts invertidos, regex charclass sin dígitos y aritmética imposible ANTES de ejecutar (4 rondas de revisión, todas con fix quirúrgico).
- **Modelo de datos antes del draw loop** (requisito literal del ROADMAP): evitó el parche clásico de persistencia de canvas.
- **Archivo del código verbatim en los planes:** los executors copiaron y la suite validó; cero rework de implementación en 13 planes.

### What Was Inefficient

- gsd-tools tiene 4 gotchas con STATE.md hand-maintained (advance-plan no parsea, record-metric inserta fila fuera de tabla, add-decision duplica prefijo/BOM, update-progress no toca percent) — corregidos a mano en cada plan.
- WebSearch caída (HTTP 402) en toda la sesión → fallback a WebFetch de docs oficiales funcionó, pero costó búsquedas explorativas.
- PowerShell (sin &&, encoding UTF-8 mojibake en consola, commits multi-línea rotos) — el patrón "archivos .mjs temporales en Temp/opencode" resolvió la mayoría.

### Patterns Established

- Reglas R1-R3: documento único, player en capa raíz hermana del view-container, loadEntity jamás recrea iframe
- Storage facade única punk:v1:* con coerción/fallback; trazos vectoriales, nunca dataURLs
- Módulos puros importables desde Node (normalize/sliderCore/boardsCore) testeados sin framework
- Checks negativos de literales prohibidos (toDataURL/confirm(/alpha:false/drawImage) como gates permanentes
- Reveal derivado del DOM (findIndex de #playlist-form), jamás de la posición

### Key Lessons

- El requisito más delicado ("la música sigue sonando") se garantizó POR ESTRUCTURA en la Fase 1 y se re-validó por grep en cada commit de las 4 fases.
- Ejecutar los asserts planificados antes de aprobar planes detectó errores invisibles a la lectura (direcciones invertidas, charclass de regex, índices off-by-one).
- La entrega file:// condiciona TODO (singlefile, sin dynamic imports, sin toDataURL) — decidirlo en Wave 0 evitó parches tardíos.

### Cost Observations

- Orquestador + 4 researchers + sintetizador + roadmapper + 4×(researcher/planner/checker/executor/verifier) + audits Mia/Zoe por fase
- SuiteNyquist como único framework de test: cero dependencias npm en runtime
- Notable: 13 planes ejecutados con 0 desviaciones de código no documentadas; el checkpoint humano (audio real, doble click en dispositivo) queda correctamente deferido a UATs pending-human-device-test
