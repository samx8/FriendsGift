// src/playlists/banda.js — V3-BANDA: banda sonora bajo el embed (vista 5).
// La playlist ACTIVA (nombre + carátula via oEmbed, fallback CARATULA_PUNK) + las playlists
// GUARDADAS de punk:v1:playlists saved[] como cards clickeables → setPlaylist(id) (R3: cero
// recreación del embed). CONSTRAINT del research: el listado track-por-track NO es posible sin
// Web API+OAuth — el listado realista es activa + guardadas como cards.
// mus05: los slots son ESTÁTICOS en index.html (patrón note-card) — el JS SOLO togglea hidden y
// setea textContent/atributos. Cap honesto BANDA_MAX + contador "+X más".
import { initPlaylistState, setPlaylist } from './service.js';
import { playlistUri } from './normalize.js';
import { resolveMeta, CARATULA_PUNK } from '../player/trackMeta.js';

export const BANDA_MAX = 8; // slots estáticos disponibles (igual que el note-list del proyecto)

// Recorte de guardadas al cap — función pura testeable.
export function recortarGuardadas(saved) {
  const lista = Array.isArray(saved) ? saved : [];
  return { visibles: lista.slice(0, BANDA_MAX), ocultas: Math.max(0, lista.length - BANDA_MAX) };
}

const fechaCorta = (ms) => {
  const d = typeof ms === 'number' && Number.isFinite(ms) ? new Date(ms) : null;
  if (!d || Number.isNaN(d.getTime())) return '';
  return `${d.getDate()}/${d.getMonth() + 1}/${String(d.getFullYear()).slice(2)}`;
};

export function initBanda(estado) {
  const activa = document.getElementById('banda-active');
  const cover = document.getElementById('banda-active-cover');
  const nombre = document.getElementById('banda-active-name');
  const items = Array.from(document.querySelectorAll('.banda-item'));
  const more = document.getElementById('banda-more');
  if (!activa || !cover || !nombre || !items.length) return; // sin slots → degradar sin romper el boot

  const st = estado || initPlaylistState();

  // Playlist ACTIVA: carátula + nombre via oEmbed con fallback punk (Pitfall 7: oEmbed de playlists
  // no garantizado por docs — la degradación es elegante por diseño).
  cover.setAttribute('src', CARATULA_PUNK);
  nombre.textContent = st.activeId || '';
  if (st.activeId) {
    resolveMeta(playlistUri(st.activeId)).then((meta) => {
      cover.setAttribute('src', (meta && meta.thumbnail_url) || CARATULA_PUNK);
      nombre.textContent = (meta && meta.title) || st.activeId;
    });
  }

  // Guardadas: rellenar los slots ESTÁTICOS (solo setAttribute/textContent/hidden — mus05).
  const { visibles, ocultas } = recortarGuardadas(st.saved);
  items.forEach((btn, i) => {
    const e = visibles[i];
    if (!e) { btn.hidden = true; btn.removeAttribute('data-id'); return; }
    btn.hidden = false;
    btn.setAttribute('data-id', e.id);
    if (st.activeId === e.id) btn.setAttribute('aria-current', 'true');
    else btn.removeAttribute('aria-current');
    const nameEl = btn.querySelector('.banda-name');
    const metaEl = btn.querySelector('.banda-meta');
    if (nameEl) nameEl.textContent = `playlist ${i + 1} — ${e.id.slice(0, 6)}…`;
    if (metaEl) metaEl.textContent = fechaCorta(e.addedAt);
  });
  // Cap honesto: lo que no entra se declara, no se finge.
  if (more) {
    if (ocultas > 0) { more.textContent = `+${ocultas} más (cap ${BANDA_MAX})`; more.hidden = false; }
    else { more.hidden = true; }
  }

  // Click en una card guardada → cambiar playlist SIN recrear el embed (setPlaylist → requestLoad).
  activa.parentElement.addEventListener('click', (e) => {
    const btn = e.target.closest('.banda-item');
    if (!btn) return;
    const id = btn.getAttribute('data-id');
    if (!id) return;
    const r = setPlaylist(id);
    if (r && r.ok) initBanda(); // refresca activa (oEmbed) + aria-current con el estado saneado
  });
}
