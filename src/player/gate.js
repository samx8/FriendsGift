// src/player/gate.js — Welcome Gate (MUS-07). El autoplay sin gesto está bloqueado por el navegador
// (nota oficial de la iFrame API): el click del gate ES el gesto. Aparece en CADA carga (el gesto no persiste).
import { requestPlay } from './playerLayer.js';

export function initGate() {
  const gate = document.getElementById('welcome-gate');
  if (!gate) return;
  gate.addEventListener('click', () => {
    requestPlay(); // play directo si ready; si no, pendingPlay (el handler de 'ready' lo ejecuta)
    // V4-HIDE: post-gate — la música fue pedida → el player aparece (clase-only, jamás display:none)
    const layer = document.querySelector('.player-layer');
    if (layer) layer.classList.remove('is-boot-hidden');
    gate.classList.add('is-leaving'); // salida con transform/opacity (solo propiedades compositadas)
    setTimeout(() => gate.remove(), 320); // remove() está OK: el gate NO es el iframe del player
  }, { once: true });
}
