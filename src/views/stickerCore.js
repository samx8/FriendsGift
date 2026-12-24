// src/views/stickerCore.js — V6-STICK: registro PURO y CONGELADO de los stickers interactivos
// de personajes (idea v6; patrón bgCore.js/sliderCore.js: top-level 100% libre de window/document/
// storage — importable desde Node/validate.mjs). El wiring class-only vive en stickers.js (05-04);
// el HTML (5 slots estáticos) y la capa v6.css en 05-03.
// Registro FIJO (decisión del usuario, idea-v6 item 2 — assets YA PREPARADOS commit 3858ab3):
//   billie=tr · kira=tl · chico-gafas(HERO)=bl die-cut · chica-bate=mr · dallon=br · gerard=ml
// Posiciones en las zonas LIBRES verificadas (05-RESEARCH): jamás sobre texto, ♪, flechas, dots.

// Registro congelado de los 5 stickers (orden = orden de los slots en index.html). pos = clase de
// posición en v6.css; dieCut = true SOLO para chico-gafas (borde blanco 3px + radius + sombra + rotación).
export const STICKERS_V6 = [
  { id: 'billie', clase: 'stkv-billie', src: 'img/stickers/billie.png', pos: 'stkv-pos-tr', dieCut: false },
  { id: 'kira', clase: 'stkv-kira', src: 'img/stickers/kira.png', pos: 'stkv-pos-tl', dieCut: false },
  { id: 'chico-gafas', clase: 'stkv-chico-gafas', src: 'img/stickers/chico-gafas.png', pos: 'stkv-pos-bl', dieCut: true },
  { id: 'chica-bate', clase: 'stkv-chica-bate', src: 'img/stickers/chica-bate.png', pos: 'stkv-pos-mr', dieCut: false },
  { id: 'dallon', clase: 'stkv-dallon', src: 'img/stickers/dallon.webp', pos: 'stkv-pos-br', dieCut: false },
  { id: 'gerard', clase: 'stkv-gerard', src: 'img/stickers/gerard.png', pos: 'stkv-pos-ml', dieCut: false }, // V7-SFX: 6to sticker (imagen del usuario)
];

// Las 2 posiciones que se esconden en móvil <768px (LOCKED idea v6: esconder 1-2 — son los dos
// stickers MÁS GRANDES: chica-bate 513×966 y billie 432×462; los otros 3 se reducen por CSS).
export const OCULTOS_EN_MOBILE = ['stkv-pos-mr', 'stkv-pos-tr'];

// Capa fija de los stickers: debajo del player (z-65) y de #nav-arrows (z-60), encima del contenido
// (LOCKED idea v6: z-index ~40 — misma cota máxima que la disciplina est03 de stickers decorativos).
export const Z_CAPA_STKV = 40;

// id EXACTO → ¿lleva tratamiento die-cut? Cualquier otra cosa → false (jamás lanza).
export function esDieCut(id) {
  const entry = STICKERS_V6.find((s) => s.id === id);
  return entry ? entry.dieCut : false;
}

// id EXACTO → src del asset (relativo a public/, sirve en dist/ bajo file://); no encontrado → null.
export function srcDeSticker(id) {
  const entry = STICKERS_V6.find((s) => s.id === id);
  return entry ? entry.src : null;
}

// id EXACTO → clases EXACTAS que el slot del HTML debe llevar (base + posición + die-cut como
// modificador). id no encontrado → [] (el wiring y los checks cruzan contra este contrato).
export function clasesDeSticker(id) {
  const entry = STICKERS_V6.find((s) => s.id === id);
  if (!entry) return [];
  return [entry.clase, entry.pos, entry.dieCut ? 'stkv-diecut' : null].filter(Boolean);
}
