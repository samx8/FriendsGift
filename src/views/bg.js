// src/views/bg.js — V5-BG: wiring del background por vista. CLASS-ONLY sobre la capa estática
// .banda-bg (index.html): toggle de .is-on — JAMÁS genera DOM (mus05) ni toca el subárbol del
// player (R2). El mapeo vive en bgCore.js (puro, testeado). Sin capa (HTML viejo) → no-op honesto.
import { claseBgDeVista } from './bgCore.js';

export function aplicarVistaBg(n) {
  const capa = document.querySelector('.banda-bg');
  if (!capa) return; // sin capa → no-op honesto (boot bajo HTML viejo jamás rompe)
  const clase = claseBgDeVista(n);
  capa.querySelectorAll('.banda-bg-pane').forEach((p) => {
    p.classList.toggle('is-on', clase !== null && p.classList.contains(clase));
  });
}
