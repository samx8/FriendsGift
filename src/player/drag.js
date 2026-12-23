// src/player/drag.js — V3-DRAG: el reproductor (ventana XP) es ARRASTRABLE por toda la pantalla.
// V4-DRAG: el clamp usa rectVentana (playerV4.js) — el rect es la VENTANA real (.player-panel);
// con el HOST full-height el eje Y quedaba clamp a 0 (bug "solo horizontal"). El HOST se mueve
// con transform: translate3d(var(--punk-x), var(--punk-y)) — el iframe JAMÁS se recrea, reparenta
// ni desmonta (R2/R3/mus05: el drag solo setea custom properties).
// Posición persistida en punk:v1:playerPos = { x, y } vía la facade storage.js (coerce + clamp).
// Patrón collapse.js: top-level 100% libre de window/document (importable desde Node/validate.mjs).
// Pitfalls cubiertos (02-RESEARCH.md): umbral click-vs-drag (P2), setPointerCapture + pointercancel
// (P3), clamp boot/drag/resize (P4).
import { load, save } from '../storage.js';
import { rectVentana } from './playerV4.js';

const KEY = 'playerPos'; // → punk:v1:playerPos = { x: number, y: number }
const UMBRAL_DRAG = 4;   // px — menos que esto fue un click, no un drag (Pitfall 2)

// Coerce de tipos (Pitfall 16): no confiar en lo que sale del storage. No-numérico → 0, clamp a max.
export function coercePos(v, max) {
  const nx = Number(v && v.x);
  const ny = Number(v && v.y);
  const clampNum = (n, m) => (Number.isFinite(n) ? Math.min(Math.max(n, 0), Math.max(m, 0)) : 0);
  return { x: clampNum(nx, max && max.x), y: clampNum(ny, max && max.y) };
}

// Clamp del player (rect = { w, h }) dentro del viewport (viewport = { w, h } — leído en runtime por
// el caller; como función pura recibe las medidas para ser testeable desde Node).
// Si el rect es más grande que el viewport (móvil con panel 300px en 360px entra, pero por si acaso)
// → el max queda ≤ 0 y se devuelve 0 seguro (el overflow se acepta antes que esconder el player).
export function clampPos(pos, rect, viewport) {
  const maxX = Math.max(viewport && viewport.w ? viewport.w - rect.w : 0, 0);
  const maxY = Math.max(viewport && viewport.h ? viewport.h - rect.h : 0, 0);
  const x = Number.isFinite(pos && pos.x) ? Math.min(Math.max(pos.x, 0), maxX) : 0;
  const y = Number.isFinite(pos && pos.y) ? Math.min(Math.max(pos.y, 0), maxY) : 0;
  return { x, y };
}

export function initPlayerDrag() {
  const layer = document.querySelector('.player-layer');
  const handle = document.querySelector('.player-drag-handle');
  if (!layer || !handle) return; // sin ventana/handle → degradar sin romper el boot

  const aplicarPos = (pos) => {
    layer.style.setProperty('--punk-x', `${pos.x}px`);
    layer.style.setProperty('--punk-y', `${pos.y}px`);
  };
  // V4-DRAG: el rect del clamp es la VENTANA real (.player-panel) — NO el HOST. El host es
  // fixed top:0;bottom:0 → su offsetHeight = viewport → clampPos daba maxY=0 y el eje Y quedaba
  // SIEMPRE clamp a 0 (bug "solo horizontal" — root cause en 03-RESEARCH.md Pitfall 1). Fallback
  // defensivo: si no hubiera .player-panel, se mide el host como antes (jamás romper el boot).
  const medidas = () => rectVentana(layer) || { w: layer.offsetWidth, h: layer.offsetHeight };
  const viewport = () => ({ w: window.innerWidth, h: window.innerHeight });

  // Clamp de boot ANTES de quitar el gate (patrón initCollapse — sin FOUC). `actual` es la ÚNICA
  // fuente de verdad de la posición visual (el storage puede estar desactualizado tras el clamp).
  let actual = clampPos(coercePos(load(KEY, { x: 0, y: 0 }), { x: Infinity, y: Infinity }), medidas(), viewport());
  aplicarPos(actual);

  let drag = null; // { id, startX, startY, origen: {x, y}, movio: bool }

  handle.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    drag = {
      id: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      origen: { x: actual.x, y: actual.y },
      movio: false,
    };
    try { handle.setPointerCapture(e.pointerId); } catch { /* pointer ya liberado — no romper */ }
  });

  handle.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;
    if (Math.abs(dx) + Math.abs(dy) < UMBRAL_DRAG) return; // fue un click, no un drag
    drag.movio = true;
    actual = clampPos({ x: drag.origen.x + dx, y: drag.origen.y + dy }, medidas(), viewport());
    aplicarPos(actual);
  });

  const soltar = (e, guardar) => {
    if (!drag || e.pointerId !== drag.id) return;
    if (guardar && drag.movio) save(KEY, actual);
    try { handle.releasePointerCapture(e.pointerId); } catch { /* noop */ }
    drag = null;
  };

  handle.addEventListener('pointerup', (e) => soltar(e, true));
  handle.addEventListener('pointercancel', (e) => soltar(e, false)); // abortar sin guardar (Pitfall 3)

  // Re-clamp en resize: la ventana pudo encoger y dejar la posición fuera (Pitfall 4)
  window.addEventListener('resize', () => {
    actual = clampPos(actual, medidas(), viewport());
    save(KEY, actual);
    aplicarPos(actual);
  });
}
