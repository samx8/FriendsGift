// src/views/boards/boards.js — wiring DOM del tablero (Phase 3, GRAF/NOTE). HTML estático + toggles:
// el JS SOLO alterna hidden/clases/atributos/textContent — NUNCA genera marcado ni toca .player-layer
// (R1-R3). El canvas de export se crea con createElement y JAMÁS se agrega al documento.
import {
  clampSize, sprayDots, normalizePoint, coerceStrokes, debounce,
  composeGrafiti, composeNote, formatNoteDate,
} from './boardsCore.js';
import { load, save, remove } from '../../storage.js';

const MAX_NOTES = 8; // cap del modelo = una sola verdad con los 8 slots estáticos de index.html

// tokens.css única fuente de verdad (EST-01 — el canvas no resuelve var()): UNA sola definición
// compartida por initGrafiti e initNotas
const tokenColor = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

export function initBoards() {
  initTabs();
  initGrafiti();
  initNotas();
}

function initTabs() {
  const tabG = document.getElementById('tab-grafiti');
  const tabN = document.getElementById('tab-notas');
  const panelG = document.getElementById('panel-grafiti');
  const panelN = document.getElementById('panel-notas');
  if (!tabG || !tabN || !panelG || !panelN) return;
  const pick = (cual) => {
    const graf = cual === 'grafiti';
    tabG.setAttribute('aria-pressed', String(graf));
    tabN.setAttribute('aria-pressed', String(!graf));
    panelG.hidden = !graf;
    panelN.hidden = graf;
  };
  tabG.addEventListener('click', () => pick('grafiti'));
  tabN.addEventListener('click', () => pick('notas'));
}

