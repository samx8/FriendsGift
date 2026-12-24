// src/views/bgCore.js — V5-BG: núcleo PURO del mapeo vista→cover de fondo (patrón sliderCore.js:
// top-level 100% libre de window/document/storage — importable desde Node/validate.mjs).
// El wiring class-only vive en bg.js (04-04); el HTML/CSS de la capa .banda-bg también.
// Mapeo FIJO (decisión del usuario, idea-v5 item 3):
//   vista1=Dookie · vista2=PERSONA5 OST · vista3=OK Computer · vista4=fotos=The Bends
//   vista5=banda sonora → American Idiot (V7: tenía null — era el único slider sin bg)
//   vista6=banda → The Black Parade (elegida sobre In Rainbows por variedad de bandas — RESEARCH)

// Clase del panel activo por vista (1..6). null = ningún panel encendido (fallback a texturas punk).
export const CLASES_BG = ['bg-v1', 'bg-v2', 'bg-v3', 'bg-v4', 'bg-v5', 'bg-v6']; // V7: vista5 = American Idiot (faltaba bg)

// n (número entero 1..6) → clase del panel de fondo o null. Todo lo demás → null
// (Number.isInteger('3') es false → strings no pasan; NaN/0/7/3.5/null/undefined → null).
// Idempotente y jamás lanza: el boot y show() pueden llamarla con cualquier cosa.
export function claseBgDeVista(n) {
  if (!Number.isInteger(n) || n < 1 || n > 6) return null;
  return CLASES_BG[n - 1];
}
