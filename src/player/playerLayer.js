// src/player/playerLayer.js — CAPA RAÍZ PERSISTENTE (R2/R3).
// Top-level 100% libre de APIs del browser (window/document/storage): este módulo se importa también en Node (validate.mjs).
// CONTRATO (MUS-05): createController se ejecuta EXACTAMENTE 1 vez por sesión; el iframe NUNCA se
// destruye, recrea ni reparenta. Cambiar playlist = requestLoad(uri) → controller.loadEntity(uri).
import { initPlayerCard } from './playerCard.js';
let controller = null;    // único por sesión
let pendingPlay = false;  // el gate se clickeó ANTES del evento 'ready' (Pitfall 2)
let pendingLoad = null;   // cambio de playlist pedido antes de 'ready'
let readyFired = false;
let iniciado = false;     // GUARD anti doble-createController (Pitfall 7)
let playlistUriActual = null; // URI que setup() usa en options.uri (MUS-01: 352px)
let playYaPedido = false; // V7-FIX

export function getPlayerController() { return controller; }

export function initPlayerLayer(playlistUri) {
  if (iniciado) return; // EXACTAMENTE un call site por sesión
  iniciado = true;
  playlistUriActual = playlistUri;

  if (!playlistUri) { // DEFAULT_PLAYLIST_URL inválida → modo offline, SIN crear embed
    document.body.classList.add('player-offline');
    return;
  }

  // Captura temprana: el stub <script> del index.html pudo guardar la API antes de que este módulo corra.
  const api = window.__punkIframeApi;
  if (api) { setup(api); return; }
  window.onSpotifyIframeApiReady = setup;

  // Fallback offline: sin 'ready' en 8s → mensaje punk (degrada, nunca rompe el boot)
  setTimeout(() => {
    if (!readyFired) document.body.classList.add('player-offline');
  }, 8000);
}

function setup(IFrameAPI) {
  const element = document.getElementById('embed-iframe'); // el SDK lo REEMPLAZA por el iframe (mismo id)
  const options = { uri: playlistUriActual, width: '352', height: '352' }; // MUS-01: 352px con portada + lista de tracks
  const callback = (EmbedController) => {
    controller = EmbedController;
    initPlayerCard(EmbedController, playlistUriActual); // V2-PLAYER + V4-TRACK fix: la entidad de boot (playlist) viaja a la card — la meta predictiva de track[0] no la pisa la playlist (BUG-2, experimento F)
    EmbedController.addListener('ready', () => {
      readyFired = true;
      document.body.classList.add('player-ready');
      document.body.classList.remove('player-offline'); // fix boot-honesto: el fallback de 8s puede haber mentido (boot lento p.ej. file://) — 'ready' es la verdad
      if (pendingPlay) { EmbedController.play(); pendingPlay = false; } // el gesto del gate llegó antes de ready
      if (pendingLoad) { EmbedController.loadEntity(pendingLoad); pendingLoad = null; }
    });
  };
  IFrameAPI.createController(element, options, callback); // ← ÚNICO call site de la app (3 params obligatorios)
}

// Llamado por el click del Welcome Gate (gesto del usuario → desbloquea autoplay)
export function requestPlay() {
  if (playYaPedido) return; // V7-FIX: re-entrar a banda sonora no reinicia nada (una sola petición)
  playYaPedido = true;
  if (controller && readyFired) controller.play();
  else pendingPlay = true; // el handler de 'ready' lo ejecuta apenas cargue
}

// Llamado por PlaylistService al cambiar de playlist (R3: cero recreación)
export function requestLoad(uri) {
  if (controller && readyFired) controller.loadEntity(uri);
  else pendingLoad = uri;
}