function initGrafiti() {
  const canvas = document.getElementById('board-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d'); // alpha DEFAULT — el borrador necesita transparencia (jamás contexto opaco)

  // Restaurar con coerción; clave corrupta → re-escrita corregida (patrón service.js)
  const cruda = coerceStrokes(load('strokes', null));
  let strokes = cruda.strokes;
  if (cruda.changed) save('strokes', { v: 1, strokes });

  let boardW = 0, boardH = 0;          // tamaño CSS vigente (0 = vista oculta)
  let colorActual = tokenColor('--punk-red');
  let sizeActual = 8;
  let densityActual = 24;
  let toolActual = 'brush';
  let live = null;                      // trazo en curso

  const persistir = () => save('strokes', { v: 1, strokes }); // SOLO en pointerup/undo/clear — jamás por move

  // GRAF-09: backing store × dpr + setTransform (NUNCA ctx.scale — compone la matriz en cada resize)
  // UN ResizeObserver para DOS problemas: la vista 6 arranca hidden (0×0) y la ventana puede cambiar.
  function resizeBoard() {
    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return; // vista oculta: nada que hacer
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    boardW = rect.width; boardH = rect.height;
    redrawAll();
  }
  new ResizeObserver(resizeBoard).observe(canvas);

  const px = (nx) => nx * boardW;
  const py = (ny) => ny * boardH;
  const dotR = (size) => Math.max(0.6, size * 0.18); // radio de cada gotita de spray

  function strokeSegment(st, prev, p) { // suavizado cuadrático por punto medio (GRAF-01)
    ctx.globalCompositeOperation = st.mode === 'eraser' ? 'destination-out' : 'source-over';
    ctx.strokeStyle = st.color;
    ctx.lineWidth = st.size;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(px(prev[0]), py(prev[1]));
    const mx = (px(prev[0]) + px(p[0])) / 2;
    const my = (py(prev[1]) + py(p[1])) / 2;
    ctx.quadraticCurveTo(px(prev[0]), py(prev[1]), mx, my);
    ctx.stroke();
    ctx.globalCompositeOperation = 'source-over'; // restaurar SIEMPRE
  }

  function drawDot(nx, ny, radius, color) {
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(px(nx), py(ny), radius, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawTapDot(st, p) { // tap sin move → punto visible (si no, "no dibuja"); 1 punto replaya igual
    if (st.mode === 'eraser') {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = st.color; // color irrelevante para destination-out
      ctx.beginPath();
      ctx.arc(px(p[0]), py(p[1]), st.size / 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
    } else {
      drawDot(p[0], p[1], st.size / 2, st.color);
    }
  }

  function emitSpray(st, p) { // GRAF-07: rocío uniforme; los dots EMITIDOS se persisten (replay determinista)
    const radius = st.size * 2.5; // radio del rocío ligado al grosor (k = 2.5)
    const dots = sprayDots(px(p[0]), py(p[1]), radius, st.density);
    for (const [x, y] of dots) drawDot(x / boardW, y / boardH, dotR(st.size), st.color);
    for (const [x, y] of dots) st.points.push(normalizePoint(x, y, boardW, boardH));
  }

  function redrawAll() { // clearRect + replay COMPLETO en orden (undo y resize derivan de acá)
    if (!boardW || !boardH) return;
    ctx.clearRect(0, 0, boardW, boardH);
    composeGrafiti(ctx, strokes, { width: boardW, height: boardH, bg: null }); // bg null: el fondo es CSS
  }

  // Coordenadas SIEMPRE con rect POR EVENTO (jamás cacheadas, jamás coords relativas al target)
  const toNorm = (e) => {
    const rect = canvas.getBoundingClientRect();
    return normalizePoint(e.clientX - rect.left, e.clientY - rect.top, rect.width, rect.height);
  };

  canvas.addEventListener('pointerdown', (e) => {
    if (!e.isPrimary) return;                 // multi-touch: solo el primer puntero
    canvas.setPointerCapture(e.pointerId);    // el trazo sigue aunque el puntero salga del canvas
    const p = toNorm(e);
    live = { mode: toolActual, color: colorActual, size: sizeActual, density: densityActual, pointerId: e.pointerId, points: [p] };
    if (toolActual === 'spray') emitSpray(live, p);
    else drawTapDot(live, p);
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!live || e.pointerId !== live.pointerId) return;
    const p = toNorm(e);
    const last = live.points[live.points.length - 1];
    if (live.mode === 'spray') emitSpray(live, p);
    else strokeSegment(live, last, p);
    live.points.push(p);
  });

  const finish = () => {
    if (!live) return;
    strokes.push(live);
    live = null;
    persistir();
  };
  canvas.addEventListener('pointerup', finish);
  canvas.addEventListener('pointercancel', () => { live = null; }); // trazo incompleto: descartar

  // GRAF-02: swatches punk (valores leídos de tokens) + selector libre
  const swatches = Array.from(document.querySelectorAll('.swatch'));
  const marcar = (btn) => swatches.forEach((b) => b.classList.toggle('is-active', b === btn));
  swatches.forEach((b) => b.addEventListener('click', () => {
    colorActual = tokenColor(b.dataset.color) || colorActual;
    marcar(b);
  }));
  const libre = document.getElementById('board-color-free');
  if (libre) libre.addEventListener('input', () => {
    colorActual = libre.value;
    swatches.forEach((b) => b.classList.remove('is-active'));
  });

  // GRAF-03: grosor 1..30 con label vivo
  const sizeInput = document.getElementById('board-size');
  const sizeVal = document.getElementById('board-size-val');
  if (sizeInput) sizeInput.addEventListener('input', () => {
    sizeActual = clampSize(Number(sizeInput.value));
    if (sizeVal) sizeVal.textContent = String(sizeActual);
  });

  // GRAF-07: densidad 5..50 con label vivo
  const densInput = document.getElementById('spray-density');
  const densVal = document.getElementById('spray-density-val');
  if (densInput) densInput.addEventListener('input', () => {
    densityActual = Math.min(50, Math.max(5, Math.round(Number(densInput.value)) || 24));
    if (densVal) densVal.textContent = String(densityActual);
  });

  // Tools pincel | spray | borrador (aria-pressed toggle-only)
  const toolBtns = { 'tool-brush': 'brush', 'tool-spray': 'spray', 'tool-eraser': 'eraser' };
  const setTool = (id) => {
    toolActual = toolBtns[id];
    for (const idBtn of Object.keys(toolBtns)) {
      const b = document.getElementById(idBtn);
      if (b) b.setAttribute('aria-pressed', String(idBtn === id));
    }
  };
  for (const id of Object.keys(toolBtns)) {
    const b = document.getElementById(id);
    if (b) b.addEventListener('click', () => setTool(id));
  }

  // GRAF-06: undo = pop + replay completo + persistir (pila vectorial: ≥10 pasos triviales, sin cap)
  const undoBtn = document.getElementById('board-undo');
  if (undoBtn) undoBtn.addEventListener('click', () => {
    const s = strokes.pop();
    if (!s) return;
    redrawAll();
    persistir();
  });

  // GRAF-05: limpiar SOLO tras overlay punk (clase is-open + hidden; focus management mínimo)
  const overlay = document.getElementById('clear-overlay');
  const clearBtn = document.getElementById('board-clear');
  const yes = document.getElementById('clear-yes');
  const no = document.getElementById('clear-no');
  const abrirOverlay = () => {
    if (!overlay) return;
    overlay.hidden = false;
    overlay.classList.add('is-open');
    if (no) no.focus(); // foco al botón seguro por default
  };
  const cerrarOverlay = () => {
    if (!overlay) return;
    overlay.classList.remove('is-open');
    overlay.hidden = true;
    if (clearBtn) clearBtn.focus(); // devolver el foco
  };
  if (clearBtn) clearBtn.addEventListener('click', abrirOverlay);
  if (no) no.addEventListener('click', cerrarOverlay);
  if (yes) yes.addEventListener('click', () => {
    strokes = [];
    redrawAll();
    persistir();
    cerrarOverlay();
    // La limpieza NO es undoable: el dialog punk propio ES la protección (decisión de diseño).
  });

  // GRAF-08: export PNG con fondo compuesto — toBlob + createObjectURL + download + revokeObjectURL
  const exportBtn = document.getElementById('board-export');
  if (exportBtn) exportBtn.addEventListener('click', () => {
    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 3); // cap iOS ~16.7M px (board 16/10 holgado)
    const out = document.createElement('canvas'); // JAMÁS se agrega al DOM
    out.width = Math.round(rect.width * dpr);
    out.height = Math.round(rect.height * dpr);
    const octx = out.getContext('2d');
    octx.setTransform(dpr, 0, 0, dpr, 0, 0);
    composeGrafiti(octx, strokes, { width: rect.width, height: rect.height, bg: tokenColor('--punk-charcoal') });
    out.toBlob((blob) => {
      if (!blob) return; // degrade silencioso (facade-style)
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'grafiti-punk.png';
      a.click();
      URL.revokeObjectURL(url);
    }, 'image/png');
  });

  redrawAll(); // estado inicial tras restaurar storage (no-op si la vista aún mide 0)
}

// ── NOTAS ──
function initNotas() {
  const input = document.getElementById('note-input');
  const addBtn = document.getElementById('note-add');
  const exportBtn = document.getElementById('note-export');
  const msg = document.getElementById('note-msg');
  if (!input || !addBtn) return;
  const slots = Array.from(document.querySelectorAll('#note-list .note-card'));

  // NOTE-02: draft con debounce 500ms — la nota a medio escribir sobrevive F5
  const borrador = load('noteDraft', { v: 1, text: '' });
  input.value = borrador && typeof borrador.text === 'string' ? borrador.text : '';
  const guardarDraft = debounce(() => save('noteDraft', { v: 1, text: input.value }), 500);
  input.addEventListener('input', guardarDraft);

  // Modelo { v: 1, notes: [{ text, addedAt }] } — coerción liviana al boot (sobrevive corrupto)
  const crudo = load('notes', { v: 1, notes: [] });
  let notes = crudo && Array.isArray(crudo.notes)
    ? crudo.notes.filter((n) => n && typeof n.text === 'string' && typeof n.addedAt === 'number')
    : [];
  const persistirNotas = () => save('notes', { v: 1, notes }); // altas/bajas: INMEDIATO (el debounce es SOLO del draft)

  function render() { // slots estáticos: textContent + hidden — el JS NUNCA genera DOM
    slots.forEach((slot, i) => {
      const nota = notes[i];
      slot.hidden = !nota;
      if (!nota) return;
      slot.querySelector('.note-date').textContent = formatNoteDate(nota.addedAt);
      slot.querySelector('.note-text').textContent = nota.text;
    });
    addBtn.disabled = notes.length >= MAX_NOTES; // semántica nativa real (no es el caso APG de los dots)
    if (msg) msg.textContent = notes.length >= MAX_NOTES ? 'el muro está lleno — borrá una pa agregar' : '';
  }

  slots.forEach((slot, i) => {
    const del = slot.querySelector('.note-del');
    if (del) del.addEventListener('click', () => {
      notes.splice(i, 1); // el índice del slot ES el índice real (slots fijos = mapeo estable)
      persistirNotas();
      render();
    });
  });

  addBtn.addEventListener('click', () => {
    const text = input.value.trim();
    if (!text || notes.length >= MAX_NOTES) return;
    notes.push({ text, addedAt: Date.now() });
    persistirNotas();
    input.value = '';
    remove('noteDraft');
    render();
  });

  // NOTE-04: nota actual como imagen — Special Elite garantizada ANTES de fillText (offline → fallback, jamás lanza)
  if (exportBtn) exportBtn.addEventListener('click', () => {
    const text = input.value.trim();
    if (!text) { if (msg) msg.textContent = 'no hay nada pa exportar'; return; }
    document.fonts.load('16px "Special Elite"')
      .catch(() => {})
      .then(() => {
        const out = document.createElement('canvas'); // JAMÁS se agrega al DOM
        out.width = 480;
        out.height = 360;
        const octx = out.getContext('2d');
        composeNote(octx, { text, addedAt: Date.now() }, {
          width: 480,
          height: 360,
          bg: tokenColor('--punk-paper'),
          font: '16px "Special Elite"',
          ink: tokenColor('--punk-black'),
        });
        out.toBlob((blob) => {
          if (!blob) return;
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = 'nota-punk.png';
          a.click();
          URL.revokeObjectURL(url);
        }, 'image/png');
      });
  });

  render();
}
