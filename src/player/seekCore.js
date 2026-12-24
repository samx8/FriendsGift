// src/player/seekCore.js — V3-PLAYER: math del seek y del shuffle, módulo PURO (patrón sliderCore.js:
// top-level 100% libre de window/document — importable desde Node/validate.mjs para el unit).
// Superficie REAL de la IFrame API verificada hoy (02-RESEARCH.md, docs + bridge e464acc):
//   seek(timestampInSeconds) EXISTE (this.seek = (timestampInSeconds) => … command "seek");
//   los seek direccionales / next / prev del bridge NO existen (0 ocurrencias) — los botones ±
//   hacen la math acá y llaman controller.seek(seconds) clampado.

// Convierte la posición actual (ms, de playback_update) ± delta (segundos) a SEGUNDOS clampados
// a [0, duración]. position faltante/no-numérica → 0 base; duration faltante → Infinity (sin tope).
export function seekSeconds({ positionMs, durationMs, delta }) {
  const pos = Number.isFinite(positionMs) ? positionMs / 1000 : 0;
  const dur = Number.isFinite(durationMs) ? durationMs / 1000 : Infinity;
  return Math.min(Math.max(pos + delta, 0), Math.max(dur, 0));
}

// Track aleatorio del JSON del sync (V3-SYNC). rand inyectable para el unit. Lista vacía / no-array
// → null (no-op honesto: el botón queda deshabilitado en la UI, jamás finge comportamiento).
export function pickRandomTrack(ids, rand = Math.random) {
  if (!Array.isArray(ids) || ids.length === 0) return null;
  return ids[Math.floor(rand() * ids.length)];
}

// Track vecino para next/prev (wrap-around). uri actual (playingURI 'spotify:track:ID') → índice en
// ids; uri desconocida/no-listada → next: primera / prev: última (honesto, sin inventar estado).
// Lista vacía / no-array → null (no-op honesto, patrón pickRandomTrack). dir ≥ 0 → siguiente.
export function trackVecino(uri, ids, dir) {
  if (!Array.isArray(ids) || ids.length === 0) return null;
  const paso = dir >= 0 ? 1 : -1;
  const id = typeof uri === 'string' ? (uri.match(/[A-Za-z0-9]{22}(?![A-Za-z0-9])/) || [])[0] : null;
  const i = id ? ids.indexOf(id) : -1;
  if (i === -1) return paso > 0 ? ids[0] : ids[ids.length - 1];
  return ids[(i + paso + ids.length) % ids.length];
}
