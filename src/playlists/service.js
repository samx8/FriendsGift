// src/playlists/service.js — estado de playlists: activa/default/saved + fallback automático (MUS-04).
// Clave storage: punk:v1:playlists → { activeId: 'id22'|null, defaultId: 'id22'|null, saved: [{id, addedAt}] }
import { DEFAULT_PLAYLIST_URL } from '../config.js';
import { normalizePlaylistId, playlistUri } from './normalize.js';
import { load, save } from '../storage.js';
import { requestLoad } from '../player/playerLayer.js';
import { setEmbedPlaylist } from '../player/embedWindow.js'; // V7-EMBED: la ventana muestra la playlist activa

function estadoDefault() {
  return { activeId: normalizePlaylistId(DEFAULT_PLAYLIST_URL), defaultId: normalizePlaylistId(DEFAULT_PLAYLIST_URL), saved: [] };
}

function esShapeValido(s) {
  return s && typeof s === 'object' && Array.isArray(s.saved);
}

// Boot: lee punk:v1:playlists, valida shape + IDs; si hay basura → fallback a default y RE-ESCRIBE la clave corregida.
export function initPlaylistState() {
  const def = normalizePlaylistId(DEFAULT_PLAYLIST_URL);
  const fallback = { activeId: def, defaultId: def, saved: [] };
  const st = load('playlists', null);
  if (!esShapeValido(st)) { save('playlists', fallback); return fallback; }
  const activeOk = normalizePlaylistId(st.activeId);
  const savedOk = [];
  for (const e of st.saved || []) {
    const id = normalizePlaylistId(e && e.id);
    if (id && !savedOk.some((x) => x.id === id)) savedOk.push({ id, addedAt: typeof e.addedAt === 'number' ? e.addedAt : Date.now() });
  }
  // La default vive en el codigo (config.js), NUNCA en storage: si el usuario estaba
  // parado en una default vieja (no eligio una propia), auto-migra a la default actual.
  const prevDefaultId = normalizePlaylistId(st.defaultId);
  const activaFinal = !activeOk ? def : (prevDefaultId && activeOk === prevDefaultId ? def : activeOk);
  const corregido = {
    activeId: activaFinal, // fallback automatico a la default si la guardada es invalida o desactualizada
    defaultId: def,
    saved: savedOk,
  };
  save('playlists', corregido); // limpiar/reescribir la clave con shape válido (criterio de éxito #5)
  return corregido;
}

// Normaliza el input ANTES de cargar (MUS-03), guarda con dedupe y pide el cambio SIN recrear el embed (R3).
export function setPlaylist(input) {
  const id = normalizePlaylistId(input);
  if (!id) return { ok: false };
  const st = initPlaylistState(); // parte siempre de un estado saneado
  st.activeId = id;
  if (!st.saved.some((e) => e.id === id)) st.saved.push({ id, addedAt: Date.now() }); // dedupe por id
  save('playlists', st);
  requestLoad(playlistUri(id)); // loadEntity directo si ready; si no, pendingLoad (playerLayer)
  return { ok: true, id };
}

// Botón "volver a la default" (MUS-04)
export function resetToDefault() {
  const st = initPlaylistState();
  st.activeId = st.defaultId;
  save('playlists', st);
  if (st.activeId) requestLoad(playlistUri(st.activeId));
}
