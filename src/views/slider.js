// src/views/slider.js — navegación del carrusel (NAV-01..05 + V4-NAV). HTML estático + toggles: el JS SOLO
// alterna hidden/clases/atributos/textContent — NUNCA genera marcado ni toca el subárbol .player-layer
// (R1-R3: el slide Spotify REVELA el player con revealPlayer, jamás monta embed propio).
// V4-NAV: los botones prev/next se QUITARON (requisito literal) — ahora hay flechas punk FIJAS a los
// lados de la pantalla (#nav-arrows), botón "continuar →" al final de cada texto (vistas 1..5) y SFX
// al cambiar de slider (dispararSfx — WebAudio post-gate). Dots APG + teclado + swipe quedan intactos.
import { nextIndex, classifySwipe, isTypingTarget } from './sliderCore.js';
import { revealPlayer, revelarBanda } from '../player/collapse.js';
import { requestPlay } from '../player/playerLayer.js'; // V7-GATE: el click de navegación ES el gesto de autoplay
import { dispararSfx } from '../player/sfx.js';
import { aplicarVistaBg } from './bg.js'; // V5-BG: el fondo crossfada a la carátula de la vista activa
import { DEFAULT_PHOTOS, DEFAULT_DIBUJOS } from '../config.js';

const DURACION_ANIM = 350; // ms — timeout de seguridad si animationend no llega (pestaña en background)

let irASpotify = null;
// V2-PLAYER: el reproductor compacto (playerCard.js) usa esto para volver al slider de la playlist.
export function goToSpotify() { if (irASpotify) irASpotify(); }

