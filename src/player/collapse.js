// src/player/collapse.js — colapso MUS-06: SOLO-CSS sobre el WRAPPER. El nodo del player SIEMPRE está
// en DOM (R2): mover/reparentar un iframe lo RECARGA — por eso jamás tocamos el subárbol, solo clases.
import { load, save } from '../storage.js';

const KEY = 'player'; // → punk:v1:player = { collapsed: boolean }

// Pitfall 16: coerce de tipos ('true'/1 → true) — no confiar en lo que sale del storage
const esTrue = (v) => v === true || v === 'true' || v === 1;

export function initCollapse() {
  const layer = document.querySelector('.player-layer');
  const toggle = document.querySelector('.player-toggle');
  if (!layer || !toggle) return;

  // Estado persistido aplicado al boot — main.js llama esto ANTES de quitar el gate (sin FOUC)
  const estado = load(KEY, { collapsed: false });
  if (esTrue(estado && estado.collapsed)) layer.classList.add('is-collapsed');

  // V7-GATE: el player arranca OCULTO en CADA sesion — se revela (y suena) con la llegada a la
  // vista banda sonora (slider.js -> revelarBanda + requestPlay). Clase-only: JAMAS display:none (R2).
  layer.classList.add('is-boot-hidden');


  toggle.addEventListener('click', () => {
    const collapsed = layer.classList.toggle('is-collapsed');
    save(KEY, { collapsed });
  });
}

// El slide Spotify (vista 5) REVELA el player (Phase 2): mismo contrato que el toggle del ♪ —
// SOLO clase CSS + persistencia. NUNCA auto-colapsar al salir del slide (pelea con la intención del usuario).
export function revealPlayer() {
  const layer = document.querySelector('.player-layer');
  if (!layer || !layer.classList.contains('is-collapsed')) return; // ya visible → no-op (sin write de storage)
  layer.classList.remove('is-collapsed');
  save(KEY, { collapsed: false });
}

// PRIMERA llegada a la vista banda sonora (slider.js, trigger DOM-derived): la ventana aparece Y la música arranca.
export function revelarBanda() {
  const layer = document.querySelector('.player-layer');
  if (!layer) return;
  layer.classList.remove('is-boot-hidden');
}
