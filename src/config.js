// ══════════════════════════════════════════════════════════════════
//  ⚠⚠⚠  PEGÁ ACÁ LA PLAYLIST DE SPOTIFY  ⚠⚠⚠
//  Acepta URL completa (con ?si=...), URI spotify:playlist:... o ID de 22 chars.
//  La playlist debe ser PÚBLICA para embeberse.
// ══════════════════════════════════════════════════════════════════
export const DEFAULT_PLAYLIST_URL = 'https://open.spotify.com/playlist/3ireYkOVjK08uKwmUKOo8p'; // playlist default del regalo (pública) — el receptor agregará más canciones

// ══════════════════════════════════════════════════════════════════
//  ⚠⚠⚠  PEGÁ ACÁ TUS FOTOS (src o URL real) + CAPTIONS ⚠⚠⚠
//  6 entradas { src, caption, alt }. `src` acepta: data-URI (como los
//  placeholders de abajo), ruta relativa 'fotos/mi-foto.jpg' o URL.
//  Los captions van estilo zine: una frase corta, minúsculas, tu voz.
// ══════════════════════════════════════════════════════════════════
const punkFoto = (label) => 'data:image/svg+xml,' + encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="360">` +
  `<rect width="480" height="360" fill="#1a1a1a"/>` +
  `<rect x="8" y="8" width="464" height="344" fill="none" stroke="#e01e1e" stroke-width="6"/>` +
  `<text x="240" y="180" text-anchor="middle" fill="#f2efe9" font-size="26" font-family="monospace" transform="rotate(-3 240 180)">${label}</text>` +
  `</svg>`);
export const DEFAULT_PHOTOS = [
  { src: 'img/fotos/foto1.jpg', alt: 'Foto 1' },
  { src: 'img/fotos/foto2.jpg', alt: 'Foto 2' },
  { src: 'img/fotos/foto3.jpg', alt: 'Foto 3' },
  { src: 'img/fotos/foto4.jpg', alt: 'Foto 4' },
];

// V7: dibujos de Ale para la ventana DIBUJOS ENERGY (slide fotos) — pegá las imágenes acá
export const DEFAULT_DIBUJOS = [
  { src: 'img/dibujos/dibujo1.jpg', alt: 'Dibujo 1' },
  { src: 'img/dibujos/dibujo2.jpg', alt: 'Dibujo 2' },
  { src: 'img/dibujos/dibujo3.jpg', alt: 'Dibujo 3' },
  { src: 'img/dibujos/dibujo4.jpg', alt: 'Dibujo 4' },
];
