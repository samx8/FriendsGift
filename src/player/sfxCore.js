// src/player/sfxCore.js — V4-NAV: núcleo PURO del SFX de navegación (patrón seekCore.js:
// top-level 100% libre de window/document y de APIs de audio — importable desde Node/validate.mjs
// para el unit). El WIRING con WebAudio vive en sfx.js (plan 03-03): acá solo la math y el
// coerce del toggle — est02:textures: el SFX es sintetizado, jamás archivos de audio.

// Duración del blip punk (segundos) — corto, telegráfico, estilo corte P5.
export const DURACION_SFX = 0.09;

// Coerce del toggle persistido (punk:v1:sfx { on }) — patrón esTrue de collapse.js (Pitfall 16:
// no confiar en lo que sale del storage). Solo true/'true'/1 encienden; TODO lo demás apaga.
export function esSfxOn(v) {
  return v === true || v === 'true' || v === 1;
}

// Frecuencias del blip doble (Hz): 'prev' desciende G3→D3, 'next' asciende D3→G3.
// Cualquier dir no-'prev' es next (el caller nunca inventa una tercera dirección).
export function notasSfx(dir) {
  return dir === 'prev' ? [196, 147] : [147, 196];
}

// Envolvente exponencial PURA (la math que sfx.js aplica con gain.exponentialRampToValueAtTime):
// 0.12 al inicio → decae a 0.0001 al final del blip. t<=0 → nivel inicial; t>=dur → piso.
// Clamp defensivo [0.0001, 0.12] — jamás 0 exacto (exponentialRamp exige >0).
export function gananciaEn(t) {
  const d = typeof t === 'number' && Number.isFinite(t) ? t : 0;
  if (d <= 0) return 0.12;
  if (d >= DURACION_SFX) return 0.0001;
  const g = 0.12 * Math.pow(0.0001 / 0.12, d / DURACION_SFX);
  return Math.min(Math.max(g, 0.0001), 0.12);
}
