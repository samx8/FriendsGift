import './styles/fonts.css';    // V7-FONTS: @font-face locales ANTES de tokens
import './styles/tokens.css';    // PRIMERO (define las variables EST-01/04/05/06)
import './styles/textures.css';  // texturas .noise/.cardboard/.paper (EST-02)
import { initPlaylistState, setPlaylist, resetToDefault } from './playlists/service.js';
import { initPlayerLayer } from './player/playerLayer.js';
import { initGate } from './player/gate.js';
import { initCollapse } from './player/collapse.js';
import { initPlayerDrag } from './player/drag.js';
import { initEmbedWindow } from './player/embedWindow.js'; // V7-EMBED: ventana playlist display-only
import { initEmbedDrag } from './player/embedDrag.js'; // V7-EMBED: arrastrable como el player
import { initSfx } from './player/sfx.js'; // V4-NAV: toggle del SFX de navegación (el disparo lo hace slider.js)
import { initSlider } from './views/slider.js';
import { initBoards } from './views/boards/boards.js';
import { initBanda } from './playlists/banda.js';
import { initStkv } from './views/stickers.js';
import { initParallax } from './views/parallax.js';
import { initLightbox } from './views/lightbox.js'; // V7: zoom de fotos/dibujos // V7-PARALLAX: fondos que siguen al mouse // V6-STICK: click → SFX sistema + glitch (wiring class-only)
import { playlistUri } from './playlists/normalize.js';
import './styles/player.css';
import './styles/shell.css';
import './styles/slides.css';  // sliders punk: glitch/tipografía por-slide/dots/carrusel (NAV-01..07)
import './styles/boards.css';  // tableros punk: canvas touch-action/toolbar/notas/overlay (GRAF/NOTE)
import './styles/stickers.css';  // EST-03: stickers/collage zine (última capa de cascada)
import './styles/xp.css';  // V3-XP: chrome ventana XP vendorizado/scoped (después de stickers, antes de responsive)
import './styles/p5.css';  // V3-P5: capa P5 (diagonales/estrellas/cortes/jagged/cursors/wipe)
import './styles/responsive.css';  // V2-RESP: capa responsive (después de stickers — nueva penúltima hasta uiux)
import './styles/uiux.css';  // V2-UIUX: ÚLTIMA capa (focus/hover/micro-detalles transversales)
import './styles/v4.css';  // V4-FULL/UIUX/STICK: ÚLTIMA capa (full viewport + jerarquía clamp + stickers sin overlap)
import './styles/v5.css';  // V5-NOTE/V5-BG: ÚLTIMA capa de la cascada (pineado + backgrounds)
import './styles/v6.css';  // V6-STICK: ÚLTIMA capa de la cascada (stickers interactivos de personajes)
import './player/swRegister.js';  // V2-PWA: registro SW con guard file:// (bajo file:// ni se intenta)

// ── Boot (todo síncrono, en este orden) ──
// 1) storage → estado de playlists saneado (fallback a default si hay basura)
const state = initPlaylistState();
// 2) player raíz persistente (createController ÚNICO; null → modo offline sin embed)
initPlayerLayer(state.activeId ? playlistUri(state.activeId) : null);
// 3) colapso persistido — aplicar MIENTRAS el gate cubre la pantalla (sin FOUC)
initCollapse();
initPlayerDrag(); // V3-DRAG: clamp de boot del player (posición persistida punk:v1:playerPos)
initEmbedWindow(state.activeId); // V7-EMBED: la playlist visible en su ventana propia (sin autoplay)
initEmbedDrag(); // V7-EMBED: posicion persistida punk:v1:embedPos
// 4) sliders de contenido (nav botones/dots/teclado/swipe + fotos + reveal del player en la vista 5)
initSlider();
initSfx(); // V4-NAV: wiring del toggle de sonido (el AudioContext es LAZY en el primer disparo post-gate)
initStkv(); // V6-STICK: stickers interactivos (click → dispararSfx + is-glitch — LAZY post-gate por el sistema)
initLightbox(); // V7: zoom de fotos/dibujos
initParallax(); // V7-PARALLAX: fondos que siguen al mouse (solo listeners + rAF, pasivo)
// 5) tableros grafiti + notas (canvas/notas wiring toggle-only — el guard NAV-03 ya cubre canvas/textarea)
initBoards();
// 6) banda sonora bajo el embed (V3-BANDA: activa oEmbed + guardadas clickeables, slots estáticos)
initBanda(state);
// 7) Welcome Gate AL FINAL: entrada UI — la música arranca al llegar al slide banda sonora (V7-GATE)
initGate();

// ── Selector provisional de playlists (MUS-03/04). UI definitiva: Phase 2. Sin alert/confirm nativos. ──
const form = document.getElementById('playlist-form');
const input = document.getElementById('playlist-input');
const msg = document.getElementById('playlist-msg');
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const r = setPlaylist(input.value.trim());
  if (!r.ok) { msg.textContent = 'URL no válida — pegá una URL de playlist PÚBLICA de Spotify'; return; }
  msg.textContent = '';
  input.value = '';
});
document.getElementById('playlist-reset').addEventListener('click', () => { resetToDefault(); msg.textContent = ''; });
