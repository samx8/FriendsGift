// src/views/boards/boardsCore.js — núcleo PURO del tablero (Phase 3). Importable en Node (validate.mjs):
// top-level 100% libre de globals del browser (contrato mus04, patrón sliderCore — el criterio de
// aceptación exige CERO ocurrencias de esos literales, comentarios incluidos). El wiring DOM vive en boards.js.
// Modelo de trazos (decidido ANTES del draw loop — requisito literal del ROADMAP):
// { v: 1, strokes: [{ mode: 'brush'|'spray'|'eraser', color, size, density?, points: [[nx, ny], …] }] }
// — coordenadas NORMALIZADAS 0..1 (sobreviven resize/export); el spray persiste los dots EMITIDOS
// (replay determinista en undo/resize/export); el eraser es un stroke más (replay en orden = undo correcto).

const MODES = ['brush', 'spray', 'eraser'];

// GRAF-03: grosor 1..30; null/undefined/no-numérico → 8 (default). El guard va PRIMERO:
// Number(null) es 0 y el clamp daría 1, pero el contrato exige 8 para null/undefined.
export function clampSize(n) {
  if (n === null || n === undefined) return 8;
  const v = Number(n);
  if (!Number.isFinite(v)) return 8;
  return Math.min(30, Math.max(1, Math.round(v)));
}

// Coordenadas del puntero → normalizadas 0..1 (clamp incluido — el dibujo muere en el borde)
export function normalizePoint(x, y, width, height) {
  const clamp01 = (v) => Math.min(1, Math.max(0, v));
  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) return [0, 0];
  return [clamp01(x / width), clamp01(y / height)];
}

// GRAF-07: density puntos uniformes EN ÁREA (sqrt) dentro del disco de radio `radius` alrededor de (x, y).
// rng inyectable → determinismo testeable y replay idéntico. Coordenadas en px del espacio que decida el caller.
export function sprayDots(x, y, radius, density, rng = Math.random) {
  const dots = [];
  const n = Math.max(0, Math.round(Number(density) || 0));
  for (let i = 0; i < n; i++) {
    const a = rng() * Math.PI * 2;
    const r = Math.sqrt(rng()) * radius; // sqrt → uniforme en ÁREA (no aglomerado al centro)
    dots.push([x + Math.cos(a) * r, y + Math.sin(a) * r]);
  }
  return dots;
}

// GRAF-10: cualquier basura → { strokes, changed }. Stroke válido: mode ∈ set · size clamped 1..30 ·
// color string (default '#e01e1e') · points = pares [nx, ny] finitos clampeados 0..1 (sin pares vacíos el
// stroke se descarta) · density SOLO en spray (clamp 5..50, default 24). changed=true → el wiring
// RE-ESCRIBE la clave corregida (patrón "clave corregida" de service.js).
export function coerceStrokes(raw) {
  if (raw === null || raw === undefined) return { strokes: [], changed: false };
  let changed = typeof raw !== 'object' || Array.isArray(raw) || raw.v !== 1 || !Array.isArray(raw.strokes);
  const lista = (raw && Array.isArray(raw.strokes)) ? raw.strokes : [];
  const strokes = [];
  for (const s of lista) {
    if (!s || typeof s !== 'object' || Array.isArray(s) || !MODES.includes(s.mode)) { changed = true; continue; }
    const size = clampSize(s.size);
    if (size !== s.size) changed = true;
    const puntos = [];
    if (Array.isArray(s.points)) {
      for (const p of s.points) {
        if (Array.isArray(p) && p.length === 2 && Number.isFinite(p[0]) && Number.isFinite(p[1])) {
          const nx = Math.min(1, Math.max(0, p[0]));
          const ny = Math.min(1, Math.max(0, p[1]));
          if (nx !== p[0] || ny !== p[1]) changed = true;
          puntos.push([nx, ny]);
        } else changed = true;
      }
    } else changed = true;
    if (!puntos.length) { changed = true; continue; }
    const color = typeof s.color === 'string' && s.color ? s.color : '#e01e1e';
    if (color !== s.color) changed = true;
    const stroke = { mode: s.mode, color, size, points: puntos };
    if (s.mode === 'spray') {
      let density = Number(s.density);
      if (!Number.isFinite(density)) { density = 24; changed = true; }
      density = Math.min(50, Math.max(5, Math.round(density)));
      if (density !== s.density) changed = true;
      stroke.density = density;
    }
    strokes.push(stroke);
  }
  return { strokes, changed };
}

