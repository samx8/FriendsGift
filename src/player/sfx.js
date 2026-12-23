// src/player/sfx.js — V4-NAV: SFX de navegación sintetizado (WebAudio, 0 archivos — est02:textures).
// Autoplay (Pitfall 3 del research): el contexto se crea/resume LAZY en el PRIMER disparo, que
// SIEMPRE es post-gate (show() solo dispara SFX tras el click del gate — el gate cubre la pantalla
// al boot). El toggle vive en punk:v1:sfx { on } con coerce esSfxOn (patrón collapse.js).
// El SFX jamás lanza: cualquier falla de audio = silencio elegante (la navegación es lo importante).
import { load, save } from '../storage.js';
import { esSfxOn, notasSfx, DURACION_SFX, gananciaEn } from './sfxCore.js';

const KEY = 'sfx'; // → punk:v1:sfx = { on: boolean }
let ctx = null;    // LAZY — jamás en top-level (crearlo antes del gesto del gate = suspended para siempre)

// Dispara el blip doble punk ('prev' desciende, 'next' asciende). Sin contexto disponible o con el
// toggle apagado → silencio (no-op honesto, jamás excepción en el camino de la navegación).
export function dispararSfx(dir) {
  let estado = null;
  try { estado = load(KEY, { on: true }); } catch { return; }
  if (!esSfxOn(estado && estado.on)) return; // toggle apagado → silencio
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (typeof AC !== 'function') return;    // sin WebAudio → silencio
    if (!ctx) ctx = new AC();
    if (ctx.state === 'suspended') { ctx.resume(); }
    const t0 = ctx.currentTime;
    const notas = notasSfx(dir);             // [Hz, Hz] — blip doble punk
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(notas[0], t0);
    osc.frequency.setValueAtTime(notas[1], t0 + DURACION_SFX / 2);
    gain.gain.setValueAtTime(gananciaEn(0), t0);                    // 0.12
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + DURACION_SFX); // decay exponencial (math de sfxCore)
    osc.connect(gain).connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + DURACION_SFX + 0.02);
  } catch { /* sin audio disponible → silencio elegante */ }
}

// Wiring del toggle de sonido (botón #nav-sfx en #view-nav): lee el estado persistido al boot y
// lo invierte en cada click (punk:v1:sfx, patrón de persistencia del proyecto). Solo setea el
// atributo aria-pressed — jamás genera DOM (mus05).
export function initSfx() {
  const btn = document.getElementById('nav-sfx');
  if (!btn) return; // sin botón → el SFX queda en su default (on) y el toggle no existe (degrada)
  const estado = load(KEY, { on: true });
  btn.setAttribute('aria-pressed', esSfxOn(estado && estado.on) ? 'true' : 'false');
  btn.addEventListener('click', () => {
    const actual = esSfxOn(load(KEY, { on: true }).on);
    save(KEY, { on: !actual });
    btn.setAttribute('aria-pressed', !actual ? 'true' : 'false');
  });
}
