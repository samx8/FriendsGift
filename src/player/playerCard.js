// src/player/playerCard.js — reproductor compacto izquierdo (V2-PLAYER): evolución del colapso.
// SUPERFICIE REAL de la IFrame API (bridge 2026, verificado en 01-RESEARCH.md):
//   eventos: ready | playback_started | playback_update | error   (whitelist cerrada del bridge — sin eventos de la doc vieja)
//   métodos: togglePlay() / restart()                             (NO existen next/previous/setVolume)
// El JS SOLO setea atributos/textContent sobre slots ESTÁTICOS del index.html (mus05: nunca genera DOM).
import { resolveMeta, CARATULA_PUNK } from './trackMeta.js';
import { goToSpotify } from '../views/slider.js';

export function initPlayerCard(controller) {
  if (!controller) return; // modo offline: nada que cablear (body.player-offline ya avisa)
  const card = document.querySelector('.player-card');
  const cover = document.getElementById('player-cover');
  const track = document.getElementById('player-track');
  const playPause = document.getElementById('player-playpause');
  const restart = document.getElementById('player-restart');
  if (!card || !cover || !track || !playPause || !restart) return;

  // Carátula + título: playingURI → oEmbed (cacheado en trackMeta). Dedupe por URI: playback_update
  // dispara ~1 vez por segundo — solo refrescamos cuando el tema CAMBIA.
  let ultimaUri = null;
  const mostrar = (meta, uri) => {
    cover.setAttribute('src', (meta && meta.thumbnail_url) || CARATULA_PUNK);
    track.textContent = (meta && meta.title) || uri || '';
  };
  const cargarMeta = (uri) => {
    if (!uri || uri === ultimaUri) return;
    ultimaUri = uri;
    track.textContent = uri; // provisional mientras llega el oEmbed
    resolveMeta(uri).then((meta) => {
      if (uri === ultimaUri) mostrar(meta, uri); // llegó la metadata del tema ACTUAL (no de uno viejo)
    });
  };

  // Listeners REALES (Pattern 3 de research): playback_started trae SOLO { playingURI }.
  controller.addListener('playback_started', (e) => cargarMeta(e && e.data && e.data.playingURI));
  controller.addListener('playback_update', (e) => {
    const d = (e && e.data) || {};
    if (typeof d.isPaused === 'boolean') {
      playPause.textContent = d.isPaused ? '▶' : '❚❚';
      playPause.setAttribute('aria-label', d.isPaused ? 'Reproducir' : 'Pausar');
    }
    if (typeof d.playingURI === 'string' && d.playingURI) cargarMeta(d.playingURI);
  });

  // Botones verticales HONESTOS (la API no expone next/prev/volume — verificado en el bridge):
  //   ▶/❚❚ = controller.togglePlay()   |   ⟲ = controller.restart() (reinicio del tema actual).
  playPause.addEventListener('click', () => controller.togglePlay());
  restart.addEventListener('click', () => controller.restart());

  // Un click en la card (fuera de los botones) vuelve al slider de la playlist (V2-PLAYER).
  card.addEventListener('click', (e) => {
    if (e.target.closest('.player-btn')) return; // los botones no navegan
    goToSpotify();
  });

  // Estado inicial: carátula punk hasta el primer playback_started.
  cover.setAttribute('src', CARATULA_PUNK);
}
