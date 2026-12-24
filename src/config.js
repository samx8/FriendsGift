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
  { src: punkFoto('FOTO 1 — pegá tu foto acá'), caption: 'la primera vez que...', alt: 'Foto 1 pendiente' },
  { src: punkFoto('FOTO 2 — pegá tu foto acá'), caption: 'ese recital que...', alt: 'Foto 2 pendiente' },
  { src: punkFoto('FOTO 3 — pegá tu foto acá'), caption: 'remera pintada a mano...', alt: 'Foto 3 pendiente' },
  { src: punkFoto('FOTO 4 — pegá tu foto acá'), caption: 'el muro del ensayo...', alt: 'Foto 4 pendiente' },
  { src: punkFoto('FOTO 5 — pegá tu foto acá'), caption: 'afiche de la primera...', alt: 'Foto 5 pendiente' },
  { src: punkFoto('FOTO 6 — pegá tu foto acá'), caption: 'nosotros, ruidosos...', alt: 'Foto 6 pendiente' },
];

// V7: dibujos de Ale para la ventana DIBUJOS ENERGY (slide fotos) — pegá las imágenes acá
export const DEFAULT_DIBUJOS = [
  { src: punkFoto('DIBUJO 1 - pegá tu dibujo acá'), caption: 'el dibujito de navidad pasada...', alt: 'Dibujo 1 pendiente' },
  { src: punkFoto('DIBUJO 2 - pegá tu dibujo acá'), caption: 'el de la guitarra...', alt: 'Dibujo 2 pendiente' },
  { src: punkFoto('DIBUJO 3 - pegá tu dibujo acá'), caption: 'nosotros dos...', alt: 'Dibujo 3 pendiente' },
  { src: punkFoto('DIBUJO 4 - pegá tu dibujo acá'), caption: 'el que hiciste en el rato libre...', alt: 'Dibujo 4 pendiente' },
  { src: punkFoto('DIBUJO 5 - pegá tu dibujo acá'), caption: 'cualquier garabato lindo...', alt: 'Dibujo 5 pendiente' },
  { src: punkFoto('DIBUJO 6 - pegá tu dibujo acá'), caption: 'el próximo que hagas...', alt: 'Dibujo 6 pendiente' },
];
