// src/player/embedWindow.js — V7-EMBED: ventana aparte que MUESTRA la playlist de Spotify.
// Display-only: iframe PLANO (fuera del SDK) => sin autoplay jamas; el audio vive SOLO en el
// iframe del player (R2/mus05: el controller sigue siendo unico). La fuente se actualiza con
// la playlist activa (service.js => setEmbedPlaylist) sin tocar el player.
const SRC = (id) => `https://open.spotify.com/embed/playlist/${encodeURIComponent(id)}?utm_source=generator&theme=0`;

export function setEmbedPlaylist(id) {
  if (typeof document === 'undefined') return; // importable desde Node (validate)
  const frame = document.getElementById('embed-display');
  if (!frame || !id) return;
  const proxima = SRC(id);
  if (frame.getAttribute('src') !== proxima) frame.setAttribute('src', proxima); // sin writes si es la misma
}

export function initEmbedWindow(id) {
  setEmbedPlaylist(id);
}
