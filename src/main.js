import { DEFAULT_PLAYLIST_URL } from './config.js';
import { normalizePlaylistId, playlistUri } from './playlists/normalize.js';
import { initPlayerLayer } from './player/playerLayer.js';
import './styles/player.css';

// Boot interino (plan 01-02): default → player. El plan 01-03 agrega service/gate/collapse/vistas.
const defaultId = normalizePlaylistId(DEFAULT_PLAYLIST_URL);
initPlayerLayer(defaultId ? playlistUri(defaultId) : null);

console.log('⚡ punk boot');