export function initSlider() {
  const views = Array.from(document.querySelectorAll('.view'));
  const dots = Array.from(document.querySelectorAll('.nav-dot'));
  const arrowLeft = document.getElementById('nav-arrow-left');
  const arrowRight = document.getElementById('nav-arrow-right');
  const continues = Array.from(document.querySelectorAll('.view-continue'));
  const counter = document.getElementById('nav-counter');
  const cont = document.getElementById('view-container');
  if (!views.length || !counter || !cont) return; // V4-NAV: los nodos viejos prev/next ya NO participan del guard

  const total = views.length; // derivado del DOM — sin constante ni número congelado que se queden viejos
  // La vista Spotify se DERIVA DEL DOM (la .view que contiene #playlist-form) — jamás de la posición:
  // con 6 vistas el trigger posicional apuntaría al TABLERO y revelaría el player al entrar a dibujar
  // (regresión de R2/reveal). spotifyPos = 0 si el form no existe → el trigger nunca dispara.
  const spotifyPos = views.findIndex((v) => v.querySelector('#playlist-form')) + 1;
  irASpotify = () => show(spotifyPos, 'next');
  let current = 1;

  // NAV-07: poblar el strip de fotos desde DEFAULT_PHOTOS. Los <figure class="photo-card"> son
  // estáticos y van vacíos en el HTML; acá solo se SETEA atributos/texto (jamás marcado generado).
  const cards = document.querySelectorAll('.photo-card');
  if (cards.length === DEFAULT_PHOTOS.length) {
    cards.forEach((card, i) => {
      const foto = DEFAULT_PHOTOS[i];
      const img = card.querySelector('img');
      const cap = card.querySelector('figcaption');
      if (img) { img.setAttribute('src', foto.src); img.setAttribute('alt', foto.alt); }
      if (cap) cap.textContent = foto.caption;
    });
  }

  // V7: poblar la ventana DIBUJOS ENERGY (mismo contrato que las fotos — setea atributos, no genera DOM)
  const dibujos = document.querySelectorAll('.dibujo-card');
  if (dibujos.length === DEFAULT_DIBUJOS.length) {
    dibujos.forEach((card, i) => {
      const dib = DEFAULT_DIBUJOS[i];
      const img = card.querySelector('img');
      const cap = card.querySelector('figcaption');
      if (img) { img.setAttribute('src', dib.src); img.setAttribute('alt', dib.alt); }
      if (cap) cap.textContent = dib.caption;
    });
  }

  const limpiarClase = (v) => {
    v.classList.remove('enter-left', 'enter-right');
  };

  const show = (n, dir) => {
    const prev = current;
    current = nextIndex(n, total, 0); // normaliza circular 1..total (toda la matemática está testeada)
    views.forEach((v, i) => {
      const activo = i === current - 1;
      if (activo && v.hidden) {
        // solo la ENTRANTE anima: corte seco de salida + glitch de entrada (NAV-05, CSS en slides.css)
        v.hidden = false;
        limpiarClase(v);
        void v.offsetWidth; // reflow: garantiza reinicio de la animación (Pitfall 3 — clase zombi)
        v.classList.add(dir === 'prev' ? 'enter-right' : 'enter-left');
        v.addEventListener('animationend', () => limpiarClase(v), { once: true });
        setTimeout(() => limpiarClase(v), DURACION_ANIM); // seguridad si el evento no llega
      } else if (!activo) {
        limpiarClase(v);
        v.hidden = true; // salida = corte seco INSTANTÁNEO (gramática de edición punk, sin overlap)
      }
    });
    // APG: el dot ACTUAL con aria-disabled="true" (los 5 quedan en el tab sequence — jamás disabled HTML)
    dots.forEach((d, i) => d.setAttribute('aria-disabled', i === current - 1 ? 'true' : 'false'));
    counter.textContent = `${current}/${total}`;
    // V5-BG: el fondo crossfada a la carátula de la vista activa (vista5 → null: canvas neutro)
    aplicarVistaBg(current);
    // Slide Spotify (derivado del DOM) REVELA el player persistente — una clase CSS, el iframe ni se entera (R2-safe)
    if (current === spotifyPos && prev !== spotifyPos) {
      revelarBanda(); // V4-HIDE (decisión 2026-12-23): la PRIMERA llegada a banda sonora revela la ventana (persistido punk:v1:playerRevealed)
      requestPlay(); // V7-GATE: la música arranca SOLO acá (llegada a banda sonora) — play directo si ready, si no pendingPlay
      revealPlayer(); // v2: entrar al slide también re-revela un player colapsado (intención del usuario)
    }
    // V7-CARD: el reproductor MANTIENE la card punk SIEMPRE (el swap al embed crudo bugeaba).
    // .embed-hidden queda permanente desde el HTML; el iframe vive oculto (R2) y el audio sigue.
    const esSpotify = current === spotifyPos;
    // V7-EMBED: la playlist de Spotify vive en su VENTANA APARTE (visible SOLO en banda sonora)
    const embedCapa = document.querySelector('.embed-layer');
    if (embedCapa) embedCapa.classList.toggle('is-band-on', esSpotify);
    // V4-FULL: el contenedor reserva margen SOLO en el slide banda sonora (la ventana del player lo necesita)
    cont.classList.toggle('view-embedded', esSpotify);
    // V3-P5: wipe de transición entre slides (panes estáticos + animación transform-only en p5.css).
    // Reflow para reiniciar la animación (patrón anti clase-zombi del proyecto).
    const wipe = document.getElementById('punk-wipe');
    if (wipe && current !== prev) {
      wipe.classList.remove('go');
      void wipe.offsetWidth;
      wipe.classList.add('go');
      // V4-NAV: SFX al cambiar de slider — un SOLO punto de disparo (flechas, continuar, dots,
      // teclado y swipe pasan todos por show()). show(1) del boot: current===prev → sin SFX.
      dispararSfx(dir === 'prev' ? 'prev' : 'next');
    }
  };

  // V4-NAV: flechas punk FIJAS laterales — la activación NO mueve el foco (regla APG vigente)
  if (arrowLeft) arrowLeft.addEventListener('click', () => show(current - 1, 'prev'));
  if (arrowRight) arrowRight.addEventListener('click', () => show(current + 1, 'next'));
  // continuar → al final de cada texto (vistas 1..5): avanza UN slider con la dirección next
  continues.forEach((b) => b.addEventListener('click', () => show(current + 1, 'next')));

  // NAV-02: salto directo al slide clicado; la dirección elige el lado de entrada del glitch
  dots.forEach((d, i) => d.addEventListener('click', () => show(i + 1, i + 1 > current ? 'next' : 'prev')));

  // NAV-03: teclado GLOBAL con guard de foco (desviación consciente del APG — el requisito pide
  // global; los botones siguen operables por tab para AT). El iframe de Spotify consume sus propias
  // teclas: cuando el foco está adentro, el keydown ni llega al documento (correcto gratis).
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    const activo = document.activeElement;
    if (activo && isTypingTarget(activo.tagName, activo.isContentEditable)) return; // no robar flechas
    if (e.key === 'ArrowLeft') show(current - 1, 'prev');
    else show(current + 1, 'next');
  });

  // NAV-04: swipe horizontal con Pointer Events (una API para mouse+touch). Sin setPointerCapture:
  // el swipe es down→up con clasificación al final; pointercancel limpia (scroll del SO/multi-touch).
  let swipe = null;
  cont.addEventListener('pointerdown', (e) => {
    // no robar gestos a elementos interactivos (Pitfall 4): el form del slide 5, dots, botones
    if (e.target.closest('button, a, input, textarea, select, canvas')) return;
    swipe = { id: e.pointerId, x: e.clientX, y: e.clientY };
  });
  cont.addEventListener('pointerup', (e) => {
    if (!swipe || e.pointerId !== swipe.id) { swipe = null; return; } // multi-touch: solo el pointer que empezó
    const dir = classifySwipe({ dx: e.clientX - swipe.x, dy: e.clientY - swipe.y, threshold: 50 });
    swipe = null;
    if (dir === 'next') show(current + 1, 'next');
    if (dir === 'prev') show(current - 1, 'prev');
  });
  cont.addEventListener('pointercancel', () => { swipe = null; });

  show(1); // estado inicial idempotente con el HTML (vista 1 visible, dot 1 aria-disabled)
}
