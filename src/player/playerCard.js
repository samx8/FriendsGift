// src/player/playerCard.js — reproductor compacto en su ventana XP (V2-PLAYER → V3-PLAYER).
// SUPERFICIE REAL de la IFrame API (bridge e464acc + docs oficiales, RE-VERIFICADO HOY en 02-RESEARCH.md):
//   eventos: ready | playback_started | playback_update | error   (whitelist cerrada del bridge)
//   métodos: togglePlay() / restart() / seek(seconds) / loadEntity(uri)          (seek VERIFICADO en el
//   bridge: this.seek = (timestampInSeconds) => … — los ±10s de la UI usan esto con math clampada)
//   NO existen: seek por pasos del bridge, ni next/prev, ni volumen, ni shuffle, ni lista de tracks
//   (0 ocurrencias en el bridge — superficie honesta: la math del ± la hace seekCore.js).
// El JS SOLO setea atributos/textContent/estilos-inline sobre slots ESTÁTICOS del index.html (mus05).
import { resolveMeta, CARATULA_PUNK } from './trackMeta.js';
import { goToSpotify } from '../views/slider.js';
import { seekSeconds, pickRandomTrack, trackVecino, idDeUri, mezclarOrden } from './seekCore.js';
import { trackInicialDe, uriDeTrack } from './playerV4.js'; // V4-TRACK: boot track[0] + shuffle id conocido
import TRACKS_IDS from '../data/playlist-tracks.json' with { type: 'json' }; // cache del sync prebuild (V3-SYNC, plan 02-01)

