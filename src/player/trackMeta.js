// src/player/trackMeta.js — metadata de track/carátula vía oEmbed (V2-PLAYER).
// La IFrame API real (bridge 2026, verificado en 01-RESEARCH.md) NO expone eventos de cambio de tema ni metadata:
// el único campo disponible es playingURI (playback_started/playback_update) → oEmbed público
// (CORS *, sin auth, verificado HTTP 200). Módulo PURO importable en Node (fetch inyectable).
const RE_URI = /^spotify:(track|album|playlist|episode|show):([A-Za-z0-9]{22})$/;

// Pitfall 5 (research): la URI bare spotify:track:ID devuelve oEmbed VACÍO → transformar a URL completa.
export function oembedUrl(uri) {
  const m = RE_URI.exec(typeof uri === 'string' ? uri : '');
  return m ? `https://open.spotify.com/oembed?url=https://open.spotify.com/${m[1]}/${m[2]}` : null;
}

// Fallback punk (patrón punkFoto de config.js): data-URI SVG, cero assets.
export const CARATULA_PUNK = 'data:image/svg+xml,' + encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96">` +
  `<rect width="96" height="96" fill="#1a1a1a"/>` +
  `<rect x="6" y="6" width="84" height="84" fill="none" stroke="#e01e1e" stroke-width="4"/>` +
  `<text x="48" y="54" text-anchor="middle" fill="#f2efe9" font-size="11" font-family="monospace">PUNK</text></svg>`);

const cache = new Map(); // url → { title, thumbnail_url } (solo resultados OK; errores NO se cachean)

export async function resolveMeta(uri, fetchImpl = globalThis.fetch) {
  const url = oembedUrl(uri);
  if (!url || typeof fetchImpl !== 'function') return null;
  if (cache.has(url)) return cache.get(url);
  try {
    const res = await fetchImpl(url);
    if (!res || !res.ok) return null;
    const data = await res.json();
    if (!data || typeof data.title !== 'string' || typeof data.thumbnail_url !== 'string') return null;
    const meta = { title: data.title, thumbnail_url: data.thumbnail_url };
    cache.set(url, meta);
    return meta;
  } catch {
    return null; // sin red / respuesta rara → fallback punk en el llamador (jamás excepción)
  }
}
