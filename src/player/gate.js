// src/player/gate.js — Welcome Gate (MUS-07). El click del slide 5 (navegación) es ahora el gesto de autoplay — acá SOLO se entra al regalo.

export function initGate() {
  const gate = document.getElementById('welcome-gate');
  if (!gate) return;
  gate.addEventListener('click', () => {
    // V4-HIDE (decisión 2026-12-23): el gate YA NO revela el player — la ventana aparece con la
    // PRIMERA llegada a la vista banda sonora (slider.js → revelarBanda, persistido punk:v1:playerRevealed).
    gate.classList.add('is-leaving'); // salida con transform/opacity (solo propiedades compositadas)
    setTimeout(() => gate.remove(), 320); // remove() está OK: el gate NO es el iframe del player
  }, { once: true });
}
