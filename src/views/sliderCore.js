// src/views/sliderCore.js — núcleo PURO del slider (Phase 2). Importable en Node (validate.mjs):
// top-level 100% libre de DOM/storage. El wiring DOM vive en slider.js (plan 02-02).
// NAV-02: índice circular · NAV-04: clasificador de swipe · NAV-03: guard de foco.

export function nextIndex(current, total, delta) {
  // circular 1..total — mantiene el comportamiento del placeholder de Phase 1, con delta con signo
  // (mismo contrato que mus03: fórmula única, testeada, sin estados ocultos)
  return ((current - 1 + (delta % total) + total) % total) + 1;
}

export function classifySwipe({ dx, dy, threshold = 50 }) {
  // NAV-04: umbral ~50px + dominancia horizontal. Swipe izquierda → avanzar ('next').
  if (Math.abs(dx) < threshold) return null;      // por debajo del umbral → no es swipe
  if (Math.abs(dx) <= Math.abs(dy)) return null;  // gesto vertical o diagonal → no es swipe
  return dx < 0 ? 'next' : 'prev';
}

export function isTypingTarget(tagName, isContentEditable = false) {
  // NAV-03: no robarle las flechas al input del selector de playlist (hoy) ni al
  // textarea/canvas del tablero de grafiti (Phase 3 — el guard se escribe YA).
  return isContentEditable ||
    ['INPUT', 'TEXTAREA', 'SELECT', 'CANVAS'].includes(String(tagName).toUpperCase());
}
