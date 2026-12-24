// src/views/lightbox.js — V7: click en foto/dibujo = zoom punk a pantalla completa.
// Overlay estático en index.html (mus05: hidden toggle + setea src — jamás genera DOM).
// Cierra con click en el overlay o Escape. Delega en las figures (no en el img directo).
export function initLightbox() {
  const box = document.getElementById('foto-lightbox');
  const img = box ? box.querySelector('img') : null;
  if (!box || !img) return; // sin overlay -> no-op honesto
  const abrir = (src, alt) => {
    img.setAttribute('src', src);
    img.setAttribute('alt', alt || '');
    box.hidden = false;
  };
  const cerrar = () => { box.hidden = true; img.removeAttribute("src"); };
  document.querySelectorAll('.photo-card, .dibujo-card').forEach((card) => {
    card.addEventListener('click', () => {
      const im = card.querySelector('img');
      if (im && im.getAttribute('src')) abrir(im.getAttribute('src'), im.getAttribute('alt'));
    });
  });
  box.addEventListener('click', cerrar);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !box.hidden) cerrar(); });
}
