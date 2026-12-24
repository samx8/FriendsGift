// src/player/sfxFiles.js — V7-SFX: disparo de ARCHIVOS mp3 (la carpeta sfx/ que subió el usuario).
// Instancia nueva por disparo (solaparse está bien, no corta el sonido previo). Toggle punk:v1:sfx
// compartido con el sistema viejo. Dedupe 200ms: el click del botón dispara el mp3 Y la navegación
// llama dispararSfx() en el mismo tick — sin dedupe sonarían dos veces.
import { load } from '../storage.js';
import { esSfxOn } from './sfxCore.js';

const KEY = 'sfx';
let ultimoPlay = 0;

export const SFX_SELECT = 'Persona 5 - Select Sound Effect - TopHatOnline.mp3'; // EL sonido de botones

export function dispararSfxArchivo(archivos) {
  let estado = null;
  try { estado = load(KEY, { on: true }); } catch { return; }
  if (!esSfxOn(estado && estado.on)) return; // toggle apagado = silencio
  if (!archivos) return;
  const lista = Array.isArray(archivos) ? archivos : [archivos]; // V7-SFX: acepta string o array
  if (lista.length === 0) return;
  const ahora = Date.now();
  if (ahora - ultimoPlay < 120) return; // dedupe click+navegación (mismo tick)
  ultimoPlay = ahora;
  try {
    const nombre = lista[Math.floor(Math.random() * lista.length)];
    const audio = new Audio('/sfx/' + encodeURIComponent(nombre));
    audio.volume = 0.55;
    const p = audio.play();
    if (p && typeof p.catch === "function") p.catch(() => {}); // autoplay denegado = silencio
  } catch { /* silencio elegante */ }
}
