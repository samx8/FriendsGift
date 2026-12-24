// src/views/stickers.js — V6-STICK evolucionado V7-SFX: click → mp3 DEL PERSONAJE (variante al
// azar) + animación glitch (.is-glitch en v6.css) limpiada en animationend/cancel. El mapa
// clase→archivos vive acá (mus05: wiring class-only, jamás genera DOM). Sin capa → no-op honesto.
import { dispararSfxArchivo } from '../player/sfxFiles.js';

const SFX_STICKERS = {
  'stkv-billie': ['billie joe.mp3'],
  'stkv-kira': ['killer queen.mp3'],
  'stkv-chico-gafas': ['aubrey1.mp3', 'aubrey2.mp3'], // chico-gafas = HERO: suena Aubrey (decisión del usuario)
  'stkv-chica-bate': ['aubrey1.mp3', 'aubrey2.mp3'],
  'stkv-dallon': ['Dallon1.mp3', 'Dallon2.mp3'],
  'stkv-gerard': ['gerard1.mp3', 'gerard2.mp3'],
};

export function initStkv() {
  const stickers = document.querySelectorAll('.stkv');
  if (!stickers.length) return; // guard no-op honesto
  stickers.forEach((st) => {
    const clase = [...st.classList].find((c) => SFX_STICKERS[c]);
    st.addEventListener('click', () => {
      dispararSfxArchivo(SFX_STICKERS[clase] || null); // mp3 del personaje (variante al azar)
      st.classList.add('is-glitch', 'is-wobbling'); // V7-MOVE: wobble grande (gana al glitch en la cascada)
    });
    st.addEventListener('animationend', () => st.classList.remove('is-glitch', 'is-wobbling'));
    st.addEventListener('animationcancel', () => st.classList.remove('is-glitch', 'is-wobbling'));
  });
}
