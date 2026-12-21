// src/playlists/normalize.js — puro, sin dependencias del DOM (se importa desde validate.mjs en Node).
// Toda entrada (URL completa con ?si=, URL con locale /intl-es/, URI, ID desnudo) → ID canónico de 22 chars.
// Guardar SOLO el ID en storage; derivar URI con playlistUri() para la API (Pitfall 5).
const ID_RE = /^[A-Za-z0-9]{22}$/;

export function normalizePlaylistId(input) {
  if (typeof input !== 'string') return null;
  const s = input.trim();
  if (ID_RE.test(s)) return s; // ID desnudo
  const uri = s.match(/^spotify:playlist:([A-Za-z0-9]{22})$/i); // URI completa
  if (uri) return uri[1];
  // URL — incluye variante con locale: open.spotify.com/intl-es/playlist/... y /user/X/playlist/...
  const url = s.match(/open\.spotify\.com(?:\/intl-[a-zA-Z-]+)?\/(?:playlist|user\/[^/]+\/playlist)\/([A-Za-z0-9]{22})/);
  if (url) return url[1];
  return null; // incluye spotify.link (acortadores) → rechazados (requieren redirect no resoluble client-side)
}

export const playlistUri = (id) => `spotify:playlist:${id}`;
