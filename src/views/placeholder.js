// src/views/placeholder.js — vistas placeholder para el test de humo de MUS-05.
// R1: HTML estático, el JS solo alterna `hidden` y el contador. NUNCA toca .player-layer ni genera marcado por JS.
const TOTAL = 4;
let current = 1;

export function initViews() {
  const views = Array.from(document.querySelectorAll('.view'));
  const prev = document.getElementById('nav-prev');
  const next = document.getElementById('nav-next');
  const counter = document.getElementById('nav-counter');
  if (!views.length || !prev || !next || !counter) return;

  const show = (n) => {
    current = ((n - 1 + TOTAL) % TOTAL) + 1; // circular 1..4
    views.forEach((v, i) => { v.hidden = i !== current - 1; });
    counter.textContent = `${current}/${TOTAL}`;
  };

  prev.addEventListener('click', () => show(current - 1));
  next.addEventListener('click', () => show(current + 1));
  show(1);
}
