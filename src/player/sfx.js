// src/player/sfx.js — V4-NAV evolucionado V7-SFX: los sonidos son ARCHIVOS mp3 (sfx/ del repo)
// en vez de blips sintetizados. "Persona 5 - Select Sound Effect" es EL sonido de TODOS los
// botones (delegación global); los mp3 de personajes viven en stickers.js vía sfxFiles.
// Autoplay (Pitfall 3): el primer disparo SIEMPRE es un gesto (click post-gate). Toggle punk:v1:sfx.
import { load, save } from '../storage.js';
import { esSfxOn } from './sfxCore.js';
import { dispararSfxArchivo, SFX_SELECT } from './sfxFiles.js';

const KEY = 'sfx';

// Navegación teclado/swipe — los BOTONES disparan vía la delegación global de initSfx.
// El dedupe de sfxFiles (200ms) evita el doble sonido click+navegación.
export function dispararSfx() {
  dispararSfxArchivo(SFX_SELECT);
}

export function initSfx() {
  const btn = document.getElementById('nav-sfx');
  if (!btn) return;
  const estado = load(KEY, { on: true });
  btn.setAttribute('aria-pressed', esSfxOn(estado && estado.on) ? 'true' : 'false');
  btn.addEventListener('click', () => {
    const actual = esSfxOn(load(KEY, { on: true }).on);
    save(KEY, { on: !actual });
    btn.setAttribute('aria-pressed', !actual ? 'true' : 'false');
  });
  // V7-SFX: TODO botón del regalo suena persona-select (delegación global — un listener para todos)
  document.addEventListener('click', (e) => {
    if (e.target && typeof e.target.closest === 'function' && e.target.closest('button')) dispararSfxArchivo(SFX_SELECT);
  }, true);
}
