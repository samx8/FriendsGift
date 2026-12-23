// src/views/stickers.js — V6-STICK: wiring de los stickers interactivos de personajes (idea v6).
// Click → SFX WebAudio del SISTEMA EXISTENTE (dispararSfx de sfx.js — LAZY post-gate, toggle
// punk:v1:sfx, jamás lanza) + animación glitch (.is-glitch en v6.css) limpiada en animationend
// (patrón slider.js nav05; animationcancel por si el tab lo interrumpe). Wiring CLASS-ONLY (mus05):
// querySelectorAll + classList — jamás genera DOM (los 5 slots son estáticos en index.html).
// Sin capa o sin slots → no-op honesto (el boot jamás se rompe).
import { dispararSfx } from '../player/sfx.js';

export function initStkv() {
  const stickers = document.querySelectorAll('.stkv');
  if (!stickers.length) return; // guard no-op honesto (capa ausente → silencio estructural)
  stickers.forEach((st) => {
    st.addEventListener('click', () => {
      dispararSfx('next');                    // SFX sistema EXISTENTE (LOCKED idea v6)
      st.classList.add('is-glitch');          // glitch/jump (v6.css — transform/opacity only)
    });
    st.addEventListener('animationend', () => st.classList.remove('is-glitch'));
    st.addEventListener('animationcancel', () => st.classList.remove('is-glitch'));
  });
}
