// src/player/gate.js — Welcome Gate (MUS-07). El autoplay sin gesto está bloqueado por el navegador
// (nota oficial de la iFrame API): el click del gate ES el gesto. Aparece en CADA carga (el gesto no persiste).
import { requestPlay } from './playerLayer.js';

export function initGate() {
  const gate = document.getElementById('welcome-gate');
  if (!gate) return;
  gate.addEventListener('click', () => {
    requestPlay(); // play directo si ready; si no, pendingPlay (el handler de 'ready' lo ejecuta)
    // V4-HIDE (decisión 2026-12-23): el gate YA NO revela el player — la ventana aparece con la
    // PRIMERA llegada a la vista banda sonora (slider.js → revelarBanda, persistido punk:v1:playerRevealed).
    gate.classList.add('is-leaving'); // salida con transform/opacity (solo propiedades compositadas)
    setTimeout(() => gate.remove(), 320); // remove() está OK: el gate NO es el iframe del player
  }, { once: true });
}