// NOTE-02: trailing debounce con timers INYECTADOS (testeable sin reloj real). devuelto.cancel() limpia.
export function debounce(fn, delay, timers = { setTimeout, clearTimeout }) {
  let t = null;
  const debounced = (...args) => {
    if (t !== null) timers.clearTimeout(t);
    t = timers.setTimeout(() => { t = null; fn(...args); }, delay);
  };
  debounced.cancel = () => { if (t !== null) { timers.clearTimeout(t); t = null; } };
  return debounced;
}

// NOTE-04: envuelve texto a `maxWidth` via measure(str)→ancho. Respeta saltos de línea, corta por
// espacios sin partir palabras, palabra larga sin espacios → corte duro carácter a carácter.
export function wrapText(text, maxWidth, measure) {
  const lines = [];
  for (const parrafo of String(text).split('\n')) {
    const words = parrafo.split(/\s+/).filter(Boolean);
    let line = '';
    for (const word of words) {
      const candidata = line ? `${line} ${word}` : word;
      if (measure(candidata) <= maxWidth) { line = candidata; continue; }
      if (line) { lines.push(line); line = ''; }
      if (measure(word) <= maxWidth) { line = word; continue; }
      let chunk = '';
      for (const ch of word) {
        if (measure(chunk + ch) > maxWidth) { lines.push(chunk); chunk = ch; }
        else chunk += ch;
      }
      line = chunk;
    }
    if (line) lines.push(line);
  }
  return lines;
}

// GRAF-08: composición de export/redraw. PURO con ctx-stub testeable.
// bg con color → fillRect del fondo PRIMERO (PNG jamás transparente); bg null → sin fillRect
// (redraw vivo: el fondo es CSS debajo del canvas transparente). Replay en orden: brush/eraser →
// path cuadrático por punto medio; spray → arcs por cada dot EMITIDO; eraser → destination-out
// activado y SIEMPRE restaurado a source-over.
export function composeGrafiti(ctx, strokes, { width, height, bg }) {
  if (bg) { ctx.fillStyle = bg; ctx.fillRect(0, 0, width, height); }
  for (const st of strokes) {
    const pts = st.points.map(([nx, ny]) => [nx * width, ny * height]);
    const eraser = st.mode === 'eraser';
    if (eraser) ctx.globalCompositeOperation = 'destination-out';
    if (st.mode === 'spray') {
      ctx.fillStyle = st.color;
      const r = Math.max(0.6, st.size * 0.18); // radio de cada gotita, ligado al grosor
      for (const [x, y] of pts) {
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      ctx.fillStyle = st.color;
      ctx.strokeStyle = st.color;
      ctx.lineWidth = st.size;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      if (pts.length === 1) {
        ctx.beginPath();
        ctx.arc(pts[0][0], pts[0][1], st.size / 2, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.moveTo(pts[0][0], pts[0][1]);
        for (let i = 1; i < pts.length - 1; i++) {
          const mx = (pts[i][0] + pts[i + 1][0]) / 2;
          const my = (pts[i][1] + pts[i + 1][1]) / 2;
          ctx.quadraticCurveTo(pts[i][0], pts[i][1], mx, my);
        }
        ctx.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]);
        ctx.stroke();
      }
    }
    if (eraser) ctx.globalCompositeOperation = 'source-over'; // restaurar SIEMPRE (GRAF-04)
  }
}

// NOTE-04: papel + fecha + líneas envueltas. El caller garantiza la fuente ANTES de dibujar (fonts.load).
export function composeNote(ctx, note, { width, height, bg, font, ink }) {
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);
  ctx.font = font;
  ctx.fillStyle = ink;
  ctx.fillText(formatNoteDate(note.addedAt), 16, 30);
  const lines = wrapText(String(note.text || ''), width - 32, (s) => ctx.measureText(s).width);
  let y = 64;
  for (const line of lines) { ctx.fillText(line, 16, y); y += 24; }
}

// NOTE-03: '21/12/2026' (es-AR full-icu en Node); fecha inválida → '' (jamás el texto "Invalid Date")
export function formatNoteDate(ts, locale = 'es-AR') {
  const d = new Date(ts);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString(locale, { day: '2-digit', month: '2-digit', year: 'numeric' });
}
