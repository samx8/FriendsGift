// src/player/playerV4.js — V4-DRAG/V4-TRACK: núcleo PURO de la fase v4 (patrón seekCore.js:
// top-level 100% libre de window/document/storage — importable desde Node/validate.mjs).
// 1) rectVentana: el clamp del drag mide la VENTANA real (.player-panel), no el HOST — el host es
//    fixed top:0;bottom:0 → su offsetHeight = viewport → clampPos daba maxY=0 y el eje Y quedaba
//    SIEMPRE clamp a 0 (bug "solo horizontal" del usuario — root cause en 03-RESEARCH.md Pitfall 1).
// 2) trackInicialDe/uriDeTrack: el track SIEMPRE real — el bridge NO trae metadata de track
//    (verificado HOY contra iframe_api.e464acc495fccc01143e.js, 03-RESEARCH.md), así que el boot
//    usa track[0] del JSON del sync y el shuffle usa el id que él mismo elige → oEmbed por track.

// Rect de la ventana XP del player (el contenido movible del HOST). Devuelve null si no hay
// .player-panel o sus medidas no son numéricas — el caller decide su fallback (jamás rompe el boot).
export function rectVentana(layer) {
  if (!layer || typeof layer.querySelector !== 'function') return null;
  const ventana = layer.querySelector('.player-panel');
  if (!ventana) return null;
  const w = ventana.offsetWidth;
  const h = ventana.offsetHeight;
  if (!Number.isFinite(w) || !Number.isFinite(h)) return null;
  return { w, h };
}

// Track inicial del boot: el embed arranca en track[0] de la playlist (shuffle-sync v3 →
// src/data/playlist-tracks.json). Lista vacía / no-array / primer elemento no-string → null
// (no-op honesto: la card queda con el fallback punk hasta el primer playback_started).
export function trackInicialDe(ids) {
  if (!Array.isArray(ids) || ids.length === 0) return null;
  return typeof ids[0] === 'string' ? ids[0] : null;
}

// ID de track (22 chars alfanuméricos, patrón RE_URI de trackMeta.js) → URI completa
// 'spotify:track:ID' para el oEmbed (Pitfall 5: la URI bare devuelve oEmbed vacío).
// Todo lo demás → null.
export function uriDeTrack(id) {
  return typeof id === 'string' && /^[A-Za-z0-9]{22}$/.test(id) ? 'spotify:track:' + id : null;
}
