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

  toggle.addEventListener('click', () => {
    const collapsed = layer.classList.toggle('is-collapsed');
    save(KEY, { collapsed });
  });
}
