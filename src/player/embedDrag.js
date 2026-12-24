// src/player/embedDrag.js — V7-EMBED: la ventana de playlist es ARRASTRABLE (mismo contrato que
// drag.js: pointer capture, umbral click-vs-drag, clamp boot/drag/resize). Posicion persistida
// punk:v1:embedPos. Modulo propio: tocar drag.js del player operativo era riesgo innecesario.
import { load, save } from '../storage.js';
import { clampPos, coercePos } from './drag.js';

const KEY = 'embedPos';
const UMBRAL_DRAG = 4;

export function initEmbedDrag() {
  const capa = document.querySelector('.embed-layer');
  const handle = document.querySelector('.embed-drag-handle');
  if (!capa || !handle) return; // degradar sin romper el boot
  const panel = capa.querySelector('.embed-panel');
  const medidas = () => { const r = (panel || capa).getBoundingClientRect(); return { w: r.width, h: r.height }; };
  const viewport = () => ({ w: window.innerWidth, h: window.innerHeight });
  const aplicarPos = (pos) => { capa.style.setProperty("--embed-x", pos.x + "px"); capa.style.setProperty("--embed-y", pos.y + "px"); };
  let actual = clampPos(coercePos(load(KEY, { x: 460, y: 0 }), { x: Infinity, y: Infinity }), medidas(), viewport());
  aplicarPos(actual);
  let drag = null;
  handle.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    drag = { id: e.pointerId, sx: e.clientX, sy: e.clientY, ox: actual.x, oy: actual.y, movio: false };
    try { handle.setPointerCapture(e.pointerId); } catch { /* pointer ya liberado */ }
  });
  handle.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.sx;
    const dy = e.clientY - drag.sy;
    if (Math.abs(dx) + Math.abs(dy) < UMBRAL_DRAG) return; // click, no drag
    drag.movio = true;
    actual = clampPos({ x: drag.ox + dx, y: drag.oy + dy }, medidas(), viewport());
    aplicarPos(actual);
  });
  const soltar = (e, guardar) => {
    if (!drag || e.pointerId !== drag.id) return;
    if (guardar && drag.movio) save(KEY, actual);
    try { handle.releasePointerCapture(e.pointerId); } catch { /* noop */ }
    drag = null;
  };
  handle.addEventListener('pointerup', (e) => soltar(e, true));
  handle.addEventListener('pointercancel', (e) => soltar(e, false));
  window.addEventListener('resize', () => { actual = clampPos(actual, medidas(), viewport()); save(KEY, actual); aplicarPos(actual); });
}