// V4-TRACK (fix BUG-2, experimento F): uriPlaylistBoot = la ENTIDAD que el embed arranca reproduciendo
// (playlist del sync — la pasa playerLayer). Si el bridge reporta esa entidad como playingURI (variante
// real del bridge), el tema que suena ES track[0] — la meta predictiva del boot manda.
export function initPlayerCard(controller, uriPlaylistBoot = null) {
  if (!controller) return; // modo offline: nada que cablear (body.player-offline ya avisa)
  const card = document.querySelector('.player-card');
  const cover = document.getElementById('player-cover');
  const track = document.getElementById('player-track');
  const title = document.getElementById('player-track-title');
  const artist = document.getElementById('player-track-artist');
  const playPause = document.getElementById('player-playpause');
  const back = document.getElementById('player-back');
  const fwd = document.getElementById('player-fwd');
  const random = document.getElementById('player-random');
  const restart = document.getElementById('player-restart');
  const prev = document.getElementById('player-prev');
  const next = document.getElementById('player-next');
  const bar = document.querySelector('.punk-progress');
  const fill = document.querySelector('.punk-progress-fill');
  if (!card || !cover || !track || !playPause || !restart) return;

  // Último estado de playback (playback_update dispara ~1/seg con position/duration en ms).
  let ultimo = { positionMs: 0, durationMs: Infinity };

  // Carátula + título: playingURI → oEmbed (cacheado en trackMeta). Dedupe por URI: playback_update
  // dispara ~1 vez por segundo — solo refrescamos cuando el tema CAMBIA.
  let ultimaUri = null;
  let metaBootReal = false;
  // V7-SHUFFLE: modo aleatorio REAL (decisión del usuario) — cola barajada que recorre TODA la
  // lista sin repetir hasta agotarla. V7-AUTO: un loadEntity de track único crea un contexto de
  // 1 tema (el embed SE PAUSA al terminar) — detectamos ese fin y saltamos al siguiente.
  let shuffleOn = false;
  let cola = [];
  let colaIdx = -1;
  let avanzando = false; // guard: el fin dispara ~1 update/seg — cargar un tema UNA sola vez
  const proximoDeCola = () => {
    if (colaIdx < 0 || colaIdx >= cola.length - 1) { cola = mezclarOrden(TRACKS_IDS); colaIdx = -1; }
    colaIdx += 1;
    if (cola[colaIdx] === idDeUri(ultimaUri)) { // el tema en curso puede caer primero al re-barajar
      colaIdx += 1;
      if (colaIdx >= cola.length) { cola = mezclarOrden(TRACKS_IDS); colaIdx = 0; }
    }
    return cola[colaIdx];
  }; // la meta de track[0] (oEmbed del boot) llegó REAL — protegida del pisón de la playlist
  const mostrar = (meta, uri) => {
    cover.setAttribute('src', (meta && meta.thumbnail_url) || CARATULA_PUNK);
    track.textContent = (meta && meta.title) || uri || '';
    if (title) title.textContent = (meta && meta.title) || uri || '';
    // Artista HONESTO (V3-PLAYER 4a): SOLO si el título trae el patrón "Artista - Tema" (ambas
    // partes no vacías). Sin datos inventados: si no hay artista real, el slot queda oculto.
    if (artist) {
      const partes = typeof (meta && meta.title) === 'string' ? meta.title.split(' - ') : [];
      if (partes.length >= 2 && partes[0].trim() && partes[1].trim()) {
        artist.textContent = partes[0].trim();
        artist.hidden = false;
      } else {
        artist.hidden = true;
      }
    }
  };
  const cargarMeta = (uri) => {
    if (!uri || uri === ultimaUri) return;
    // Fix BUG-2 (experimento F): si el bridge reporta la ENTIDAD playlist del boot como playingURI,
    // el tema que suena ES track[0] (ya mostrado por el oEmbed-predictivo) — la meta de la playlist
    // NO la pisa. Si el oEmbed del boot falló (sin metaBootReal), la playlist es el fallback honesto.
    if (uri === uriPlaylistBoot && metaBootReal) return;
    ultimaUri = uri;
    metaBootReal = false; // otra entidad gobierna la card (track distinto u otra playlist)
    track.textContent = uri; // provisional mientras llega el oEmbed
    if (title) title.textContent = uri;
    resolveMeta(uri).then((meta) => {
      if (uri === ultimaUri) mostrar(meta, uri); // llegó la metadata del tema ACTUAL (no de uno viejo)
    });
  };

  // Listeners REALES (Pattern 3 de research): playback_started trae SOLO { playingURI }.
  controller.addListener('playback_started', (e) => cargarMeta(e && e.data && e.data.playingURI));
  controller.addListener('playback_update', (e) => {
    const d = (e && e.data) || {};
    const posAnterior = ultimo.positionMs; // V7-AUTO: posición del update ANTERIOR
    if (typeof d.isPaused === 'boolean') {
      playPause.textContent = d.isPaused ? '▶' : '❚❚';
      playPause.setAttribute('aria-label', d.isPaused ? 'Reproducir' : 'Pausar');
      ultimo.isPaused = d.isPaused;
    }
    // V3-PLAYER: position/duration (ms) alimentan el seek ± y la barra de progreso REAL.
    if (typeof d.position === 'number') ultimo.positionMs = d.position;
    if (typeof d.duration === 'number') ultimo.durationMs = d.duration;
    if (bar && fill) {
      const pct = ultimo.durationMs > 0 && Number.isFinite(ultimo.durationMs)
        ? Math.min(ultimo.positionMs / ultimo.durationMs, 1)
        : 0;
      fill.style.transform = `scaleX(${pct})`; // transform-only (jamás width/left)
      bar.setAttribute('aria-valuenow', String(Math.round(pct * 100)));
    }
    if (typeof d.playingURI === 'string' && d.playingURI) cargarMeta(d.playingURI);
    // V7-AUTO: fin de tema en contexto de 1 track (tras shuffle/next/prev) = embed SE PAUSA.
    // En contexto playlist el embed avanza solo (isPaused sigue false) -> no interferimos.
    // V7-AUTO: fin de tema en contexto de 1 track (tras shuffle/next/prev) = embed SE PAUSA.
    // Dos señales: (a) pausado a <=2500ms del final, (b) se cortó y la posición envuelta a ~0
    // (pausa nueva + un tema largo antes = terminó y reseteó). En contexto playlist el embed
    // avanza solo (isPaused sigue false) -> no interferimos.
    const finDeTema = TRACKS_IDS.length > 0 && !avanzando && d.isPaused === true && (
      (ultimo.durationMs > 0 && Number.isFinite(ultimo.durationMs)
        && ultimo.positionMs >= ultimo.durationMs - 2500)
      || (posAnterior > 5000 && typeof d.position === 'number' && d.position < 1500)
    );
    if (finDeTema) {
      avanzando = true;
      const id = shuffleOn ? proximoDeCola() : trackVecino(ultimaUri, TRACKS_IDS, 1);
      if (id) saltarA(id);
      setTimeout(() => { avanzando = false; }, 2500); // el loadEntity tarda: UNA carga por fin
    }
  });

  // Botones HONESTOS (la superficie REAL del bridge: togglePlay/restart/seek/loadEntity):
  //   ▶/❚❚ = controller.togglePlay()  |  «10/10» = controller.seek(seekSeconds(…)) con fallback
  //   restart() desde ~0 (declarado en el aria-label)  |  ⚄ = track aleatorio del JSON del sync
  //   (loadEntity — cero recreación del embed, R3)  |  ⟲ = controller.restart().
  playPause.addEventListener('click', () => controller.togglePlay());
  restart.addEventListener('click', () => controller.restart());
  if (back) {
    back.addEventListener('click', () => {
      if (ultimo.positionMs < 500) { controller.restart(); return; } // desde ~0 → fallback honesto
      controller.seek(seekSeconds({ ...ultimo, delta: -10 }));
    });
  }
  if (fwd) {
    fwd.addEventListener('click', () => controller.seek(seekSeconds({ ...ultimo, delta: 10 })));
  }
  if (random) {
    if (!TRACKS_IDS.length) random.setAttribute('aria-disabled', 'true'); // lista vacía → no-op honesto
    random.addEventListener('click', () => {
      if (!TRACKS_IDS.length) return;
      // V7-SHUFFLE: toggle de modo — ON = cola barajada completa (todas, sin repetir hasta
      // agotar) + salta a la primera al instante; OFF = avance secuencial normal.
      shuffleOn = !shuffleOn;
      random.setAttribute('aria-pressed', shuffleOn ? 'true' : 'false');
      if (shuffleOn) saltarA(proximoDeCola());
    });
  }

  // Next/Prev (súperficie honesta: el bridge NO tiene next/prev — saltamos con loadEntity al
  // track vecino del JSON del sync, wrap-around; patrón del shuffle: card al instante vía oEmbed
  // + loadEntity del controller ÚNICO — jamás recrear el embed (R3). trackVecino vive en seekCore).
  const saltarA = (id) => {
    const uri = uriDeTrack(id);
    if (uri) cargarMeta(uri); // nombre+carátula al instante; playback_started confirma después
    if (!id) return;
    controller.loadEntity('spotify:track:' + id); // contexto de 1 tema: el watcher avanza al terminar (V7-AUTO)
    ultimo.positionMs = 0; ultimo.durationMs = Infinity; // V7-FIX: reset — nada de un fin viejo dispara de nuevo
    controller.play(); // V7-FIX: el salto SIEMPRE suena — play tras loadEntity es inofensivo si ya suena
  };
  if (next) {
    if (!TRACKS_IDS.length) next.setAttribute('aria-disabled', 'true');
    next.addEventListener('click', () => {
      const id = trackVecino(ultimaUri, TRACKS_IDS, 1);
      if (id) saltarA(id);
    });
  }
  if (prev) {
    if (!TRACKS_IDS.length) prev.setAttribute('aria-disabled', 'true');
    prev.addEventListener('click', () => {
      const id = trackVecino(ultimaUri, TRACKS_IDS, -1);
      if (id) saltarA(id);
    });
  }

  // Un click en la card (fuera de los botones) vuelve al slider de la playlist (V2-PLAYER).
  card.addEventListener('click', (e) => {
    if (e.target.closest('.player-btn')) return; // los botones no navegan
    goToSpotify();
  });

  // V4-TRACK: boot SIEMPRE con el track real — el embed arranca en track[0] del sync
  // (src/data/playlist-tracks.json, primer track de la playlist). oEmbed del track verificado en
  // vivo (03-RESEARCH.md): track[0] → title "Brutal Love" + thumbnail_url. Sin bloquear el boot:
  // si la red falla, la card conserva la carátula punk hasta el primer playback_started (honesto).
  const uriInicial = uriDeTrack(trackInicialDe(TRACKS_IDS));
  if (uriInicial && !ultimaUri) {
    ultimaUri = uriInicial; // el boot ES la meta vigente desde ya (cierra la carrera: el guard compara contra ESTA uri)
    track.textContent = uriInicial; // provisional mientras llega el oEmbed
    if (title) title.textContent = uriInicial;
    resolveMeta(uriInicial).then((meta) => {
      if (ultimaUri !== uriInicial) return; // llegó tarde: otro track ya gobierna la card (fetch stale)
      if (meta) metaBootReal = true; // oEmbed OK → la meta de track[0] es REAL y queda protegida
      mostrar(meta, uriInicial); // con meta real o con el fallback punk honesto (sin red)
    });
  }

  // Estado inicial: carátula punk hasta que llegue el oEmbed del track de boot (V4-TRACK).
  cover.setAttribute('src', CARATULA_PUNK);
}
