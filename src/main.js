import { initPlaylistState, setPlaylist, resetToDefault } from './playlists/service.js';
import { initPlayerLayer } from './player/playerLayer.js';
import { playlistUri } from './playlists/normalize.js';
import './styles/player.css';

// ── Boot (orden importa): 1) storage → estado saneado · 2) player raíz (createController único) ──
const state = initPlaylistState();
initPlayerLayer(state.activeId ? playlistUri(state.activeId) : null);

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

console.log('⚡ punk boot');
