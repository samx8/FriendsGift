#!/usr/bin/env node
// Chequeos estáticos + unit del normalizador/storage (node:assert). Cero dependencias.
// Uso: node scripts/validate.mjs (quick <5s) | npm run validate (= vite build + este script)
// Salida: ✅ OK / ⏭ PENDING (falta artefacto de un plan posterior) / ❌ FAIL. Exit 1 solo si hay FAIL.
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { join, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const read = (p) => (existsSync(join(ROOT, p)) ? readFileSync(join(ROOT, p), 'utf8') : null);
const count = (hay, needle) => hay.split(needle).length - 1;

function walk(dir, exts, acc = []) {
  const abs = join(ROOT, dir);
  if (!existsSync(abs)) return acc;
  for (const e of readdirSync(abs, { withFileTypes: true })) {
    const rel = `${dir}/${e.name}`;
    if (e.isDirectory()) walk(rel, exts, acc);
    else if (exts.includes(extname(e.name).toLowerCase())) acc.push({ rel, text: readFileSync(join(ROOT, rel), 'utf8') });
  }
  return acc;
}
const srcJs = () => walk('src', ['.js']);
const ID = '37i9dQZF1DXcBWIGoYBM5M'; // 22 chars, playlist dev "Today's Top Hits"

const results = [];
async function check(name, needsFiles, fn) {
  const missing = needsFiles.filter((f) => !existsSync(join(ROOT, f)));
  if (missing.length) { results.push({ name, status: 'PENDING', missing }); return; }
  try { await fn(); results.push({ name, status: 'OK' }); }
  catch (e) { results.push({ name, status: 'FAIL', msg: e.message }); }
}

// ── 1. Infraestructura npm (package.json + node_modules) ──────────────────────────
await check('infra:package', ['package.json'], () => {
  const pkg = JSON.parse(read('package.json'));
  assert.ok(pkg.scripts && pkg.scripts.dev.includes('vite'), 'package.json: falta script "dev" con vite');
  assert.ok(pkg.scripts.build.includes('vite build'), 'package.json: script "build" debe correr vite build');
  assert.ok(pkg.scripts.validate.includes('scripts/validate.mjs'), 'package.json: script "validate" debe correr scripts/validate.mjs');
  assert.ok(pkg.devDependencies && pkg.devDependencies.vite, 'package.json: falta devDependency vite');
  assert.ok(pkg.devDependencies['vite-plugin-singlefile'], 'package.json: falta devDependency vite-plugin-singlefile');
  if (!existsSync(join(ROOT, 'node_modules/vite'))) throw new Error('node_modules vacío → correr npm install');
});

// ── 2. Config de Vite: un solo HTML abrible por doble click (file://) ─────────────
await check('infra:vite-config', ['vite.config.js'], () => {
  const cfg = read('vite.config.js');
  assert.ok(cfg.includes("base: './'"), "vite.config.js: falta base: './' (obligatorio para file://)");
  assert.ok(cfg.includes('viteSingleFile'), 'vite.config.js: falta viteSingleFile (inlinea TODO en dist/index.html)');
});

// ── 3. MUS-02: constante de playlist default claramente editable ──────────────────
await check('mus02:config', ['src/config.js'], () => {
  const cfg = read('src/config.js');
  assert.ok(cfg.includes('export const DEFAULT_PLAYLIST_URL'), 'src/config.js: falta export const DEFAULT_PLAYLIST_URL');
  assert.ok(cfg.includes('PEGÁ ACÁ'), 'src/config.js: falta el comentario prominente "PEGÁ ACÁ" (MUS-02)');
  assert.ok(cfg.includes('open.spotify.com'), 'src/config.js: DEFAULT_PLAYLIST_URL debe apuntar a open.spotify.com');
});

// ── 4. MUS-03: normalizador de playlists (unit — función pura importada en Node) ──
await check('mus03:normalize', ['src/playlists/normalize.js'], async () => {
  const { normalizePlaylistId, playlistUri } = await import('../src/playlists/normalize.js');
  assert.deepStrictEqual(normalizePlaylistId('https://open.spotify.com/playlist/37i9dQZF1DXcBWIGoYBM5M?si=8f3k2j'), ID, 'URL con ?si= → ID');
  assert.deepStrictEqual(normalizePlaylistId('https://open.spotify.com/intl-es/playlist/' + ID), ID, 'URL con locale /intl-es/ → ID');
  assert.deepStrictEqual(normalizePlaylistId('https://open.spotify.com/user/spotify/playlist/' + ID), ID, 'URL con /user/ → ID');
  assert.deepStrictEqual(normalizePlaylistId('spotify:playlist:' + ID), ID, 'URI spotify:playlist: → ID');
  assert.deepStrictEqual(normalizePlaylistId(ID), ID, 'ID desnudo de 22 chars → ID');
  assert.deepStrictEqual(normalizePlaylistId('37i9dQZF1DXcBWIGoYBM5'), null, 'ID de 21 chars → null');
  assert.deepStrictEqual(normalizePlaylistId(''), null, 'string vacía → null');
  assert.deepStrictEqual(normalizePlaylistId(null), null, 'null → null');
  assert.deepStrictEqual(normalizePlaylistId('https://spotify.link/PfRrFAZ8uQc'), null, 'acortador spotify.link → null');
  assert.strictEqual(playlistUri(ID), `spotify:playlist:${ID}`, 'playlistUri(ID) debe derivar la URI spotify:playlist:<id>');
});

// ── 5. MUS-04: facade de storage punk:v1:* + PlaylistService con fallback (unit) ──
await check('mus04:storage-service', ['src/storage.js', 'src/playlists/service.js'], async () => {
  // Mock Map-based de localStorage — ANTES de importar los módulos (Node no tiene DOM).
  const store = new Map();
  const mock = {
    quota: false,
    getItem(k) { return store.has(k) ? store.get(k) : null; },
    setItem(k, v) {
      if (mock.quota) { const e = new Error('cuota excedida (mock)'); e.name = 'QuotaExceededError'; throw e; }
      store.set(k, String(v));
    },
    removeItem(k) { store.delete(k); },
    clear() { store.clear(); },
    has(k) { return store.has(k); },
  };
  globalThis.localStorage = mock;

  const { storageAvailable, load, save, remove } = await import('../src/storage.js');
  const { initPlaylistState, setPlaylist, resetToDefault } = await import('../src/playlists/service.js');

  assert.strictEqual(storageAvailable(), true, 'storageAvailable() debe ser true con el mock');
  assert.strictEqual(save('player', { collapsed: true }), true, 'save() debe retornar true');
  assert.strictEqual(store.get('punk:v1:player'), '{"collapsed":true}', 'la clave debe persistir con prefijo punk:v1: como JSON');
  assert.deepStrictEqual(load('player', null), { collapsed: true }, 'load() debe devolver el objeto guardado');
  assert.strictEqual(load('no-existe', 'FB'), 'FB', 'load() de clave ausente → fallback');
  store.set('punk:v1:playlists', '{no-es-json');
  assert.strictEqual(load('playlists', 'FB'), 'FB', 'JSON corrupto NO debe lanzar → fallback');
  mock.quota = true;
  assert.strictEqual(save('player', {}), false, 'QuotaExceeded debe degradar a false, no lanzar');
  mock.quota = false;
  remove('player');
  assert.strictEqual(store.has('punk:v1:player'), false, 'remove() debe eliminar la clave');

  // service — primer boot sin clave: estado inicial activa=default, PERSISTIDO
  store.clear();
  const st0 = initPlaylistState();
  assert.strictEqual(st0.activeId, st0.defaultId, 'primer boot: activa = default');
  assert.strictEqual(store.has('punk:v1:playlists'), true, 'primer boot debe persistir el estado inicial');

  // service — clave corrupta: fallback a default Y clave re-escrita corregida
  store.set('punk:v1:playlists', JSON.stringify({ activeId: 'garbage', defaultId: 'x' }));
  const st = initPlaylistState();
  assert.strictEqual(st.activeId, st.defaultId, 'activeId inválido → fallback a default');
  assert.ok(Array.isArray(st.saved), 'saved debe ser array');
  const reGuardado = JSON.parse(store.get('punk:v1:playlists'));
  assert.strictEqual(reGuardado.activeId, st.defaultId, 'la clave corrupta debe quedar CORREGIDA en storage (no solo ignorada)');

  // service — setPlaylist: rechazo, alta con dedupe, reset a default
  assert.deepStrictEqual(setPlaylist('basura'), { ok: false }, 'entrada inválida → { ok: false }');
  const r = setPlaylist(ID);
  assert.strictEqual(r.ok, true, 'setPlaylist(ID) → ok:true');
  const trasSet = JSON.parse(store.get('punk:v1:playlists'));
  assert.strictEqual(trasSet.activeId, ID, 'storage.activeId = ID tras setPlaylist');
  assert.strictEqual(trasSet.saved.length, 1, 'saved debe tener 1 elemento tras la primera alta');
  assert.strictEqual(typeof trasSet.saved[0].addedAt, 'number', 'saved[0].addedAt debe ser number (timestamp)');
  setPlaylist(ID); // dedupe por id
  const trasDedupe = JSON.parse(store.get('punk:v1:playlists'));
  assert.strictEqual(trasDedupe.saved.length, 1, 'dedupe por id: saved sigue en 1 al repetir setPlaylist');
  resetToDefault();
  const trasReset = JSON.parse(store.get('punk:v1:playlists'));
  assert.strictEqual(trasReset.activeId, st.defaultId, 'resetToDefault() vuelve a la default');

  // Todo lo anterior corrió con controller === null (Node) sin lanzar excepción.
});

// ── 6. MUS-05: invariantes estructurales del player (R1-R3) ───────────────────────
await check('mus05:player-static', ['src/player/playerLayer.js', 'index.html'], () => {
  const files = srcJs();
  const joint = files.map((f) => f.text).join('\n');
  const nCreate = count(joint, 'createController(');
  assert.strictEqual(nCreate, 1, `EXACTAMENTE 1 llamada de creación del controller en src/ — encontradas: ${nCreate}`);
  for (const prohibido of ['.destroy(', 'import(', 'appendChild(', 'removeChild(', 'innerHTML']) {
    const n = count(joint, prohibido);
    assert.strictEqual(n, 0, `prohibido en src/**/*.js: "${prohibido}" — encontradas: ${n}`);
  }
  const conApi = files.filter((f) => f.text.includes('onSpotifyIframeApiReady'));
  assert.strictEqual(conApi.length, 1, `onSpotifyIframeApiReady debe definirse en EXACTAMENTE 1 archivo de src/ — en: ${conApi.map((f) => f.rel).join(', ') || 'ninguno'}`);
  const html = read('index.html');
  const iMain = html.indexOf('<main id="view-container"');
  const iMainEnd = html.indexOf('</main>');
  const iAside = html.indexOf('<aside class="player-layer"');
  assert.ok(iMain !== -1 && iMainEnd !== -1 && iAside !== -1, 'index.html: faltan #view-container o .player-layer');
  assert.ok(iMain < iMainEnd && iMainEnd < iAside, `R2: .player-layer debe ser HERMANO posterior de #view-container (main=${iMain}, cierre=${iMainEnd}, aside=${iAside})`);
  assert.ok(html.includes('id="embed-iframe"'), 'index.html: falta id="embed-iframe" (host del embed)');
  assert.ok(html.includes('open.spotify.com/embed/iframe-api/v1'), 'index.html: falta el script de la iframe-api de Spotify');
});

// ── 7. MUS-06: colapso solo-CSS del wrapper + persistencia ────────────────────────
await check('mus06:collapse', ['src/player/collapse.js', 'src/styles/player.css', 'index.html'], () => {
  const css = read('src/styles/player.css');
  for (const needle of ['.is-collapsed', 'translateX(', 'opacity', 'pointer-events']) {
    assert.ok(css.includes(needle), `player.css: falta "${needle}" (colapso solo-CSS del WRAPPER, nunca remover/reparentar)`);
  }
  const js = read('src/player/collapse.js');
  assert.ok(js.includes("'player'"), "collapse.js: debe persistir con la clave de storage 'player'");
  const html = read('index.html');
  assert.ok(html.includes('player-toggle'), 'index.html: falta el botón .player-toggle');
});

// ── 8. MUS-07: Welcome Gate con estilos críticos inline ───────────────────────────
await check('mus07:gate', ['src/player/gate.js', 'index.html'], () => {
  const html = read('index.html');
  assert.ok(html.includes('id="welcome-gate"'), 'index.html: falta #welcome-gate');
  assert.ok(html.includes('TOCÁ PARA ABRIR'), 'index.html: falta el texto "TOCÁ PARA ABRIR"');
  assert.ok(html.includes('#0d0d0d'), 'index.html: falta #0d0d0d (estilo crítico inline → sin flash blanco)');
  assert.ok(html.includes('color-scheme'), 'index.html: falta color-scheme');
  const js = read('src/player/gate.js');
  assert.ok(js.includes('requestPlay'), 'gate.js: el gesto debe llamar requestPlay (desbloquea autoplay)');
});

// ── 9. EST-01: tokens de paleta punk ──────────────────────────────────────────────
await check('est01:tokens', ['src/styles/tokens.css'], () => {
  const css = read('src/styles/tokens.css');
  assert.ok(css.includes(':root'), 'tokens.css: falta el bloque :root');
  for (const v of ['--punk-red', '--punk-red-dark', '--punk-black', '--punk-charcoal', '--punk-gray', '--punk-gray-light', '--punk-paper', '--punk-white']) {
    assert.ok(css.includes(v), `tokens.css: falta la variable ${v}`);
  }
});

// ── 10. EST-02: texturas 100% CSS, cero assets de imagen en src/ ──────────────────
await check('est02:textures', ['src/styles/textures.css'], () => {
  const css = read('src/styles/textures.css');
  for (const needle of ['feTurbulence', 'repeating-linear-gradient', 'radial-gradient']) {
    assert.ok(css.includes(needle), `textures.css: falta "${needle}" (texturas 100% CSS)`);
  }
  const imgs = walk('src', ['.png', '.jpg', '.jpeg', '.gif', '.webp', '.avif', '.bmp', '.ico']);
  assert.strictEqual(imgs.length, 0, `texturas 100% CSS: hay imágenes en src/ → ${imgs.map((f) => f.rel).join(', ')}`);
});

// ── 11. EST-04/05/06: tipografías punk cargadas + variables + uso ─────────────────
await check('est0456:fonts', ['index.html', 'src/styles/tokens.css', 'src/styles/shell.css'], () => {
  const html = read('index.html');
  assert.ok(html.includes('fonts.googleapis.com/css2?family='), 'index.html: falta el link a fonts.googleapis.com/css2');
  assert.ok(html.includes('display=swap'), 'index.html: falta display=swap');
  for (const fam of ['Permanent+Marker', 'Sedgwick+Ave+Display', 'Rubik+Glitch', 'Rubik+Distressed', 'Special+Elite']) {
    assert.ok(html.includes(fam), `index.html: falta la familia ${fam}`);
  }
  const tokens = read('src/styles/tokens.css');
  for (const v of ['--font-gd', '--font-p5', '--font-body']) {
    assert.ok(tokens.includes(v), `tokens.css: falta la variable ${v}`);
  }
  const shell = read('src/styles/shell.css');
  assert.ok(shell.includes('var(--font-gd)'), 'shell.css: debe usar var(--font-gd)');
  assert.ok(shell.includes('var(--font-body)'), 'shell.css: debe usar var(--font-body)');
});

// ── Vistas del slider + nav prev/next/dots/contador (reemplaza a views:placeholder — Phase 2) ──
await check('views:slider', ['src/views/slider.js', 'index.html'], () => {
  const html = read('index.html');
  const nViews = count(html, '<section class="view');
  assert.strictEqual(nViews, 5, `index.html debe tener 5 secciones de vista — encontradas: ${nViews}`);
  for (const id of ['id="nav-prev"', 'id="nav-next"', 'id="nav-counter"', 'id="nav-dots"']) {
    assert.ok(html.includes(id), `index.html: falta ${id}`);
  }
  assert.strictEqual(count(html, 'class="nav-dot"'), 5, `deben existir exactamente 5 dots — encontrados: ${count(html, 'class="nav-dot"')}`);
  const js = read('src/views/slider.js');
  assert.ok(js.includes('nav-prev') && js.includes('nav-next'), 'slider.js: debe cablear nav-prev y nav-next');
  assert.ok(js.includes('nav-dot'), 'slider.js: debe cablear los dots');
  assert.ok(js.includes('initSlider'), 'slider.js: debe exportar initSlider');
});

// ── SliderCore puro: índice circular + clasificador de swipe + guard de foco (unit, Wave 0) ──
await check('slidercore:unit', ['src/views/sliderCore.js'], async () => {
  const { nextIndex, classifySwipe, isTypingTarget } = await import('../src/views/sliderCore.js');
  // nextIndex: circular 1..total (delta con signo, puede exceder total)
  assert.strictEqual(nextIndex(1, 5, 1), 2, 'nextIndex(1,5,1) → 2');
  assert.strictEqual(nextIndex(5, 5, 1), 1, 'nextIndex(5,5,1) → 1 (circular adelante)');
  assert.strictEqual(nextIndex(1, 5, -1), 5, 'nextIndex(1,5,-1) → 5 (circular atrás)');
  assert.strictEqual(nextIndex(3, 5, 0), 3, 'nextIndex(3,5,0) → 3 (normaliza)');
  assert.strictEqual(nextIndex(0, 5, 0), 5, 'nextIndex(0,5,0) → 5 (borde inferior)');
  assert.strictEqual(nextIndex(4, 5, 7), 1, 'nextIndex(4,5,7) → 1 (delta > total)');
  assert.strictEqual(nextIndex(2, 5, -6), 1, 'nextIndex(2,5,-6) → 1 (delta negativo > total)');
  // classifySwipe: umbral 50px + dominancia horizontal
  assert.strictEqual(classifySwipe({ dx: 49, dy: 0 }), null, 'dx=49 < umbral → null');
  assert.strictEqual(classifySwipe({ dx: 50, dy: 0 }), 'prev', 'dx=50 → prev (derecha = volver, umbral inclusive)');
  assert.strictEqual(classifySwipe({ dx: -50, dy: 0 }), 'next', 'dx=-50 → next (izquierda = avanzar)');
  assert.strictEqual(classifySwipe({ dx: 120, dy: 200 }), null, 'dy dominante → null');
  assert.strictEqual(classifySwipe({ dx: -80, dy: 30 }), 'next', 'dominancia horizontal izquierda → next');
  assert.strictEqual(classifySwipe({ dx: 30, dy: 100 }), null, 'vertical corto → null');
  assert.strictEqual(classifySwipe({ dx: 60, dy: 60 }), null, 'empate dx/dy → null');
  // isTypingTarget: guard NAV-03 (input del playlist hoy; textarea/canvas de Phase 3 mañana)
  for (const t of ['INPUT', 'TEXTAREA', 'SELECT', 'CANVAS']) {
    assert.strictEqual(isTypingTarget(t), true, `isTypingTarget('${t}') → true`);
  }
  assert.strictEqual(isTypingTarget('BUTTON'), false, "isTypingTarget('BUTTON') → false");
  assert.strictEqual(isTypingTarget('DIV'), false, "isTypingTarget('DIV') → false");
  assert.strictEqual(isTypingTarget('input'), true, 'isTypingTarget case-insensitive → true');
  assert.strictEqual(isTypingTarget('DIV', true), true, 'isTypingTarget contentEditable → true');
});

// ── NAV-02: dots APG clicables + contador (estático; PENDING hasta 02-02) ──
await check('nav02:dots', ['src/views/slider.js', 'src/views/sliderCore.js', 'index.html'], () => {
  const html = read('index.html');
  assert.ok(html.includes('id="nav-dots"'), 'index.html: falta id="nav-dots"');
  assert.ok(html.includes('role="group" aria-label="Elegir slide"'), 'index.html: #nav-dots debe tener role="group" aria-label="Elegir slide" (APG Grouped)');
  assert.strictEqual(count(html, 'aria-label="Ir al slide'), 5, `cada dot necesita aria-label="Ir al slide N" — encontrados: ${count(html, 'aria-label="Ir al slide')}`);
  const js = read('src/views/slider.js');
  assert.ok(js.includes('aria-disabled'), 'slider.js: el dot actual se marca con aria-disabled (APG: NO disabled HTML)');
  assert.strictEqual(count(js, '.disabled'), 0, 'slider.js: prohibido el atributo/propiedad disabled en dots (APG pide aria-disabled)');
  assert.ok(js.includes('nav-counter') && js.includes('textContent'), 'slider.js: debe actualizar el contador N/total');
});

// ── NAV-03: teclado ←/→ con guard de foco (estático; PENDING hasta 02-02) ──
await check('nav03:keyboard', ['src/views/slider.js', 'src/views/sliderCore.js'], () => {
  const js = read('src/views/slider.js');
  for (const needle of ["'keydown'", "'ArrowLeft'", "'ArrowRight'", 'activeElement', 'isTypingTarget']) {
    assert.ok(js.includes(needle), `slider.js: falta "${needle}" (teclado con guard de foco NAV-03)`);
  }
});

// ── NAV-04: swipe Pointer Events umbral 50px (estático; PENDING hasta 02-03 por slides.css) ──
await check('nav04:swipe', ['src/views/slider.js', 'src/styles/slides.css', 'src/views/sliderCore.js'], () => {
  const js = read('src/views/slider.js');
  for (const needle of ['pointerdown', 'pointerup', 'pointercancel', 'pointerId', 'classifySwipe', 'closest(']) {
    assert.ok(js.includes(needle), `slider.js: falta "${needle}" (swipe Pointer Events NAV-04)`);
  }
  const css = read('src/styles/slides.css');
  assert.ok(css.includes('touch-action: pan-y'), 'slides.css: falta touch-action: pan-y (el swipe no debe matar el scroll vertical)');
});

// ── NAV-05: transición glitch steps(), NO fade (estático; PENDING hasta 02-03) ──
await check('nav05:transition', ['src/styles/slides.css', 'src/views/slider.js'], () => {
  const css = read('src/styles/slides.css');
  assert.ok(css.includes('@keyframes'), 'slides.css: faltan @keyframes (glitch NAV-05)');
  assert.ok(css.includes('steps('), 'slides.css: falta steps() (movimiento DISCRETO — anti-fade por diseño)');
  assert.ok(css.includes('glitch-in-left') && css.includes('glitch-in-right'), 'slides.css: faltan las animaciones direccionales glitch-in-left/right');
  assert.ok(css.includes('tachon-flicker'), 'slides.css: falta el tachón flicker');
  assert.ok(!css.includes('transition: all'), 'slides.css: prohibido transition: all (fade corporativo)');
  assert.ok(!css.includes('background-position'), 'slides.css: jamás animar background-position (presupuesto perf de Phase 1)');
  const js = read('src/views/slider.js');
  assert.ok(js.includes('enter-left') && js.includes('enter-right'), 'slider.js: faltan las clases direccionales de entrada');
  assert.ok(js.includes('animationend'), 'slider.js: la clase de animación se limpia en animationend');
  assert.ok(js.includes('offsetWidth'), 'slider.js: falta el reflow (offsetWidth) que reinicia la animación');
});

// ── NAV-06: 3 sliders de texto en 3 fuentes distintas via tokens (estático; PENDING hasta 02-03) ──
await check('nav06:fonts-slides', ['src/styles/slides.css', 'index.html'], () => {
  const css = read('src/styles/slides.css');
  const tokenDe = (n) => {
    const m = css.match(new RegExp(`\\.view\\[data-view="${n}"\\][^{]*\\{[^}]*font-family:\\s*(var\\(--font-[a-z0-9-]+\\))`));
    return m ? m[1] : null;
  };
  const tokens = [1, 2, 3].map(tokenDe);
  tokens.forEach((t, i) => assert.ok(t, `slides.css: la vista de texto ${i + 1} debe declarar font-family con un token var(--font-*)`));
  assert.strictEqual(new Set(tokens).size, 3, `las 3 vistas de texto deben usar 3 tokens DISTINTOS — usados: ${tokens.join(', ')}`);
  assert.ok(read('index.html').includes('Lorem ipsum'), 'index.html: falta contenido lorem ipsum en las vistas de texto');
});

// ── NAV-07: carrusel de fotos lazy + scroll-snap + captions zine (estático; PENDING hasta 02-03) ──
await check('nav07:photos', ['src/styles/slides.css', 'index.html', 'src/config.js'], () => {
  const css = read('src/styles/slides.css');
  assert.ok(css.includes('scroll-snap-type'), 'slides.css: falta scroll-snap-type (carrusel 100% CSS)');
  assert.ok(css.includes('scroll-snap-align'), 'slides.css: falta scroll-snap-align');
  assert.ok(css.includes('figcaption'), 'slides.css: faltan los estilos de captions zine');
  const html = read('index.html');
  const nLazy = count(html, 'loading="lazy"');
  assert.ok(nLazy >= 6, `index.html: se esperaban ≥6 <img loading="lazy"> — encontradas: ${nLazy}`);
  assert.ok(html.includes('<figure'), 'index.html: faltan elementos figure en el carrusel');
  assert.strictEqual(count(html, 'class="photo-card"'), 6, `deben existir exactamente 6 figures .photo-card — encontradas: ${count(html, 'class="photo-card"')}`);
  const cfg = read('src/config.js');
  assert.ok(cfg.includes('export const DEFAULT_PHOTOS'), 'config.js: falta export const DEFAULT_PHOTOS');
  assert.ok(cfg.includes('PEGÁ ACÁ TUS FOTOS'), 'config.js: falta el comentario prominente PEGÁ ACÁ TUS FOTOS');
});

// ── ARIA APG Carousel + prohibición de auto-rotación (estático; PENDING hasta 02-02) ──
await check('aria:carousel', ['src/views/slider.js', 'index.html'], () => {
  const html = read('index.html');
  assert.ok(html.includes('aria-roledescription="carousel"'), 'index.html: #view-container debe tener aria-roledescription="carousel" (APG)');
  assert.strictEqual(count(html, 'aria-roledescription="slide"'), 5, `cada una de las 5 vistas debe tener aria-roledescription="slide" — encontradas: ${count(html, 'aria-roledescription="slide"')}`);
  for (const n of [1, 2, 3, 4, 5]) {
    assert.ok(html.includes(`aria-label="${n} de 5"`), `index.html: la vista ${n} debe tener aria-label="${n} de 5"`);
  }
  assert.ok(html.includes('aria-live="polite"'), 'index.html: falta aria-live="polite" (obligatorio SOLO por ser carrusel MANUAL)');
  assert.ok(html.includes('aria-atomic="false"'), 'index.html: falta aria-atomic="false"');
  assert.ok(html.includes('aria-label="Contenido del regalo"'), 'index.html: falta el label del carrusel (SIN la palabra carousel — regla APG)');
  assert.ok(html.includes('id="nav-counter" aria-hidden="true"'), 'index.html: el contador debe ser aria-hidden="true" (los dots ya anuncian la posición)');
  const joint = srcJs().map((f) => f.text).join('\n');
  assert.strictEqual(count(joint, 'setInterval('), 0, `PROHIBIDO setInterval (auto-rotación fuera de alcance) — encontrados: ${count(joint, 'setInterval(')}`);
});

// ── 13. Criterio de éxito #1: dist de UN solo HTML (file://) ──────────────────────
await check('build:dist', ['dist/index.html'], () => {
  const html = read('dist/index.html');
  // Vite 8 emite <script type="module" crossorigin> → anclar en el prefijo (attributes-agnostic);
  // el inlineo REAL lo garantiza el assert de abajo (ausencia de src="/src/main.js").
  assert.ok(html.includes('<script type="module"'), 'dist/index.html: falta el módulo inlineado');
  assert.ok(!html.includes('src="/src/main.js"'), 'dist/index.html: sigue referenciando /src/main.js externo → singlefile no corrió');
  assert.ok(html.length > 2500, `dist/index.html demasiado chico (${html.length} chars)`);
  assert.ok(html.includes('id="embed-iframe"'), 'dist/index.html: la estructura (#embed-iframe) no sobrevivió el build');
  const sueltos = walk('dist', ['.js', '.css']);
  assert.strictEqual(sueltos.length, 0, `dist/ tiene archivos sueltos (.js/.css) → build roto para file://: ${sueltos.map((f) => f.rel).join(', ')}`);
});

// ── Reporte final ─────────────────────────────────────────────────────────────────
let fail = 0, ok = 0, pend = 0;
for (const r of results) {
  if (r.status === 'OK') { ok++; console.log(`  ✅ ${r.name}`); }
  else if (r.status === 'PENDING') { pend++; console.log(`  ⏭  ${r.name} — falta: ${r.missing.join(', ')}`); }
  else { fail++; console.log(`  ❌ ${r.name}: ${r.msg}`); }
}
console.log(`\nVALIDACIÓN: ${ok} ok · ${pend} pendientes · ${fail} fallas`);
process.exit(fail ? 1 : 0);
