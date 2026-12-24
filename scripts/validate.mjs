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
  assert.ok(cfg.includes('3ireYkOVjK08uKwmUKOo8p'), 'src/config.js: la playlist default del regalo debe seguir conectada (V2-PLST — commit 7f81daa, el receptor agregará más canciones después)');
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
  const iAside = html.indexOf('<aside class="player-layer');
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
await check('mus07:gate', ['src/player/gate.js', 'src/views/slider.js', 'index.html'], () => {
  const html = read('index.html');
  assert.ok(html.includes('id="welcome-gate"'), 'index.html: falta #welcome-gate');
  assert.ok(html.includes('TOCÁ PARA ABRIR'), 'index.html: falta el texto "TOCÁ PARA ABRIR"');
  assert.ok(html.includes('#0d0d0d'), 'index.html: falta #0d0d0d (estilo crítico inline → sin flash blanco)');
  assert.ok(html.includes('color-scheme'), 'index.html: falta color-scheme');
  const js = read('src/player/gate.js');
  // V7-GATE (decisión del usuario): el gate es entrada UI pura — la música arranca al llegar al slide banda sonora
  assert.ok(!js.includes('requestPlay'), 'gate.js: NO debe llamar requestPlay (V7-GATE: la música arranca en el slide 5, no en el gate)');
  const slider = read('src/views/slider.js');
  assert.ok(slider.includes('requestPlay'), 'slider.js: la llegada a spotifyPos debe llamar requestPlay (V7-GATE)');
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
// ── views:slider — evolucionado en V4-NAV: los botones prev/next se QUITARON (requisito literal de
// idea-v4.md) y los reemplazan las flechas punk FIJAS laterales (#nav-arrows) + continuar → en las
// vistas de texto. El check exige MAS ahora: 6 vistas + flechas laterales + 0 prev/next + wiring. ──
await check('views:slider', ['src/views/slider.js', 'index.html'], () => {
  const html = read('index.html');
  const nViews = count(html, '<section class="view');
  assert.strictEqual(nViews, 6, `index.html debe tener 6 secciones de vista — encontradas: ${nViews}`);
  for (const id of ['id="nav-arrows"', 'id="nav-arrow-left"', 'id="nav-arrow-right"', 'id="nav-counter"', 'id="nav-dots"']) {
    assert.ok(html.includes(id), `index.html: falta ${id}`);
  }
  assert.strictEqual(count(html, 'nav-prev') + count(html, 'nav-next'), 0, 'index.html: los botones prev/next fueron QUITADOS en V4-NAV (requisito literal) — no deben volver');
  assert.strictEqual(count(html, 'class="nav-dot"'), 6, `deben existir exactamente 6 dots — encontrados: ${count(html, 'class="nav-dot"')}`);
  const js = read('src/views/slider.js');
  assert.ok(js.includes("getElementById('nav-arrow-left')") && js.includes("getElementById('nav-arrow-right')"), 'slider.js: debe cablear las flechas punk laterales');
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
  assert.strictEqual(count(html, 'aria-label="Ir al slide'), 6, `cada dot necesita aria-label="Ir al slide N" — encontrados: ${count(html, 'aria-label="Ir al slide')}`);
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

// NAV-06 (V7-FONTS): titulos P5 locales + textos Champion Gothic (contrato v7)
await check('nav06:fonts-slides', ['src/styles/slides.css', 'src/styles/fonts.css', 'index.html'], () => {
  const css = read('src/styles/slides.css');
  assert.ok(/\.view h2\s*\{[^}]*font-family:\s*var\(--font-p5\)/.test(css), 'slides.css: .view h2 debe usar var(--font-p5) (P5 Hatty)');
  assert.ok(/\.ransom \.ch\s*\{[^}]*font-family:\s*var\(--font-p5-alt\)/.test(css), 'slides.css: .ransom .ch debe usar var(--font-p5-alt) (P5 Menu Proto)');
  assert.ok(/\.view p\s*\{[^}]*font-family:\s*var\(--font-body\)/.test(css), 'slides.css: .view p debe usar var(--font-body) (Champion Gothic stack)');
  const fonts = read('src/styles/fonts.css');
  assert.ok(fonts.includes('p5hatty-1.ttf'), 'fonts.css: falta @font-face de p5hatty-1.ttf');
  assert.ok(fonts.includes('Persona5MenuFontPrototype-Regular.ttf'), 'fonts.css: falta @font-face de Persona5MenuFontPrototype-Regular.ttf');
  assert.ok(read('index.html').includes('recuerdas Ale') && read('index.html').includes('DIBUJOS ENERGY'), 'index.html: falta el contenido real del regalo (V7-CONTENIDO)');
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
  assert.strictEqual(count(html, 'class="photo-card"'), 4, `deben existir exactamente 6 figures .photo-card — encontradas: ${count(html, 'class="photo-card"')}`);
  assert.strictEqual(count(html, 'class="dibujo-card"'), 4, 'deben existir exactamente 4 figures .dibujo-card (ventana DIBUJOS ENERGY)');
  const cfg = read('src/config.js');
  assert.ok(cfg.includes('export const DEFAULT_PHOTOS'), 'config.js: falta export const DEFAULT_PHOTOS');
  assert.ok(cfg.includes('PEGÁ ACÁ TUS FOTOS'), 'config.js: falta el comentario prominente PEGÁ ACÁ TUS FOTOS');
});

// ── ARIA APG Carousel + prohibición de auto-rotación (estático; PENDING hasta 02-02) ──
await check('aria:carousel', ['src/views/slider.js', 'index.html'], () => {
  const html = read('index.html');
  assert.ok(html.includes('aria-roledescription="carousel"'), 'index.html: #view-container debe tener aria-roledescription="carousel" (APG)');
  assert.strictEqual(count(html, 'aria-roledescription="slide"'), 6, `cada una de las 6 vistas debe tener aria-roledescription="slide" — encontradas: ${count(html, 'aria-roledescription="slide"')}`);
  for (const n of [1, 2, 3, 4, 5, 6]) {
    assert.ok(html.includes(`aria-label="${n} de 6"`), `index.html: la vista ${n} debe tener aria-label="${n} de 6"`);
  }
  assert.ok(html.includes('aria-live="polite"'), 'index.html: falta aria-live="polite" (obligatorio SOLO por ser carrusel MANUAL)');
  assert.ok(html.includes('aria-atomic="false"'), 'index.html: falta aria-atomic="false"');
  assert.ok(html.includes('aria-label="Contenido del regalo"'), 'index.html: falta el label del carrusel (SIN la palabra carousel — regla APG)');
  assert.ok(html.includes('id="nav-counter" aria-hidden="true"'), 'index.html: el contador debe ser aria-hidden="true" (los dots ya anuncian la posición)');
  const joint = srcJs().map((f) => f.text).join('\n');
  assert.strictEqual(count(joint, 'setInterval('), 0, `PROHIBIDO setInterval (auto-rotación fuera de alcance) — encontrados: ${count(joint, 'setInterval(')}`);
});

// ── Phase 3: Tableros — grafiti + notas (PENDING hasta 03-02/03-03) ──
const boardsJs = () => read('src/views/boards/boards.js');

await check('boardscore:unit', ['src/views/boards/boardsCore.js'], async () => {
  const { clampSize, sprayDots, normalizePoint, coerceStrokes, debounce, wrapText, composeGrafiti, composeNote, formatNoteDate } =
    await import('../src/views/boards/boardsCore.js');

  // clampSize (GRAF-03): 1..30, no-numérico → 8
  assert.strictEqual(clampSize(0), 1, 'clampSize(0) → 1');
  assert.strictEqual(clampSize(31), 30, 'clampSize(31) → 30');
  assert.strictEqual(clampSize(8), 8, 'clampSize(8) → 8 (pasa)');
  assert.strictEqual(clampSize(1), 1, 'clampSize(1) → 1');
  assert.strictEqual(clampSize(30), 30, 'clampSize(30) → 30');
  assert.strictEqual(clampSize('x'), 8, "clampSize('x') → 8 (default)");
  assert.strictEqual(clampSize(null), 8, 'clampSize(null) → 8');
  assert.strictEqual(clampSize(NaN), 8, 'clampSize(NaN) → 8');

  // normalizePoint: clamp 0..1 (coords del puntero)
  assert.deepStrictEqual(normalizePoint(50, 100, 200, 400), [0.25, 0.25], 'normalizePoint centro-cuarto');
  assert.deepStrictEqual(normalizePoint(-10, 500, 200, 400), [0, 1], 'normalizePoint clampea fuera de rango');
  assert.deepStrictEqual(normalizePoint(0, 0, 200, 400), [0, 0], 'normalizePoint origen');
  assert.deepStrictEqual(normalizePoint(5, 5, 0, 0), [0, 0], 'normalizePoint con dims 0 → [0,0] (sin NaN)');

  // sprayDots (GRAF-07): rng seeded → determinismo + count + bounds + radio 0
  const mkRng = () => { let i = 0; return () => ((i++ * 9301 + 49297) % 233280) / 233280; };
  const dots1 = sprayDots(100, 100, 20, 24, mkRng());
  const dots2 = sprayDots(100, 100, 20, 24, mkRng());
  assert.strictEqual(dots1.length, 24, 'sprayDots emite EXACTAMENTE density puntos');
  assert.deepStrictEqual(dots1, dots2, 'sprayDots con rng seeded es DETERMINISTA (replay idéntico)');
  for (const [x, y] of dots1) {
    assert.ok(Math.hypot(x - 100, y - 100) <= 20 + 1e-9, `sprayDots: todo punto dentro del radio (${x},${y})`);
  }
  const dots0 = sprayDots(50, 50, 0, 5, mkRng());
  for (const [x, y] of dots0) {
    assert.ok(x === 50 && y === 50, 'sprayDots con radio 0 → todos en el centro');
  }

  // coerceStrokes (GRAF-10): cualquier basura → shape válido + flag changed
  assert.deepStrictEqual(coerceStrokes(null), { strokes: [], changed: false }, 'null (primer boot) → [] sin re-escritura');
  assert.deepStrictEqual(coerceStrokes('basura'), { strokes: [], changed: true }, 'string → [] + changed');
  assert.deepStrictEqual(coerceStrokes(42), { strokes: [], changed: true }, 'número → [] + changed');
  assert.deepStrictEqual(coerceStrokes({ v: 1, strokes: { a: 1 } }), { strokes: [], changed: true }, 'strokes no-array → [] + changed');
  const okShape = { v: 1, strokes: [{ mode: 'brush', color: '#e01e1e', size: 8, points: [[0.1, 0.2], [0.3, 0.4]] }] };
  assert.deepStrictEqual(coerceStrokes(okShape), { strokes: okShape.strokes, changed: false }, 'shape válido pasa INTACTO sin changed');
  const conBasura = { v: 1, strokes: [
    { mode: 'marker', color: '#fff', size: 5, points: [[0.1, 0.1]] },            // mode inválido → fuera
    { mode: 'brush', color: '#fff', size: 99, points: [[0.1, 0.1]] },            // size 99 → 30
    { mode: 'eraser', color: '#000', size: 5, points: [[0.1], 'x', [0.5, 'y']] }, // points no-pares → stroke fuera
    { mode: 'brush', color: '#fff', size: 5, points: [[1.5, 0.2], [-0.3, 2]] },   // points clampeados a 0..1
    { mode: 'spray', color: '#fff', size: 5, density: 'x', points: [[0.5, 0.5]] }, // density no-numérica → 24
  ] };
  const coer = coerceStrokes(conBasura);
  assert.strictEqual(coer.changed, true, 'shape con basura → changed true (re-escribir clave)');
  assert.strictEqual(coer.strokes.length, 3, 'mode inválido y points inválidos FILTRAN strokes → quedan 3');
  assert.strictEqual(coer.strokes[0].size, 30, 'size 99 → clamp 30');
  // tras descartar el eraser inválido, el orden de SALIDA es [brush30, brushClamped, spray] — el stroke
  // clampeado queda en [1] (jamás reordenar el output: rompería la semántica de replay del eraser)
  assert.deepStrictEqual(coer.strokes[1].points, [[1, 0.2], [0, 1]], 'points fuera de 0..1 se clampean');
  assert.strictEqual(coer.strokes[1].density, undefined, 'density SOLO existe en spray');
  assert.strictEqual(coer.strokes[1].mode, 'brush', 'orden preservado (el brush clampeado queda en [1])');
  assert.strictEqual(coer.strokes.find((s) => s.mode === 'spray').density, 24, 'spray sin density válida → 24');

  // debounce (NOTE-02): timers INYECTADOS → determinista e instantáneo
  let pending = null;
  const timers = {
    setTimeout: (f) => { pending = f; return 1; },
    clearTimeout: () => { pending = null; },
  };
  const calls = [];
  const d = debounce((v) => calls.push(v), 500, timers);
  d('a'); d('b'); d('c'); d('d'); d('e');
  assert.strictEqual(calls.length, 0, 'debounce: NINGUNA ejecución antes del delay');
  assert.notStrictEqual(pending, null, 'debounce: hay timer pendiente');
  pending(); // flush del timer falso
  assert.deepStrictEqual(calls, ['e'], 'debounce: 5 llamadas → 1 ejecución con el ÚLTIMO valor');
  d('x');
  d.cancel();
  assert.strictEqual(pending, null, 'debounce: cancel() limpia el timer');

  // wrapText (NOTE-04): palabras completas, corte duro, \n, vacío
  assert.deepStrictEqual(wrapText('hola mundo punk', 10, (s) => s.length), ['hola mundo', 'punk'], 'envuelve por espacios sin partir palabras');
  assert.deepStrictEqual(wrapText('abcdefghij', 4, (s) => s.length), ['abcd', 'efgh', 'ij'], 'línea sin espacios → corte duro');
  assert.deepStrictEqual(wrapText('uno\ndos', 10, (s) => s.length), ['uno', 'dos'], 'respeta saltos de línea');
  assert.deepStrictEqual(wrapText('', 10, (s) => s.length), [], 'texto vacío → sin líneas');

  // composeGrafiti (GRAF-08): ctx-stub grabador — orden fillRect→replay + eraser destination-out
  const makeCtx = () => {
    const rec = [];
    const ctx = {
      fillStyle: '', strokeStyle: '', lineWidth: 0, lineCap: '', lineJoin: '', font: '',
      fillRect: (...a) => rec.push(['fillRect', ...a]),
      beginPath: () => rec.push(['beginPath']),
      moveTo: (...a) => rec.push(['moveTo', ...a]),
      lineTo: (...a) => rec.push(['lineTo', ...a]),
      quadraticCurveTo: (...a) => rec.push(['quadraticCurveTo', ...a]),
      arc: (...a) => rec.push(['arc', ...a]),
      fill: () => rec.push(['fill']),
      stroke: () => rec.push(['stroke']),
      fillText: (...a) => rec.push(['fillText', ...a]),
      clearRect: () => rec.push(['clearRect']),
      measureText: (s) => ({ width: String(s).length }),
    };
    const gcoHist = [];
    Object.defineProperty(ctx, 'globalCompositeOperation', {
      get: () => gcoHist[gcoHist.length - 1] || 'source-over',
      set: (v) => gcoHist.push(v),
    });
    ctx.__rec = rec;
    ctx.__gco = gcoHist;
    return ctx;
  };
  const strokesExport = [
    { mode: 'brush', color: '#e01e1e', size: 8, points: [[0, 0], [0.5, 0.5], [1, 1]] },
    { mode: 'spray', color: '#f2efe9', size: 10, density: 3, points: [[0.2, 0.2], [0.4, 0.4]] },
    { mode: 'eraser', color: '#000000', size: 12, points: [[0.5, 0], [0.5, 1]] },
  ];
  const c1 = makeCtx();
  composeGrafiti(c1, strokesExport, { width: 200, height: 100, bg: '#1a1a1a' });
  assert.strictEqual(c1.__rec[0][0], 'fillRect', 'composeGrafiti: fillRect del fondo es la PRIMERA llamada (PNG jamás transparente)');
  assert.deepStrictEqual(c1.__rec[0].slice(1), [0, 0, 200, 100], 'composeGrafiti: fillRect cubre TODO el canvas');
  assert.ok(c1.__rec.some(([m]) => m === 'quadraticCurveTo'), 'composeGrafiti: brush replaya con curvas cuadráticas');
  assert.ok(c1.__gco.includes('destination-out'), 'composeGrafiti: el eraser activa destination-out');
  assert.strictEqual(c1.__gco[c1.__gco.length - 1], 'source-over', 'composeGrafiti: destination-out se RESTAURA a source-over');
  const c2 = makeCtx();
  composeGrafiti(c2, strokesExport, { width: 200, height: 100, bg: null });
  assert.strictEqual(c2.__rec.filter(([m]) => m === 'fillRect').length, 0, 'composeGrafiti con bg:null → SIN fillRect (redraw vivo, fondo es CSS)');
  const c3 = makeCtx();
  composeGrafiti(c3, [], { width: 200, height: 100, bg: '#1a1a1a' });
  assert.deepStrictEqual(c3.__rec, [['fillRect', 0, 0, 200, 100]], 'composeGrafiti sin strokes → solo fondo');

  // composeNote (NOTE-04): papel + fecha + ≥1 línea + font seteado
  const c4 = makeCtx();
  composeNote(c4, { text: 'hola punk', addedAt: new Date(2026, 11, 21).getTime() }, { width: 480, height: 360, bg: '#d8d3c8', font: '16px "Special Elite"', ink: '#0d0d0d' });
  assert.strictEqual(c4.__rec[0][0], 'fillRect', 'composeNote: papel PRIMERO');
  assert.strictEqual(c4.font, '16px "Special Elite"', 'composeNote: setea ctx.font');
  const textos = c4.__rec.filter(([m]) => m === 'fillText').map(([, t]) => t);
  assert.ok(textos.length >= 2, 'composeNote: dibuja fecha + al menos una línea');
  assert.ok(textos.some((t) => t === '21/12/2026'), 'composeNote: dibuja la fecha formateada');

  // formatNoteDate (NOTE-03): dd/mm/yyyy con es-AR (Node full-icu)
  assert.strictEqual(formatNoteDate(new Date(2026, 11, 21).getTime()), '21/12/2026', 'formatNoteDate → dd/mm/yyyy');
  assert.strictEqual(formatNoteDate('no-es-fecha'), '', 'formatNoteDate con basura → "" (jamás "Invalid Date")');
});

// graf:canvas — GRAF-01/09: Pointer Events + dpr setTransform + touch-action en el canvas
await check('graf:canvas', ['src/views/boards/boards.js', 'src/styles/boards.css', 'index.html'], () => {
  const js = boardsJs();
  for (const needle of ['pointerdown', 'pointermove', 'pointerup', 'pointercancel', 'setPointerCapture',
    'getBoundingClientRect', 'isPrimary', 'devicePixelRatio', 'setTransform', 'ResizeObserver']) {
    assert.ok(js.includes(needle), `boards.js: falta "${needle}" (GRAF-01/09)`);
  }
  assert.strictEqual(count(js, '.scale(dpr'), 0, 'PROHIBIDO ctx.scale(dpr — compone la matriz en cada resize (usar setTransform)');
  const css = read('src/styles/boards.css');
  assert.ok(/#board-canvas\s*\{[^}]*touch-action:\s*none/.test(css), 'boards.css: falta touch-action: none EN #board-canvas (GRAF-01 touch)');
  assert.ok(css.includes('aspect-ratio'), 'boards.css: falta aspect-ratio del board (las coords normalizadas lo exigen)');
  const html = read('index.html');
  assert.ok(html.includes('<canvas id="board-canvas" tabindex="0"'), 'index.html: el canvas necesita tabindex="0" (click → foco → guard NAV-03)');
  assert.ok(/id="board-canvas"[^>]*role="img"/.test(html), 'index.html: canvas con role="img" + aria-label');
});

// graf:tools — GRAF-02/03: 4 swatches + color libre + range 1-30, colores desde tokens
await check('graf:tools', ['src/views/boards/boards.js', 'index.html'], () => {
  const html = read('index.html');
  const nSw = count(html, 'class="swatch" data-color=');
  assert.strictEqual(nSw, 4, `index.html: 4 swatches punk con data-color — encontrados: ${nSw}`);
  assert.ok(html.includes('type="color"'), 'index.html: falta el selector libre <input type="color"> (GRAF-02)');
  assert.ok(/id="board-size"[^>]*min="1"[^>]*max="30"/.test(html), 'index.html: range de grosor debe ser min="1" max="30" (GRAF-03)');
  const js = boardsJs();
  assert.ok(js.includes('getComputedStyle'), 'boards.js: colores leídos de tokens.css via getComputedStyle (EST-01 — el canvas no resuelve var())');
  assert.ok(js.includes('fillStyle'), 'boards.js: el color llega al canvas via fillStyle');
});

// graf:eraser — GRAF-04: destination-out + restauración + PROHIBIDO alpha:false
await check('graf:eraser', ['src/views/boards/boardsCore.js', 'src/views/boards/boards.js'], () => {
  const joint = read('src/views/boards/boardsCore.js') + '\n' + boardsJs();
  assert.ok(joint.includes('destination-out'), 'falta destination-out (GRAF-04)');
  assert.ok(joint.includes('globalCompositeOperation'), 'falta globalCompositeOperation (GRAF-04)');
  assert.ok(joint.includes("'source-over'"), 'falta restaurar source-over tras borrar (si no, todo lo demás borra)');
  const all = srcJs().map((f) => f.text).join('\n');
  assert.strictEqual(count(all, 'alpha:false') + count(all, 'alpha: false'), 0,
    'PROHIBIDO getContext con alpha:false — el borrador necesita canvas transparente para revelar el fondo CSS');
});

// graf:overlay — GRAF-05: overlay punk + PROHIBIDO confirm() nativo
await check('graf:overlay', ['index.html', 'src/views/boards/boards.js'], () => {
  const html = read('index.html');
  assert.ok(html.includes('id="clear-overlay"'), 'index.html: falta #clear-overlay (GRAF-05)');
  assert.ok(/id="clear-overlay"[^>]*role="dialog"/.test(html), '#clear-overlay debe tener role="dialog"');
  assert.ok(/id="clear-overlay"[^>]*aria-modal="true"/.test(html), '#clear-overlay debe tener aria-modal="true"');
  assert.ok(html.includes('id="clear-yes"') && html.includes('id="clear-no"'), 'index.html: faltan los botones clear-yes/clear-no');
  const js = boardsJs();
  assert.ok(js.includes('clear-yes') && js.includes('clear-no'), 'boards.js: cablear los botones del overlay');
  assert.ok(js.includes('is-open'), 'boards.js: el overlay se alterna con la clase is-open (+ hidden)');
  const all = srcJs().map((f) => f.text).join('\n');
  assert.strictEqual(count(all, 'confirm('), 0, `PROHIBIDO confirm() nativo (GRAF-05 + Out of Scope) — encontrados: ${count(all, 'confirm(')}`);
});

// graf:undo — GRAF-06: pop + replay + persistir
await check('graf:undo', ['src/views/boards/boards.js'], () => {
  const js = boardsJs();
  assert.ok(js.includes("'board-undo'"), 'boards.js: cablear el botón undo (GRAF-06)');
  assert.ok(js.includes('.pop('), 'boards.js: undo = strokes.pop() + replay (pila vectorial, sin snapshots PNG)');
  assert.ok(js.includes("save('strokes'"), 'boards.js: persistir tras undo');
});

// graf:spray — GRAF-07: sprayDots del core + control de densidad dedicado
await check('graf:spray', ['src/views/boards/boards.js', 'index.html'], () => {
  const js = boardsJs();
  assert.ok(js.includes('sprayDots'), 'boards.js: usar sprayDots del core (GRAF-07)');
  assert.ok(js.includes("'spray-density'"), 'boards.js: cablear el control de densidad');
  const html = read('index.html');
  assert.ok(/id="spray-density"[^>]*min="5"[^>]*max="50"/.test(html), 'index.html: falta #spray-density min="5" max="50" (densidad ajustable)');
});

// graf:export — GRAF-08: toBlob + objectURL + download + compose con fondo
await check('graf:export', ['src/views/boards/boardsCore.js', 'src/views/boards/boards.js'], () => {
  const js = boardsJs();
  for (const needle of ['toBlob', 'createObjectURL', 'revokeObjectURL', 'download', "createElement('canvas')"]) {
    assert.ok(js.includes(needle), `boards.js: falta "${needle}" (GRAF-08)`);
  }
  assert.ok(read('src/views/boards/boardsCore.js').includes('fillRect'), 'boardsCore.js: composeGrafiti pinta el fondo con fillRect (PNG jamás transparente)');
});

// graf:persist — GRAF-10: vector JSON via facade + coerce + PROHIBIDO toDataURL + PROHIBIDO localStorage directo
await check('graf:persist', ['src/views/boards/boards.js'], () => {
  const js = boardsJs();
  assert.ok(js.includes("save('strokes'"), "boards.js: persistir via save('strokes', { v: 1, strokes }) (GRAF-10)");
  assert.ok(js.includes("load('strokes'"), 'boards.js: restaurar los strokes al boot');
  assert.ok(js.includes('coerceStrokes'), 'boards.js: coerción de shape al boot (la facade cubre JSON roto, NO shapes inválidos-parseables)');
  const all = srcJs().map((f) => f.text).join('\n');
  assert.strictEqual(count(all, 'toDataURL'), 0, `PROHIBIDO toDataURL en TODO src/ (vector JSON o nada — cuota ~5MB) — encontrados: ${count(all, 'toDataURL')}`);
  for (const f of srcJs()) {
    if (f.rel === 'src/storage.js') continue;
    const n = count(f.text, 'localStorage.');
    assert.strictEqual(n, 0, `${f.rel}: localStorage directo PROHIBIDO (usar la facade src/storage.js) — encontrados: ${n}`);
  }
});

// notes:board — NOTE-01: textarea estática (needsFiles INCLUYE boards.js: index.html existe HOY y
// sin este gate el check correría y FALLARÍA desde acá — queda ⏭ hasta que textarea y wiring
// coexistan en 03-02 Task 2)
await check('notes:board', ['index.html', 'src/views/boards/boards.js'], () => {
  const html = read('index.html');
  assert.ok(html.includes('<textarea id="note-input"'), 'index.html: falta <textarea id="note-input"> en la vista tableros (NOTE-01)');
});

// notes:debounce — NOTE-02: input + debounce 500 + noteDraft
await check('notes:debounce', ['src/views/boards/boards.js'], () => {
  const js = boardsJs();
  assert.ok(js.includes("'input'"), "boards.js: escuchar el evento 'input' del textarea (NOTE-02)");
  assert.ok(js.includes('debounce('), 'boards.js: usar debounce del core');
  assert.ok(js.includes('500'), 'boards.js: debounce de ~500ms');
  assert.ok(js.includes("save('noteDraft'"), "boards.js: persistir el borrador en 'noteDraft'");
});

// notes:list — NOTE-03: EXACTAMENTE 8 slots estáticos + textContent + MAX_NOTES
await check('notes:list', ['index.html', 'src/views/boards/boards.js'], () => {
  const html = read('index.html');
  const n = count(html, 'class="note-card"');
  assert.strictEqual(n, 8, `index.html: EXACTAMENTE 8 slots .note-card (patrón photo-card) — encontrados: ${n}`);
  const js = boardsJs();
  assert.ok(js.includes('textContent') && js.includes('hidden'), 'boards.js: slots se llenan con textContent + toggle hidden (el JS NUNCA genera DOM)');
  assert.ok(js.includes('note-del'), 'boards.js: cablear eliminar nota');
  assert.ok(js.includes('MAX_NOTES'), 'boards.js: cap del modelo = MAX_NOTES (8)');
});

// notes:export — NOTE-04: fonts.load + composeNote + toBlob
await check('notes:export', ['src/views/boards/boardsCore.js', 'src/views/boards/boards.js'], () => {
  const js = boardsJs();
  for (const needle of ['document.fonts.load', 'composeNote', 'fillText', 'toBlob', 'download']) {
    assert.ok(js.includes(needle), `boards.js: falta "${needle}" (NOTE-04)`);
  }
});

// reveal:spotify-view — guard de la regresión #1: el reveal se deriva del DOM, jamás de la posición
await check('reveal:spotify-view', ['src/views/slider.js', 'src/views/boards/boards.js'], () => {
  const js = read('src/views/slider.js');
  assert.strictEqual(count(js, 'current === total'), 0,
    'PROHIBIDO current === total como trigger del reveal (con 6 vistas revelaría el TABLERO — regresión R2/reveal)');
  assert.ok(js.includes('#playlist-form'), 'slider.js: la vista Spotify se DERIVA del DOM (la .view que contiene #playlist-form)');
  assert.ok(js.includes('revealPlayer'), 'slider.js: conserva revealPlayer');
});

// ── Phase 4: EST-03 stickers zine + README del regalo + entrega (PENDING hasta 04-02/04-03) ──

// est03:stickers — los stickers existen, son decorativos puros y no degradan nada
// (needsFiles = stickers.css: como index.html ya existe, el gate ES stickers.css;
//  por eso 04-02 agrega PRIMERO el HTML y DESPUÉS el CSS — la suite jamás queda roja)
await check('est03:stickers', ['src/styles/stickers.css', 'index.html'], () => {
  const css = read('src/styles/stickers.css');
  const html = read('index.html');

  // (a) ≥6 stickers en el HTML, TODOS aria-hidden="true" (decoración fuera del árbol a11y)
  const nStickers = count(html, 'class="sticker');
  assert.ok(nStickers >= 6, `index.html: se esperaban ≥6 elementos class="sticker …" — encontrados: ${nStickers}`);
  const tags = html.match(/<[^>]*class="sticker[^>]*>/g) || [];
  for (const t of tags) {
    assert.ok(t.includes('aria-hidden="true"'), `sticker SIN aria-hidden="true": ${t.slice(0, 90)}`);
  }

  // (b) disciplina de la clase base (tape en ::before PROPIO del sticker — los de .view están ocupados)
  for (const needle of ['pointer-events: none', 'position: absolute', 'rotate(', '::before']) {
    assert.ok(css.includes(needle), `stickers.css: falta "${needle}" (disciplina/tape del sticker — EST-03)`);
  }

  // (c) z-index: 0 ocurrencias o todas ≤ 40 (jamás pisar player 50 / nav 60 / overlay 90 / gate 100)
  for (const m of css.matchAll(/z-index:\s*(\d+)/g)) {
    assert.ok(Number(m[1]) <= 40, `stickers.css: z-index ${m[1]} > 40 (pisa player/nav/overlay/gate)`);
  }

  // (d) keyframes SOLO transform/opacity (presupuesto perf de Phase 1 — jamás animar layout/pintura)
  const kfRe = /@keyframes\s+[\w-]+\s*\{/g;
  let kf;
  while ((kf = kfRe.exec(css)) !== null) {
    let depth = 1, i = kfRe.lastIndex;
    while (depth > 0 && i < css.length) {
      if (css[i] === '{') depth++;
      else if (css[i] === '}') depth--;
      i++;
    }
    const block = css.slice(kfRe.lastIndex, i - 1);
    for (const prohibido of ['background-position', 'width:', 'height:', 'clip-path', 'background:', 'top:', 'left:', 'right:', 'bottom:']) {
      assert.strictEqual(count(block, prohibido), 0, `@keyframes de stickers.css anima "${prohibido}" — SOLO transform/opacity`);
    }
    assert.ok(/transform|opacity/.test(block), '@keyframes de stickers.css sin transform/opacity → vacía/inválida');
  }

  // (e/f/g) disciplina global del archivo
  assert.strictEqual(count(css, 'transition: all'), 0, 'PROHIBIDO transition: all en stickers.css (fade corporativo)');
  const hexes = css.match(/#[0-9a-fA-F]{3,6}\b/g) || [];
  assert.strictEqual(hexes.length, 0, `cero hex en stickers.css (todo via var(--punk-*); en data-URI usar %23) — encontrados: ${hexes.join(', ')}`);
  if (css.includes('animation:')) {
    assert.ok(css.includes('prefers-reduced-motion'), 'stickers.css: si hay animation (wobble) exige opt-out prefers-reduced-motion');
  }

  // (h) guard canvas-taint (auditoría Mia): drawImage JAMÁS entra a src/
  const joint = srcJs().map((f) => f.text).join('\n');
  assert.strictEqual(count(joint, 'drawImage'), 0, `PROHIBIDO drawImage en src/ (canvas taint) — encontrados: ${count(joint, 'drawImage')}`);
});

// readme:gift — el README del regalo documenta lo esencial (criterio 3; PENDING hasta 04-03)
await check('readme:gift', ['public/LEEME.md'], () => {
  const md = read('public/LEEME.md');
  for (const needle of ['DEFAULT_PLAYLIST_URL', 'DEFAULT_PHOTOS', 'PEGÁ ACÁ', 'doble click', 'previews', '30 seg', 'npm run build', 'npm install', 'localStorage']) {
    assert.ok(md.includes(needle), `public/LEEME.md: falta "${needle}" (README del regalo — criterio 3)`);
  }
});

// delivery:readme-dist — el README VIAJA con la entrega: el build copia public/ as-is a dist/
// (criterio 3; PENDING hasta el primer build con public/LEEME.md — pasa con npm run validate)
await check('delivery:readme-dist', ['dist/LEEME.md'], () => {
  const md = read('dist/LEEME.md');
  assert.ok(md.includes('doble click'), 'dist/LEEME.md: contenido inesperado (el copy public→dist no trajo el LEEME real)');
});

// ─── Phase 1 (idea v2): contrato Nyquist — checks gated, nacen ⏭ PENDING (anti false-completion) ───

// resp:responsive — V2-RESP (gate: responsive.css, plan 01-04)
await check('resp:responsive', ['src/styles/responsive.css'], () => {
  const css = read('src/styles/responsive.css');
  assert.ok(css.includes('@media (max-width: 768px)'), 'responsive.css: falta @media (max-width: 768px) (breakpoint móvil)');
  const movil = css.slice(css.indexOf('@media (max-width: 768px)'));
  assert.ok(movil.includes('#view-container') && movil.includes('margin-left: 0'), 'responsive.css: #view-container margin-left debe ir a 0 en móvil (shell.css fija 440px)');
  assert.ok(movil.includes('.player-panel'), 'responsive.css: el player-panel debe acomodarse en móvil (380px no entra en 360px)');
  assert.ok(movil.includes('clamp('), 'responsive.css: tipografía escalable con clamp() en móvil');
  assert.ok(css.includes('min-height: 44px') || css.includes('min-width: 44px'), 'responsive.css: touch targets ≥44px (WCAG 2.5.5)');
  assert.strictEqual(count(css, 'touch-action'), 0, 'PROHIBIDO touch-action en responsive.css (#board-canvas es INTOCABLE — boards.css, Pitfall 8 del research)');
  assert.strictEqual(count(css, 'transition: all'), 0, 'PROHIBIDO transition: all en responsive.css');
});

// uiux:polish — V2-UIUX (gate: uiux.css, plan 01-05)
await check('uiux:polish', ['src/styles/uiux.css'], () => {
  const css = read('src/styles/uiux.css');
  assert.ok(count(css, ':focus-visible') >= 6, `uiux.css: :focus-visible en ≥6 grupos de componentes (nav prev/next, playlist-form, player-toggle, player-btn, overlay, gate) — encontrados: ${count(css, ':focus-visible')}`);
  assert.strictEqual(count(css, 'transition: all'), 0, 'PROHIBIDO transition: all en uiux.css (fade corporativo)');
  const hexes = css.match(/#[0-9a-fA-F]{3,6}\b/g) || [];
  assert.strictEqual(hexes.length, 0, `cero hex en uiux.css (todo via var(--punk-*) / var(--font-*), tokens.css única fuente de verdad) — encontrados: ${hexes.join(', ')}`);
  assert.ok(count(css, 'var(--punk-') >= 6, `uiux.css: ≥6 usos de var(--punk-*) (lenguaje punk consistente) — encontrados: ${count(css, 'var(--punk-')}`);
  const kfRe = /@keyframes\s+[\w-]+\s*\{/g;
  let kf;
  while ((kf = kfRe.exec(css)) !== null) {
    let depth = 1, i = kfRe.lastIndex;
    while (depth > 0 && i < css.length) {
      if (css[i] === '{') depth++;
      else if (css[i] === '}') depth--;
      i++;
    }
    const block = css.slice(kfRe.lastIndex, i - 1);
    for (const prohibido of ['background-position', 'width:', 'height:', 'clip-path', 'top:', 'left:', 'right:', 'bottom:']) {
      assert.strictEqual(count(block, prohibido), 0, `@keyframes de uiux.css anima "${prohibido}" — SOLO transform/opacity (presupuesto perf)`);
    }
    assert.ok(/transform|opacity/.test(block), '@keyframes de uiux.css sin transform/opacity → vacía/inválida');
  }
  if (css.includes('transition') || css.includes('animation')) {
    assert.ok(css.includes('prefers-reduced-motion'), 'uiux.css: si anima (transition/animation), exige opt-out prefers-reduced-motion');
  }
});

// embed:css-only — V2-EMBED (gate: playerCard.js, plan 01-03)
await check('embed:css-only', ['src/player/playerCard.js'], () => {
  const css = read('src/styles/player.css');
  assert.ok(css.includes('.embed-hidden'), 'player.css: falta la clase ortogonal .embed-hidden (visibilidad del embed = hecho de NAVEGACIÓN, no mezclar con .is-collapsed)');
  assert.ok(/\.player-layer\.embed-hidden \.player-embed-slot/.test(css), 'player.css: .embed-hidden debe ocultar .player-embed-slot (el recuadro grande)');
  for (const needle of ['opacity: 0', 'visibility: hidden', 'pointer-events: none']) {
    assert.ok(css.includes(needle), `player.css: falta "${needle}" (técnica del contrato de colapso — jamás display:none)`);
  }
  assert.strictEqual(count(css, 'display: none'), 0, 'PROHIBIDO display:none en player.css (el iframe del embed jamás se display:none — R2)');
  const js = read('src/views/slider.js');
  assert.ok(!/toggle\('embed-hidden'/.test(js), 'slider.js: el swap embed/card quedo en el PASADO (V7-CARD: el reproductor mantiene la card punk SIEMPRE - el iframe vive oculto y el audio sigue)');
  assert.ok(/\.embed-layer/.test(js) && /is-band-on/.test(js), 'slider.js: la ventana de playlist aparte se muestra SOLO en banda sonora (toggle is-band-on simetrico)');
});

// player:card — V2-PLAYER (gate: playerCard.js, plan 01-03)
await check('player:card', ['src/player/playerCard.js', 'index.html'], () => {
  const js = read('src/player/playerCard.js');
  for (const needle of ['playback_started', 'playback_update', 'togglePlay', 'restart', 'trackMeta', 'goToSpotify', 'setAttribute', 'textContent']) {
    assert.ok(js.includes(needle), `playerCard.js: falta "${needle}" (superficie REAL de la IFrame API — Pattern 3 de 01-RESEARCH.md)`);
  }
  const html = read('index.html');
  assert.ok(html.includes('id="player-cover"'), 'index.html: falta el slot estático id="player-cover" (carátula)');
  assert.ok(html.includes('id="player-track"'), 'index.html: falta el slot estático id="player-track" (nombre del track, aria-live polite)');
  assert.ok(html.includes('id="player-playpause"') && html.includes('id="player-restart"'), 'index.html: faltan los botones verticales player-playpause / player-restart');
  const joint = srcJs().map((f) => f.text).join('\n');
  for (const prohibido of ['track_changed', 'play_state', '.next(', '.previous(', 'setVolume(']) {
    assert.strictEqual(count(joint, prohibido), 0, `PROHIBIDO en src/ — NO existe en la IFrame API real (bridge 2026, verificado en 01-RESEARCH.md): "${prohibido}" — encontradas: ${count(joint, prohibido)}`);
  }
});

// trackmeta:unit — V2-PLAYER (gate: trackMeta.js, plan 01-03 T1; unit pura con fetch INYECTADO, patrón slidercore:unit)
await check('trackmeta:unit', ['src/player/trackMeta.js'], async () => {
  const { oembedUrl, resolveMeta, CARATULA_PUNK } = await import('../src/player/trackMeta.js');
  assert.strictEqual(oembedUrl('spotify:track:3n3Ppam7vgaVa1iaRUc9Lp'),
    'https://open.spotify.com/oembed?url=https://open.spotify.com/track/3n3Ppam7vgaVa1iaRUc9Lp', 'oembedUrl(track URI) → URL completa de oEmbed (Pitfall 5: la URI bare devuelve oEmbed vacío)');
  assert.strictEqual(oembedUrl('spotify:playlist:37i9dQZF1DXcBWIGoYBM5M'),
    'https://open.spotify.com/oembed?url=https://open.spotify.com/playlist/37i9dQZF1DXcBWIGoYBM5M', 'oembedUrl(playlist URI) → URL de oEmbed (diseño agnóstico track/playlist)');
  assert.strictEqual(oembedUrl('basura'), null, 'oembedUrl(basura) → null');
  assert.strictEqual(oembedUrl(null), null, 'oembedUrl(null) → null');
  assert.strictEqual(oembedUrl('spotify:track:CORTO'), null, 'oembedUrl: ID de <22 chars → null');
  assert.ok(CARATULA_PUNK.startsWith('data:image/svg+xml,'), 'CARATULA_PUNK debe ser un data-URI SVG (fallback punk, patrón punkFoto de config.js — cero assets)');
  let llamadas = 0;
  const fetchFalso = async () => { llamadas++; return { ok: true, json: async () => ({ title: 'Tema Punk', thumbnail_url: 'https://img/cover.jpg' }) }; };
  const meta1 = await resolveMeta('spotify:track:3n3Ppam7vgaVa1iaRUc9Lp', fetchFalso);
  assert.deepStrictEqual(meta1, { title: 'Tema Punk', thumbnail_url: 'https://img/cover.jpg' }, 'resolveMeta → { title, thumbnail_url } del oEmbed');
  await resolveMeta('spotify:track:3n3Ppam7vgaVa1iaRUc9Lp', fetchFalso);
  assert.strictEqual(llamadas, 1, 'resolveMeta: cache — la 2ª llamada NO re-invoca fetch');
  const meta2 = await resolveMeta('spotify:track:BAD', fetchFalso);
  assert.strictEqual(meta2, null, 'resolveMeta: URI inválida → null SIN llamar a fetch');
  const fetchRoto = async () => { throw new Error('sin red'); };
  const meta3 = await resolveMeta('spotify:album:0TnOYIS6j1vqIfV5pBhPQm', fetchRoto);
  assert.strictEqual(meta3, null, 'resolveMeta: fetch que lanza → null (fallback punk, jamás excepción)');
});

// tool:pwa-config — V2-TOOL (gate: swRegister.js, plan 01-02 T2; las decisiones v1 de build NO se tocan)
await check('tool:pwa-config', ['src/player/swRegister.js'], () => {
  const pkg = JSON.parse(read('package.json'));
  assert.ok(pkg.devDependencies['vite-plugin-pwa'], 'package.json: falta devDependency vite-plugin-pwa (V2-TOOL)');
  const cfg = read('vite.config.js');
  assert.ok(cfg.includes("base: './'"), 'vite.config.js: base: ./ debe seguir INTACTO (invariante file://)');
  assert.ok(cfg.includes('viteSingleFile'), 'vite.config.js: viteSingleFile debe seguir INTACTO (inlinea TODO en dist/index.html)');
  assert.ok(cfg.includes('VitePWA'), 'vite.config.js: falta VitePWA en plugins');
  assert.ok(cfg.includes('injectRegister: null'), 'vite.config.js: injectRegister null (registro 100% manual bajo el guard file:// de swRegister.js — el auto-inject no tiene guard y lanza TypeError bajo file://)');
});

// pwa:manifest-config — V2-PWA (gate: swRegister.js + public/pwa-192.png, plan 01-02 T1+T2)
await check('pwa:manifest-config', ['src/player/swRegister.js', 'public/pwa-192.png'], () => {
  const cfg = read('vite.config.js');
  for (const needle of ["name: 'REGALO PUNK'", "short_name: 'REGALO'", "theme_color: '#0d0d0d'", "background_color: '#0d0d0d'", "display: 'standalone'", "start_url: './index.html'", "scope: './'"]) {
    assert.ok(cfg.includes(needle), `vite.config.js manifest: falta ${needle}`);
  }
  for (const icono of ['pwa-192.png', 'pwa-512.png', 'pwa-maskable-512.png']) {
    assert.ok(cfg.includes(icono) && existsSync(join(ROOT, 'public', icono)), `manifest: el icono ${icono} debe existir en public/ Y estar referenciado (Pitfall 6: iconos fantasma = manifest no instalable)`);
  }
  assert.ok(cfg.includes("globPatterns: ['**/*.{html,webmanifest,png,md,jpg,webp}']"), 'vite.config.js: workbox.globPatterns debe cubrir html/webmanifest/png/md/jpg/webp (v6: public/img completo — SIN js/css: singlefile ya los inlinó; SIN includeAssets: Pitfall 7)');
  assert.ok(cfg.includes("navigateFallback: 'index.html'"), 'vite.config.js: falta workbox.navigateFallback');
  assert.ok(cfg.includes('devOptions: { enabled: false }'), 'vite.config.js: devOptions.enabled false (SW apagado en vite dev)');
});

// pwa:file-guard — V2-PWA (gate: swRegister.js, plan 01-02 T2; constraint bloqueado: SW NO funciona bajo file://)
await check('pwa:file-guard', ['src/player/swRegister.js'], () => {
  const js = read('src/player/swRegister.js');
  assert.ok(js.includes("location.protocol === 'https:'"), 'swRegister.js: falta el guard de protocolo https');
  assert.ok(js.includes("location.hostname === 'localhost'") || js.includes("location.hostname === '127.0.0.1'"), 'swRegister.js: falta el guard localhost/127.0.0.1 (secure context — MDN register(): TypeError si scheme ≠ http/https)');
  assert.ok(js.includes('registerSW'), 'swRegister.js: falta registerSW (virtual:pwa-register)');
  const otros = srcJs().filter((f) => f.rel !== 'src/player/swRegister.js' && f.text.includes('navigator.serviceWorker'));
  assert.strictEqual(otros.length, 0, `solo swRegister.js puede tocar navigator.serviceWorker — en: ${otros.map((f) => f.rel).join(', ')}`);
});

// pwa:icons — V2-PWA (gate: public/pwa-192.png, plan 01-02 T1)
await check('pwa:icons', ['public/pwa-192.png'], () => {
  const PNG_SIG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  for (const f of ['public/pwa-192.png', 'public/pwa-512.png', 'public/pwa-maskable-512.png']) {
    const buf = readFileSync(join(ROOT, f));
    assert.ok(buf.subarray(0, 8).equals(PNG_SIG), `${f}: no es un PNG válido (firma)`);
    assert.ok(buf.length > 200, `${f}: sospechosamente chico (${buf.length} bytes)`);
  }
});

// pwa:dist-artifacts — V2-PWA (gate: dist/sw.js → PENDING hasta el primer build PWA del plan 01-02 T2)
// + v6: el precache manifiesta public/img (jpg/webp) y la copia literal existe en dist/img/
// (la extensión viaja ATÓMICA con el build fresco + commit de dist de 05-02 Task 2)
await check('pwa:dist-artifacts', ['dist/sw.js'], () => {
  const sw = read('dist/sw.js');
  assert.ok(sw.includes('precacheAndRoute'), 'dist/sw.js: falta precacheAndRoute (no es el artefacto PWA esperado — prueba de que es SW real, no basura)');
  assert.ok(existsSync(join(ROOT, 'dist/manifest.webmanifest')), 'dist/: falta manifest.webmanifest');
  const html = read('dist/index.html');
  assert.ok(html.includes('rel="manifest"') && html.includes('./manifest.webmanifest'), 'dist/index.html: falta el link relativo al manifest (inyección del plugin con base ./)');
  assert.ok(walk('dist', ['.js']).filter((f) => f.rel.startsWith('dist/workbox-')).length >= 1, 'dist/: falta el runtime workbox-*.js');
  assert.ok(sw.includes('img/bg/dookie.jpg'), 'dist/sw.js: el precache NO manifiesta los fondos locales (build sin el globPatterns v6 o dist rancio)');
  assert.ok(existsSync(join(ROOT, 'dist/img/bg/dookie.jpg')) && existsSync(join(ROOT, 'dist/img/stickers/billie.png')), 'dist/: public/img NO viajó al build (Vite copia public/ as-is)');
  assert.ok(existsSync(join(ROOT, 'dist/img/stickers/gerard.png')), 'dist/: falta el sticker die-cut en el dist');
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
  // Allowlist PWA (Phase 1 v2): vite-plugin-pwa emite sw.js + workbox-<hash>.js como archivos sueltos
  // (estrategia generateSW — Pitfall 1 del research). Son los ÚNICOS .js/.css permitidos en dist/;
  // cualquier otro suelto sigue siendo build roto para file://.
  const sueltos = walk('dist', ['.js', '.css']);
  const ilegales = sueltos.filter((f) => f.rel !== 'dist/sw.js' && !/^dist\/workbox-[\w.-]+\.js$/.test(f.rel));
  assert.strictEqual(ilegales.length, 0, `dist/ tiene .js/.css sueltos fuera de la allowlist PWA (sw.js + workbox-*.js): ${ilegales.map((f) => f.rel).join(', ')}`);
});

// ── 14. Contrato Nyquist v3 (fase 02: P5 + ventanas XP + player flotante + banda sonora) ──
// Los 13 checks nacen PENDING needsFiles-gated sobre archivos que los planes 02-02..02-05 CREAN.
// Sus cuerpos son el CONTRATO verbatim que esos planes implementan (patrón v2, anti false-completion).

// sync:unit — V3-SYNC (helpers del sync prebuild, unit en Node)
await check('sync:unit', ['scripts/sync-tracks.mjs'], async () => {
  const { extraerTrackIds } = await import('../scripts/sync-tracks.mjs');
  const html = '<a href="spotify:track:3n3Ppam7vgaVa1iaRUc9Lp">x</a><b>spotify:track:3n3Ppam7vgaVa1iaRUc9Lp</b><i>spotify:track:00puTyrdNUrp5qf56syGqh</i>';
  assert.deepStrictEqual(extraerTrackIds(html), ['3n3Ppam7vgaVa1iaRUc9Lp', '00puTyrdNUrp5qf56syGqh'], 'extraerTrackIds debe deduplicar conservando el orden de aparición');
  assert.deepStrictEqual(extraerTrackIds('<p>sin tracks acá</p>'), [], 'HTML sin tracks → []');
  assert.deepStrictEqual(extraerTrackIds('spotify:track:CORTO'), [], 'ID de 21 chars NO matchea (regex exacta de 22)');
});

// sync:tracks — V3-SYNC (prebuild en package.json + JSON cache con cota anti sync-mudo)
await check('sync:tracks', ['package.json', 'src/data/playlist-tracks.json'], () => {
  const pkg = JSON.parse(read('package.json'));
  assert.ok(pkg.scripts && pkg.scripts.prebuild === 'node scripts/sync-tracks.mjs', 'package.json: falta "prebuild": "node scripts/sync-tracks.mjs" (el sync corre ANTES de vite build)');
  const script = read('scripts/sync-tracks.mjs');
  assert.ok(script.includes('length === 0') || script.includes('!ids.length'), 'sync-tracks.mjs: falta el fallback de cache (0 IDs → NO escribir, conservar el JSON previo, Pitfall 9)');
  const arr = JSON.parse(read('src/data/playlist-tracks.json'));
  assert.ok(Array.isArray(arr), 'src/data/playlist-tracks.json debe ser un array de IDs');
  assert.ok(arr.length >= 20, `src/data/playlist-tracks.json con ${arr.length} IDs < cota 20 (sync mudo — Pitfall 9)`);
  for (const id of arr) assert.ok(/^[A-Za-z0-9]{22}$/.test(id), `ID inválido en el JSON: "${id}" (deben ser 22 chars alfanuméricos)`);
  assert.strictEqual(new Set(arr).size, arr.length, 'IDs duplicados en src/data/playlist-tracks.json');
  const joint = srcJs().map((f) => f.text).join('\n') + '\n' + read('src/data/playlist-tracks.json');
  for (const prohibido of ['innerHTML', 'appendChild(', 'removeChild(', '.destroy(', 'import(']) {
    assert.strictEqual(count(joint, prohibido), 0, `PROHIBIDO en src/ (mus05): "${prohibido}" — el JSON es solo un array de IDs`);
  }
});

// xp:windows — V3-XP (chrome XP vendorizado y scoped, cero fuentes externas)
await check('xp:windows', ['src/styles/xp.css'], () => {
  const css = read('src/styles/xp.css');
  for (const cls of ['.punk-window', '.punk-title-bar', '.punk-title-bar-text', '.punk-title-bar-controls', '.punk-window-body']) {
    assert.ok(css.includes(cls), `xp.css: falta la clase "${cls}"`);
  }
  assert.ok(css.includes('inset -1px -1px #0a0a0a, inset 1px 1px #dfdfdf, inset -2px -2px grey, inset 2px 2px #fff'), 'xp.css: falta el bevel verbatim de 98.css en .punk-window');
  assert.ok(/\.punk-title-bar[^}]*linear-gradient\(90deg/.test(css), 'xp.css: .punk-title-bar debe tener linear-gradient(90deg, …)');
  assert.ok(/\.punk-title-bar[^}]*display:\s*flex/.test(css), 'xp.css: .punk-title-bar debe ser flex');
  assert.ok(/\.punk-title-bar[^}]*justify-content:\s*space-between/.test(css), 'xp.css: .punk-title-bar debe repartir texto/controles (space-between)');
  assert.ok(count(css, 'url(') >= 1, 'xp.css: faltan los glifos data-URI de los controles del title bar');
  assert.strictEqual(count(css, '.woff'), 0, 'PROHIBIDO .woff en xp.css (Pitfall 1: fuentes externas rompen singlefile/file://)');
  assert.strictEqual(count(css, '.ttf'), 0, 'PROHIBIDO .ttf en xp.css (Pitfall 1)');
  assert.strictEqual(count(css, '@import'), 0, 'PROHIBIDO @import en xp.css (scoped: sin colisión de cascada)');
});

// p5:style — V3-P5 (lenguaje P5: diagonales/cortes/estrellas/jagged estático/cursors/reduced-motion)
await check('p5:style', ['src/styles/p5.css', 'index.html'], () => {
  const css = read('src/styles/p5.css');
  assert.ok(css.includes('repeating-linear-gradient'), 'p5.css: faltan las diagonales (repeating-linear-gradient 115deg)');
  assert.ok(css.includes('clip-path'), 'p5.css: faltan los cortes agresivos (clip-path)');
  assert.ok(css.includes('radial-gradient'), 'p5.css: faltan las estrellas/halftone (radial-gradient)');
  assert.ok(css.includes('cursor: url('), 'p5.css: falta el cursor custom (cursor: url(data:…))');
  assert.ok(css.includes('transform'), 'p5.css: el jagged/wipe es transform-only');
  assert.ok(css.includes('@media (prefers-reduced-motion: reduce)'), 'p5.css: falta el opt-out prefers-reduced-motion (obligatorio en la capa decorativa)');
  const html = read('index.html');
  assert.ok(count(html, 'class="ch') >= 10, 'index.html: faltan los spans .ch PRE-ESCRITOS (texto jagged/ransom estático — mus05: el JS jamás los genera)');
  assert.ok(html.includes('id="punk-wipe"'), 'index.html: falta el overlay #punk-wipe');
});

// p5:wipe — V3-P5 (wipe transform-only + trigger con reflow anti clase-zombi)
await check('p5:wipe', ['src/styles/p5.css', 'src/views/slider.js'], () => {
  const css = read('src/styles/p5.css');
  assert.ok(css.includes('#punk-wipe'), 'p5.css: falta #punk-wipe');
  assert.ok(css.includes('translateX(-130%)'), 'p5.css: los panes salen desde -130% (fuera de pantalla)');
  assert.ok(css.includes('skewX('), 'p5.css: los panes van sesgados (skewX — gramática P5)');
  assert.ok(css.includes('@keyframes'), 'p5.css: falta el @keyframes del wipe');
  const html = read('index.html');
  assert.ok(count(html, 'punk-wipe-pane') >= 2, 'index.html: #punk-wipe necesita ≥2 .punk-wipe-pane (rojo/negro/blanco)');
  const js = read('src/views/slider.js');
  assert.ok(js.includes('punk-wipe'), 'slider.js: falta el trigger del wipe (getElementById punk-wipe)');
  assert.ok(js.includes('void'), 'slider.js: falta el reflow void offsetWidth (patrón anti clase-zombi del proyecto)');
  assert.ok(js.includes("classList.add('go')"), "slider.js: falta classList.add('go') en el trigger");
});

// drag:unit — V3-DRAG (coerce + clamp testeables, módulo puro importable desde Node)
await check('drag:unit', ['src/player/drag.js'], async () => {
  const { coercePos, clampPos } = await import('../src/player/drag.js');
  assert.deepStrictEqual(coercePos({ x: '120', y: 40 }, { x: 800, y: 600 }), { x: 120, y: 40 }, 'coercePos: strings numéricos se coercean');
  assert.deepStrictEqual(coercePos({ x: null, y: 'basura' }, { x: 800, y: 600 }), { x: 0, y: 0 }, 'coercePos: no-numérico → 0 (Pitfall 16)');
  assert.deepStrictEqual(coercePos({ x: 9999, y: -50 }, { x: 800, y: 600 }), { x: 800, y: 0 }, 'coercePos: clamp al viewport máximo');
  assert.deepStrictEqual(clampPos({ x: 500, y: 500 }, { w: 900, h: 700 }, { w: 1000, h: 800 }), { x: 100, y: 100 }, 'clampPos: player de 900×700 dentro de 1000×800');
  assert.deepStrictEqual(clampPos({ x: 50, y: 50 }, { w: 1200, h: 900 }, { w: 1000, h: 800 }), { x: 0, y: 0 }, 'clampPos: rect más grande que el viewport → 0 seguro (móvil)');
});

// player:drag — V3-DRAG (HOST con transform, sin reparenting, persistencia + clamp + resize)
await check('player:drag', ['src/player/drag.js', 'src/main.js', 'src/styles/player.css'], () => {
  const js = read('src/player/drag.js');
  for (const needle of ['setPointerCapture', 'releasePointerCapture', 'pointercancel']) {
    assert.ok(js.includes(needle), `drag.js: falta "${needle}" (drag pointer-events confiable — Pitfall 3)`);
  }
  const joint = srcJs().map((f) => f.text).join('\n');
  for (const prohibido of ['appendChild(', 'removeChild(', 'innerHTML', '.destroy(']) {
    assert.strictEqual(count(joint, prohibido), 0, `PROHIBIDO en src/ (mus05/R2): "${prohibido}"`);
  }
  const main = read('src/main.js');
  assert.ok(main.includes('initPlayerDrag('), 'main.js: falta el wire initPlayerDrag en el boot');
  assert.ok(js.includes("'playerPos'"), "drag.js: debe persistir con la clave 'playerPos' (→ punk:v1:playerPos)");
  assert.ok(js.includes('save(KEY'), 'drag.js: falta save(KEY, …) tras el drag');
  assert.ok(js.includes("addEventListener('resize'"), 'drag.js: falta el re-clamp en resize (Pitfall 4)');
  const css = read('src/styles/player.css');
  assert.ok(css.includes('var(--punk-x') && css.includes('var(--punk-y'), 'player.css: el transform del HOST debe usar var(--punk-x)/var(--punk-y)');
  assert.strictEqual(count(css, 'touch-action'), 1, 'player.css: touch-action EXACTAMENTE 1 (solo el handle — el canvas queda intocable)');
});

// seek:unit — V3-PLAYER (math del seek clampada + pick random inyectable)
await check('seek:unit', ['src/player/seekCore.js'], async () => {
  const { seekSeconds, pickRandomTrack } = await import('../src/player/seekCore.js');
  assert.strictEqual(seekSeconds({ positionMs: 30000, durationMs: 200000, delta: 10 }), 40, 'seekSeconds: ms→s con delta');
  assert.strictEqual(seekSeconds({ positionMs: 195000, durationMs: 200000, delta: 10 }), 200, 'seekSeconds: no pasa la duración');
  assert.strictEqual(seekSeconds({ positionMs: 5000, durationMs: 200000, delta: -10 }), 0, 'seekSeconds: no baja de 0');
  assert.strictEqual(seekSeconds({ positionMs: undefined, durationMs: 200000, delta: 10 }), 10, 'seekSeconds: position faltante → 0 base');
  assert.strictEqual(pickRandomTrack(['AAAAAAAAAAAAAAAAAAAAAA', 'BBBBBBBBBBBBBBBBBBBBBB'], () => 0), 'AAAAAAAAAAAAAAAAAAAAAA', 'pickRandomTrack: rand inyectable testeable');
  assert.strictEqual(pickRandomTrack([], Math.random), null, 'pickRandomTrack: lista vacía → null (no-op honesto)');
});

// player:seek — V3-PLAYER (seek ± real con fallback honesto + superficie sin métodos fantasma)
await check('player:seek', ['src/player/seekCore.js'], () => {
  const js = read('src/player/playerCard.js');
  const html = read('index.html');
  for (const id of ['player-back', 'player-fwd', 'player-random']) {
    assert.ok(html.includes(`id="${id}"`), `index.html: falta el botón ${id}`);
  }
  assert.ok(html.includes('aria-label="Atrasar 10 segundos"') && html.includes('aria-label="Adelantar 10 segundos"'), 'index.html: los aria-labels del seek deben decir la verdad ("10 segundos")');
  assert.ok(js.includes('seekSeconds('), 'playerCard.js: falta el import/uso de seekSeconds (seekCore)');
  assert.ok(js.includes('controller.seek('), 'playerCard.js: falta controller.seek( — el seek REAL de la IFrame API (verificado en el bridge)');
  assert.ok(js.includes('positionMs') && js.includes('durationMs'), 'playerCard.js: falta el tracking de position/duration desde playback_update');
  const joint = srcJs().map((f) => f.text).join('\n');
  for (const fantasma of ['seekBackwards', 'seekForward', 'nextTrack', 'previousTrack']) {
    assert.strictEqual(count(joint, fantasma), 0, `PROHIBIDO en src/: "${fantasma}" NO existe en la IFrame API (0 en el bridge — superficie honesta)`);
  }
  assert.ok(js.includes('controller.restart()'), 'playerCard.js: falta el fallback restart() en el seek-atrás desde ~0');
});

// player:shuffle — V3-SYNC/V3-PLAYER (aleatorio = loadEntity de un track del JSON del sync)
await check('player:shuffle', ['src/player/seekCore.js'], () => {
  const js = read('src/player/playerCard.js');
  assert.ok(js.includes('from \'../data/playlist-tracks.json\''), 'playerCard.js: falta el import estático del JSON del sync');
  assert.ok(js.includes('loadEntity(\'spotify:track:\'') || js.includes('loadUri(\'spotify:track:\''), "playerCard.js: falta la carga del track aleatorio (loadEntity 'spotify:track:'+id)");
  assert.ok(js.includes('mezclarOrden(') && js.includes('proximoDeCola'), 'playerCard.js: modo aleatorio REAL = cola barajada (mezclarOrden + proximoDeCola — V7-SHUFFLE)');
    assert.ok(js.includes('aria-pressed'), 'playerCard.js: el aleatorio es toggle visible (aria-pressed — V7-SHUFFLE)');
    assert.ok(js.includes('finDeTema'), 'playerCard.js: auto-avance al terminar el tema (V7-AUTO)');
  assert.ok(js.includes('TRACKS_IDS.length'), 'playerCard.js: falta el no-op honesto con lista vacía (Pitfall: sin fingir)');
  assert.strictEqual(count(js, '.destroy('), 0, 'PROHIBIDO .destroy( en playerCard.js (el shuffle jamás recrea el embed — R3)');
  assert.strictEqual(count(js, 'createController'), 0, 'PROHIBIDO createController en playerCard.js (único call site: playerLayer.js — mus05)');
});

// player:progress — V3-PLAYER (barra de progreso real desde playback_update, transform-only)
await check('player:progress', ['src/player/seekCore.js'], () => {
  const html = read('index.html');
  assert.ok(html.includes('class="punk-progress"') && html.includes('punk-progress-fill'), 'index.html: falta el slot .punk-progress con su fill');
  assert.ok(html.includes('role="progressbar"'), 'index.html: .punk-progress debe ser role="progressbar"');
  const js = read('src/player/playerCard.js');
  assert.ok(js.includes('scaleX('), 'playerCard.js: el fill se mueve con scaleX (transform-only)');
  assert.ok(js.includes('aria-valuenow'), 'playerCard.js: falta aria-valuenow del progreso');
  const css = read('src/styles/player.css');
  assert.ok(css.includes('.punk-progress') && css.includes('transform-origin: 0 50%'), 'player.css: falta .punk-progress-fill con transform-origin: 0 50%');
  assert.strictEqual(count(css, 'transition: width'), 0, 'PROHIBIDO animar width en el progreso (solo transform)');
  assert.strictEqual(count(css, 'transition: left'), 0, 'PROHIBIDO animar left en el progreso (solo transform)');
});

// player:track — V3-PLAYER (foco en la canción actual: título + artista REAL + carátula)
await check('player:track', ['src/player/seekCore.js'], () => {
  const html = read('index.html');
  for (const id of ['player-track-title', 'player-track-artist', 'player-cover']) {
    assert.ok(html.includes(`id="${id}"`), `index.html: falta el slot ${id} (track actual prominente)`);
  }
  const js = read('src/player/playerCard.js');
  assert.ok(js.includes('player-track-title') && js.includes('player-track-artist'), 'playerCard.js: falta el wiring del track prominente');
  assert.ok(js.includes("' - '"), "playerCard.js: el artista SOLO se muestra si el título parsea 'Artista - Tema' (sin inventar datos)");
  assert.ok(js.includes('ultimaUri'), 'playerCard.js: el dedupe por URI debe conservarse (playback_update dispara ~1/seg)');
});

// banda:slots — V3-BANDA (playlist activa + guardadas como cards clickeables, slots estáticos)
await check('banda:slots', ['index.html', 'src/playlists/banda.js'], () => {
  const html = read('index.html');
  for (const id of ['banda-active', 'banda-active-cover', 'banda-active-name']) {
    assert.ok(html.includes(`id="${id}"`), `index.html: falta el slot ${id} (playlist activa bajo el embed)`);
  }
  assert.ok(count(html, 'banda-item') >= 8, 'index.html: faltan los ≥8 slots estáticos .banda-item (patrón note-card)');
  assert.ok(html.includes('banda-more'), 'index.html: falta el contador "+X más" del cap honesto');
  const js = read('src/playlists/banda.js');
  assert.ok(js.includes('setPlaylist('), 'banda.js: el click debe llamar setPlaylist(id) (cero recreación del embed)');
  assert.ok(js.includes('resolveMeta('), 'banda.js: falta resolveMeta para la carátula de la activa (oEmbed)');
  assert.ok(js.includes('recortarGuardadas'), 'banda.js: falta el recorte de guardadas (cap BANDA_MAX)');
  for (const prohibido of ['appendChild(', 'removeChild(', 'innerHTML']) {
    assert.strictEqual(count(js, prohibido), 0, `PROHIBIDO en banda.js (mus05): "${prohibido}" — solo setAttribute/textContent/classList/hidden`);
  }
});

// ── 15. Contrato Nyquist v4 (fase 03: full-screen + player chico con track real + flechas SFX + stickers sin overlap) ──
// Los 10 checks nacen aquí: v4sfx:unit queda GREEN en el plan 03-01 (sfxCore.js nace en esa misma
// tarea); los otros 9 nacen PENDING needsFiles-gated sobre archivos que los planes 03-02..03-04
// CREAN (src/player/playerV4.js, src/player/sfx.js, src/styles/v4.css). Sus cuerpos son el
// CONTRATO verbatim que esos planes implementan (patrón v2/v3, anti false-completion).

// v4sfx:unit — V4-NAV (núcleo puro del SFX: coerce del toggle + notas + envolvente, sin WebAudio)
await check('v4sfx:unit', ['src/player/sfxCore.js'], async () => {
  const { esSfxOn, notasSfx, DURACION_SFX, gananciaEn } = await import('../src/player/sfxCore.js');
  assert.strictEqual(esSfxOn(true), true, 'esSfxOn: true → true');
  assert.strictEqual(esSfxOn('true'), true, 'esSfxOn: "true" → true (coerce storage)');
  assert.strictEqual(esSfxOn(1), true, 'esSfxOn: 1 → true');
  assert.strictEqual(esSfxOn(false), false, 'esSfxOn: false → false');
  assert.strictEqual(esSfxOn('false'), false, 'esSfxOn: "false" → false');
  assert.strictEqual(esSfxOn(0), false, 'esSfxOn: 0 → false');
  assert.strictEqual(esSfxOn(undefined), false, 'esSfxOn: undefined → false');
  assert.strictEqual(esSfxOn(null), false, 'esSfxOn: null → false');
  assert.deepStrictEqual(notasSfx('next'), [147, 196], 'notasSfx: next asciende D3→G3');
  assert.deepStrictEqual(notasSfx('prev'), [196, 147], 'notasSfx: prev desciende G3→D3');
  assert.deepStrictEqual(notasSfx('otro'), [147, 196], 'notasSfx: cualquier no-prev → next');
  assert.strictEqual(gananciaEn(0), 0.12, 'gananciaEn: nivel inicial 0.12');
  assert.strictEqual(gananciaEn(-1), 0.12, 'gananciaEn: t negativo → nivel inicial');
  assert.strictEqual(gananciaEn(DURACION_SFX), 0.0001, 'gananciaEn: al final → piso 0.0001');
  assert.strictEqual(gananciaEn(999), 0.0001, 'gananciaEn: t enorme → clamp al piso (jamás 0 exacto)');
  assert.strictEqual(gananciaEn(Infinity), 0.12, 'gananciaEn: t NO-finito (NaN/Infinity) → nivel inicial (contrato no-finite → 0 base)');
  assert.strictEqual(gananciaEn(NaN), 0.12, 'gananciaEn: NaN → nivel inicial (sin lanzar)');
  for (const raro of [{}, [], () => {}, Symbol('x'), 1n, '0.5']) {
    assert.strictEqual(esSfxOn(raro), false, `esSfxOn: ${typeof raro} → false sin lanzar`);
  }
  assert.deepStrictEqual(notasSfx('PREV'), [147, 196], 'notasSfx: case-sensitive — solo "prev" desciende');
  const mitad = gananciaEn(DURACION_SFX / 2);
  const esperado = 0.12 * Math.pow(0.0001 / 0.12, 0.5);
  assert.ok(Math.abs(mitad - esperado) < 1e-6, `gananciaEn: decay exponencial en t=dur/2 (${mitad} ≈ ${esperado})`);
  assert.strictEqual(count(read('src/player/sfxCore.js'), 'AudioContext'), 0, 'PROHIBIDO AudioContext en sfxCore.js (módulo puro — el wiring vive en sfx.js)');
});

// v4player:unit — V4-TRACK/V4-DRAG (núcleo puro v4: rect ventana real + track inicial + uri de track)
await check('v4player:unit', ['src/player/playerV4.js'], async () => {
  const { rectVentana, trackInicialDe, uriDeTrack } = await import('../src/player/playerV4.js');
  assert.deepStrictEqual(rectVentana({ querySelector: () => ({ offsetWidth: 260, offsetHeight: 180 }) }), { w: 260, h: 180 }, 'rectVentana: mide la VENTANA (.player-panel) — no el host full-height (bug solo-horizontal v4)');
  assert.strictEqual(rectVentana({ querySelector: () => null }), null, 'rectVentana: sin .player-panel → null (el caller usa su fallback)');
  assert.strictEqual(rectVentana(null), null, 'rectVentana: layer ausente → null');
  assert.strictEqual(rectVentana({ querySelector: () => ({ offsetWidth: NaN, offsetHeight: 100 }) }), null, 'rectVentana: medidas no-numéricas → null (Pitfall 16)');
  assert.strictEqual(trackInicialDe(['AAAAAAAAAAAAAAAAAAAAAA', 'BBBBBBBBBBBBBBBBBBBBBB']), 'AAAAAAAAAAAAAAAAAAAAAA', 'trackInicialDe: boot = track[0] del sync (oEmbed verificado: "Brutal Love")');
  assert.strictEqual(trackInicialDe([]), null, 'trackInicialDe: lista vacía → null (no-op honesto)');
  assert.strictEqual(trackInicialDe('no-array'), null, 'trackInicialDe: no-array → null');
  assert.strictEqual(trackInicialDe([42, 'x']), null, 'trackInicialDe: primer elemento no-string → null');
  assert.strictEqual(uriDeTrack('7iXP6euYfDfeiD36vQlfnn'), 'spotify:track:7iXP6euYfDfeiD36vQlfnn', 'uriDeTrack: ID de 22 chars → URI completa (anti Pitfall 5 del oEmbed)');
  assert.strictEqual(uriDeTrack('corto'), null, 'uriDeTrack: ID inválido → null');
  assert.strictEqual(uriDeTrack(null), null, 'uriDeTrack: null → null');
  assert.strictEqual(uriDeTrack('A'.repeat(22)), 'spotify:track:' + 'A'.repeat(22), 'uriDeTrack: mayúsculas base62 válidas');
  for (const raro of [0, [], {}, Symbol('x'), 1n]) assert.strictEqual(uriDeTrack(raro), null, 'uriDeTrack: no-string → null sin lanzar');
  const sparse = new Array(3); sparse[1] = 'x';
  assert.strictEqual(trackInicialDe(sparse), null, 'trackInicialDe: sparse array (primer elemento undefined) → null');
  assert.strictEqual(trackInicialDe({ length: 1, 0: 'a'.repeat(22) }), null, 'trackInicialDe: array-like no-array → null');
});

// v4drag:rect — V4-DRAG (el clamp mide la ventana real .player-panel, NO el host full-height — root cause del bug "solo horizontal")
await check('v4drag:rect', ['src/player/playerV4.js'], () => {
  const js = read('src/player/drag.js');
  assert.ok(js.includes('rectVentana'), 'drag.js: falta rectVentana (el rect del clamp es la ventana real)');
  assert.ok(js.includes("'player-panel'") || js.includes('.player-panel'), 'drag.js: el rect debe apuntar a .player-panel');
  assert.strictEqual(count(js, 'medidas = () => ({ w: layer.offsetWidth, h: layer.offsetHeight })'), 0, 'drag.js: la línea vieja media el HOST full-height (offsetHeight=viewport → maxY=0 → Y siempre 0) — debe estar reemplazada por rectVentana');
  for (const conservado of ['coercePos', 'clampPos', 'UMBRAL_DRAG', "'playerPos'", "addEventListener('resize'", 'setPointerCapture', 'pointercancel']) {
    assert.ok(js.includes(conservado), `drag.js: contrato v3 perdido — falta "${conservado}" (clampPos/coercePos/persist/resize intocables)`);
  }
});

// v4track:always — V4-TRACK (SIEMPRE track actual: boot=track[0] del sync + shuffle=id conocido; el bridge NO trae metadata — verificado HOY)
await check('v4track:always', ['src/player/playerV4.js'], () => {
  const js = read('src/player/playerCard.js');
  assert.ok(js.includes('from \'./playerV4.js\''), 'playerCard.js: falta el import del núcleo puro v4');
  assert.ok(js.includes('trackInicialDe('), 'playerCard.js: falta el boot-track (track[0] del JSON del sync → oEmbed al boot)');
  assert.ok(js.includes('uriDeTrack('), 'playerCard.js: falta uriDeTrack (track → spotify:track:ID para el oEmbed)');
  assert.ok(count(js, 'uriDeTrack(') >= 2, 'playerCard.js: uriDeTrack debe usarse en boot Y en el shuffle (el shuffle CONOCE su id — pickRandomTrack)');
  for (const conservado of ['playback_started', 'playback_update', 'togglePlay', 'restart', 'resolveMeta', 'goToSpotify', 'ultimaUri']) {
    assert.ok(js.includes(conservado), `playerCard.js: superficie real v3 perdida — falta "${conservado}"`);
  }
  assert.strictEqual(count(js, 'track_changed'), 0, 'PROHIBIDO track_changed (NO existe en el bridge — 0 ocurrencias, verificado hoy)');
});

// v4track:bootmeta — FIX BUG-2 (debug 2026-12-23, experimento F): la meta predictiva de track[0] NO la
// pisa la meta de la playlist cuando el bridge reporta la ENTIDAD del boot como playingURI (variante
// real del bridge: reproduce el síntoma "carátula y nombre de la PLAYLIST al boot"). La carrera del
// oEmbed del boot también queda cerrada (ultimaUri = uriInicial ANTES de la promesa).
await check('v4track:bootmeta', ['src/player/playerV4.js'], () => {
  const js = read('src/player/playerCard.js');
  const layer = read('src/player/playerLayer.js');
  assert.ok(/initPlayerCard\(controller, uriPlaylistBoot/.test(js), 'playerCard.js: initPlayerCard debe recibir la entidad de boot (uriPlaylistBoot) — sin ella la card no distingue playlist vs track');
  assert.ok(js.includes('if (uri === uriPlaylistBoot && metaBootReal) return;'), 'playerCard.js: falta el guard de entidad — la meta de la playlist pisa la de track[0] (BUG-2: carátula y nombre de la PLAYLIST al boot)');
  assert.ok(js.includes('ultimaUri = uriInicial;'), 'playerCard.js: el boot debe setear ultimaUri = uriInicial (la meta de boot es la vigente desde ya — cierra la carrera del oEmbed)');
  assert.ok(js.includes('ultimaUri !== uriInicial'), 'playerCard.js: la promesa del boot debe seguir descartando su fetch stale (comparación contra uriInicial)');
  assert.ok(js.includes('metaBootReal = true;'), 'playerCard.js: metaBootReal solo se prende con oEmbed REAL (si la red falla, la playlist es el fallback honesto)');
  assert.ok(layer.includes('initPlayerCard(EmbedController, playlistUriActual)'), 'playerLayer.js: la entidad de boot (playlistUriActual) debe viajar a initPlayerCard');
  // el resto de la superficie v3 queda intacta (el shuffle y el auto-advance SÍ actualizan con tracks reales)
  for (const conservado of ['playback_started', 'playback_update', 'resolveMeta', 'ultimaUri', 'uriDeTrack(']) {
    assert.ok(js.includes(conservado), `playerCard.js: superficie perdida por el fix — falta "${conservado}"`);
  }
});

// v4size:compacto — V4-SIZE (player chico en estado card: scale transform-only + carátula 64px; embed 352 INTACTO)
await check('v4size:compacto', ['src/player/playerV4.js'], () => {
  const css = read('src/styles/player.css').replace(/\/\*[\s\S]*?\*\//g, ''); // sin comentarios: la prohibición es de DECLARACIONES (el archivo v3 ya menciona "JAMÁS display:none" en comentarios)
  assert.ok(/\.player-layer\.embed-hidden \.player-panel \{[^}]*transform:\s*scale\(/.test(css), 'player.css: falta la escala compacta del panel en estado card (.embed-hidden → scale — transform-only)');
  assert.ok(/\.player-cover \{[^}]*width: 64px/.test(css), 'player.css: la carátula de la card debe quedar a 64px (chico)');
  assert.strictEqual(count(css, 'display: none') + count(css, 'display:none'), 0, 'PROHIBIDO display:none en player.css (contrato de colapso R2: el iframe vive — solo opacity/visibility/transform)');
  assert.ok(/\.player-btn \{[^}]*width: 44px/.test(css), 'player.css: los .player-btn conservan 44px (WCAG 2.5.5 — el chico es el chrome, no los targets)');
  const layer = read('src/player/playerLayer.js');
  assert.ok(layer.includes("width: '352'") && layer.includes("height: '352'"), 'playerLayer.js: options 352×352 INTACTO (MUS-01: el embed grande sigue en banda sonora)');
});

// v4hide:reveal-banda — V4-HIDE (decisión 2026-12-23): el player oculto al boot aparece con la
// PRIMERA llegada a la vista banda sonora (NO con el click del gate) — flag persistido
// punk:v1:playerRevealed, clase-only (jamás display:none). El gate SOLO pide la música.
await check('v4hide:reveal-banda', ['src/player/playerV4.js', 'src/styles/v5.css'], () => {
  const collapse = read('src/player/collapse.js');
  const gate = read('src/player/gate.js');
  const slider = read('src/views/slider.js');
  assert.ok(collapse.includes("classList.add('is-boot-hidden')"), 'collapse.js: initCollapse debe OCULTAR el player al boot (is-boot-hidden)');
  assert.strictEqual(count(gate, 'is-boot-hidden'), 0, 'gate.js: el gate YA NO revela el player — el reveal es la PRIMERA llegada a banda sonora (decisión 2026-12-23)');
  assert.ok(!gate.includes('requestPlay'), 'gate.js: NO debe pedir música (V7-GATE: el gate es entrada UI pura)');
  assert.ok(slider.includes('requestPlay'), 'slider.js: la llegada a banda sonora pide la música (V7-GATE: revela Y arranca juntos)');
  assert.ok(!collapse.includes('KEY_REVEAL'), 'collapse.js: sin bypass persistido (V7-GATE: is-boot-hidden en CADA sesión — el player se oculta siempre al boot)');
  assert.ok(/export function revelarBanda\(\)/.test(collapse), 'collapse.js: falta revelarBanda (el reveal de la primera llegada a banda sonora)');
  assert.ok(/revelarBanda\(\) \{[\s\S]*?classList\.remove\('is-boot-hidden'\)/.test(collapse), 'collapse.js: revelarBanda debe quitar is-boot-hidden (clase-only, jamás display:none)');
  assert.ok(slider.includes('revelarBanda();') && slider.indexOf('prev !== spotifyPos') < slider.indexOf('revelarBanda();'), 'slider.js: el disparo es ENTRAR a la vista banda sonora (current === spotifyPos && prev !== spotifyPos) — trigger DOM-derived, jamás posición congelada');
  const css = read('src/styles/player.css').replace(/\/\*[\s\S]*?\*\//g, ''); // sin comentarios: la prohibición es de DECLARACIONES
  assert.ok(/\.player-layer\.is-boot-hidden \.player-panel \{[^}]*opacity:\s*0/.test(css), 'player.css: falta la regla is-boot-hidden (opacity 0)');
  assert.ok(/\.player-layer\.is-boot-hidden \.player-panel \{[^}]*visibility:\s*hidden/.test(css), 'player.css: is-boot-hidden debe usar visibility:hidden (no display:none)');
  // v4hide evolucionado V5-NOTE: la ♪ es HERMANA del aside (position:fixed dentro del HOST transformado
  // se ancla al host — 04-RESEARCH Pitfall 1); el V4-HIDE de la ♪ vive en v5.css con selector hermano.
  const v5 = read('src/styles/v5.css');
  assert.ok(/\.player-layer\.is-boot-hidden \.player-card \{[^}]*pointer-events:\s*none/.test(css), 'player.css: la card también oculta/no-clickeable hasta la primera llegada (la card es visibility:visible en embed-hidden — esta regla gana por cascada)');
  assert.ok(/\.player-layer\.is-boot-hidden \+ \.player-toggle \{[^}]*pointer-events:\s*none/.test(v5), 'v5.css: la ♪ pineada también oculta bajo is-boot-hidden (selector hermano adyacente — el botón SALIÓ del HOST transformado, V5-NOTE)');
  assert.strictEqual(count(css, 'display: none') + count(css, 'display:none'), 0, 'PROHIBIDO display:none en player.css (R2: el iframe vive)');
});

// v4boot:offline-honesto — FIX BUG-1-adyacente (debug 2026-12-23, evidencia file://): el fallback de
// 8s puede MENTIR (boot lento bajo file:// — capturado en vivo: banner "sin conexión" CON música
// sonando y card oculta). 'ready' es la verdad → debe limpiar player-offline.
await check('v4boot:offline-honesto', ['src/player/playerLayer.js'], () => {
  const js = read('src/player/playerLayer.js');
  assert.ok(js.includes("classList.add('player-offline')"), 'playerLayer.js: el fallback offline de 8s sigue existiendo (degrada sin romper el boot)');
  assert.ok(js.includes("classList.remove('player-offline')"), 'playerLayer.js: ready debe LIMPIAR player-offline (el fallback de 8s puede dispararse antes de un ready lento — banner falso + card oculta)');
  const iFallback = js.indexOf("classList.add('player-offline')");
  const iReady = js.indexOf("classList.add('player-ready')");
  const iLimpia = js.indexOf("classList.remove('player-offline')");
  assert.ok(iFallback !== -1 && iReady !== -1 && iLimpia !== -1 && iFallback < iReady && iReady < iLimpia, 'playerLayer.js: orden — fallback 8s declarado antes de ready; ready agrega player-ready y LUEGO limpia player-offline');
});

// v4z:player-arrows — FIX overlap (debug 2026-12-23, captura esc-A.png): #nav-arrows (z-60) se
// superponía a la ventana del player (z-50). Decisión: la ventana flotante queda ARRIBA de la nav
// (z-65) y el HOST (franja fija full-height) NO captura clicks — solo la ventana y la ♪ (jamás
// bloquear la navegación: en móvil el strip cubriría #view-nav).
await check('v4z:player-arrows', ['src/styles/player.css', 'src/styles/shell.css', 'index.html'], () => {
  const css = read('src/styles/player.css').replace(/\/\*[\s\S]*?\*\//g, ''); // sin comentarios
  const shell = read('src/styles/shell.css').replace(/\/\*[\s\S]*?\*\//g, '');
  const html = read('index.html');
  const zPlayer = Number(/z-index:\s*(\d+)/.exec(/\.player-layer \{[^}]*\}/.exec(css)[0])[1]);
  const zArrows = Number(/z-index:\s*(\d+)/.exec(/#nav-arrows \{[^}]*\}/.exec(shell)[0])[1]);
  assert.ok(zPlayer > zArrows, `player.css: la ventana del player (z-${zPlayer}) debe quedar POR ENCIMA de #nav-arrows (z-${zArrows}) — overlap capturado en el debug`);
  assert.ok(zPlayer < 90, `player.css: la ventana (z-${zPlayer}) queda DEBAJO del wipe/overlay (z-90) — el wipe cubre la transición y el overlay es modal`);
  assert.ok(/\.player-layer \{[^}]*pointer-events:\s*none/.test(css), 'player.css: el HOST (franja full-height) NO captura clicks — con z alto taparía la navegación (móvil: #view-nav)');
  assert.ok(/\.player-panel \{[^}]*pointer-events:\s*auto/.test(css) && /\.player-toggle \{[^}]*pointer-events:\s*auto/.test(css), 'player.css: la ventana y la ♪ re-habilitan pointer-events (el none es SOLO del host vacío)');
  assert.ok(/\.player-layer \{ position: fixed; left: 0; top: 0; z-index: 65; \}/.test(html), 'index.html: el CSS crítico inline conserva el z del player (primer paint coherente con la cascada)');
  assert.strictEqual(count(css, 'display: none') + count(css, 'display:none'), 0, 'PROHIBIDO display:none en player.css (R2)');
});

// v4nav:arrows — V4-NAV (flechas punk FIJAS a los lados + continuar → ×5; prev/next QUITADOS — requisito literal)
await check('v4nav:arrows', ['src/player/sfx.js'], () => {
  const html = read('index.html');
  assert.strictEqual(count(html, 'nav-prev'), 0, 'index.html: QUEDAN botones nav-prev — el requisito v4 dice QUITAR prev/next');
  assert.strictEqual(count(html, 'nav-next'), 0, 'index.html: QUEDAN botones nav-next — el requisito v4 dice QUITAR prev/next');
  assert.ok(html.includes('id="nav-arrows"'), 'index.html: falta el contenedor de flechas punk laterales (#nav-arrows)');
  assert.ok(html.includes('nav-arrow-left') && html.includes('nav-arrow-right'), 'index.html: faltan las flechas left/right fijas');
  assert.strictEqual(count(html, 'class="view-continue"'), 5, 'index.html: continuar → debe estar en EXACTAMENTE las vistas 1..5 (la 6 es el final — sin botón fake)');
  assert.ok(html.includes('id="nav-sfx"'), 'index.html: falta el toggle de sonido de navegación (#nav-sfx)');
  const js = read('src/views/slider.js');
  assert.strictEqual(count(js, 'nav-prev') + count(js, 'nav-next'), 0, 'slider.js: quedan referencias a prev/next (el guard con nodos viejos mata el initSlider — Pitfall 4)');
  assert.ok(js.includes("getElementById('nav-arrow-left')") && js.includes("getElementById('nav-arrow-right')"), 'slider.js: falta el wiring de las flechas laterales');
  assert.ok(js.includes(".view-continue"), 'slider.js: falta el wiring de los botones continuar →');
  assert.ok(js.includes('dispararSfx'), 'slider.js: falta el disparo del SFX al cambiar de slider');
  const shell = read('src/styles/shell.css');
  assert.ok(shell.includes('#nav-dots'), 'shell.css: los dots APG se conservan (solo prev/next se quitan)');
  const core = read('src/views/sliderCore.js');
  for (const conservado of ['nextIndex', 'classifySwipe', 'isTypingTarget']) {
    assert.ok(core.includes(conservado), `sliderCore.js INTACTO — falta "${conservado}" (math vigente, testeada)`);
  }
});

// v4sfx:wire — V4-NAV (wiring WebAudio: contexto LAZY post-gate + toggle persistido punk:v1:sfx + jamás lanza)
await check('v4sfx:wire', ['src/player/sfx.js', 'src/player/sfxFiles.js', 'src/player/sfxCore.js'], () => {
  const js = read('src/player/sfx.js');
  const files = read('src/player/sfxFiles.js');
  assert.ok(js.includes("from './sfxFiles.js'"), 'sfx.js: delega en sfxFiles (V7-SFX: sonidos = mp3 del repo)');
  assert.ok(!js.includes('AudioContext') && !files.includes('AudioContext'), 'PROHIBIDO AudioContext (V7-SFX: archivos, no sintetizador)');
  assert.ok(js.includes("closest('button')") || js.includes('closest("button")'), 'sfx.js: delegación global — TODO botón suena persona-select');
  assert.ok(js.includes("'sfx'") && js.includes('load(') && js.includes('save(') && js.includes('esSfxOn'), 'toggle persistido punk:v1:sfx (load/save con coerce esSfxOn)');
  assert.ok(files.includes('new Audio('), 'sfxFiles.js: new Audio dentro del disparo (LAZY post-gesto)');
  assert.ok(files.includes('esSfxOn'), 'sfxFiles.js: respeta el toggle punk:v1:sfx');
  assert.ok(files.includes('catch'), 'sfxFiles.js: jamás lanza (catch)');
  const main = read('src/main.js');
  assert.ok(main.includes("from './player/sfx.js'"), 'main.js: falta el import del wiring del SFX');
});

// v4full:viewport — V4-FULL/V4-UIUX (full viewport: margen 440 destrabado salvo banda sonora + jerarquía clamp)
await check('v4full:viewport', ['src/styles/v4.css'], () => {
  const css = read('src/styles/v4.css');
  assert.ok(css.includes('#view-container') && css.includes('margin-left: 0'), 'v4.css: falta destrabar el margen 440px del contenedor (default full-width)');
  assert.ok(css.includes('.view') && css.includes('max-width: min(1100px, 100%)'), 'v4.css: falta destrabar el max-width 720px de las vistas (full viewport)');
  assert.ok(css.includes('#view-container.view-embedded'), 'v4.css: falta la reserva de margen SOLO para banda sonora (view-embedded — el embed grande lo necesita)');
  assert.ok(css.includes('clamp('), 'v4.css: falta la jerarquía clamp() (tipografía que escala con la pantalla — V4-UIUX)');
  const main = read('src/main.js');
  const idxV4 = main.indexOf("styles/v4.css");
  const idxUiux = main.indexOf("styles/uiux.css");
  assert.ok(idxV4 > idxUiux && idxV4 !== -1, 'main.js: v4.css debe importarse DESPUÉS de uiux.css (última capa de la cascada)');
});

// v4stick:margins — V4-STICK (stickers JAMÁS sobre texto: borde inferior + reducidos; canvas del tablero INTOCABLE)
await check('v4stick:margins', ['src/styles/v4.css'], () => {
  const css = read('src/styles/v4.css');
  const reglas = css.replace(/\/\*[\s\S]*?\*\//g, ''); // sin comentarios: las prohibiciones son de REGLAS (el sweep es sobre declaraciones, no palabras — lección de v4size/v4hide)
  assert.ok(css.includes('.st-pos-bl') && css.includes('.st-pos-br'), 'v4.css: faltan los overrides de posición de los stickers bottom');
  assert.ok(css.includes('bottom: 8px'), 'v4.css: los stickers bottom deben ir al BORDE INFERIOR (8px — fuera del área del texto y de #view-nav centrado)');
  assert.strictEqual(count(reglas, '#board-canvas'), 0, 'PROHIBIDO tocar #board-canvas en v4.css (guard del tablero: touch-action none es de boards.css)');
  assert.strictEqual(count(reglas, 'z-index'), 0, 'PROHIBIDO z-index en v4.css (disciplina stickers: orden de DOM, jamás pisar player/nav/overlay/gate)');
  assert.strictEqual(count(reglas, 'touch-action'), 0, 'PROHIBIDO touch-action en v4.css (el swipe del carrusel y el canvas quedan como están)');
  const imgs = walk('src', ['.png', '.jpg', '.jpeg', '.gif', '.svg', '.webp', '.mp3', '.wav', '.ogg', '.m4a']);
  assert.strictEqual(imgs.length, 0, `est02:textures: archivos de imagen/audio en src/ (${imgs.map((f) => f.rel).join(', ')}) — SFX WebAudio, texturas data-URI`);
});

// ══════════════════════════════════════════════════════════════════════════════════
// ── V5: Player proporcionado + nota fija + backgrounds de banda por slider (idea v5) ──
// Wave 0 (5ta vez del proyecto): el contrato de la fase se declara ANTES de que exista
// cualquier artefacto — los checks nacen PENDING needsFiles-gated sobre archivos que los
// planes 04-02 (player.css), 04-03 (v5.css) y 04-04 (bg.js) crean. Anti false-completion.
// ══════════════════════════════════════════════════════════════════════════════════

// v5bg:unit — V5-BG: el mapeo puro vista→cover es CONTRATO testeado (GREEN en Wave 0)
await check('v5bg:unit', ['src/views/bgCore.js'], async () => {
  const bg = await import('../src/views/bgCore.js');
  // claseBgDeVista: 1..6 → clase del panel; vista5 → null (canvas del tablero neutro)
  assert.strictEqual(bg.claseBgDeVista(1), 'bg-v1', 'vista1 → bg-v1 (Dookie)');
  assert.strictEqual(bg.claseBgDeVista(2), 'bg-v2', 'vista2 → bg-v2 (PERSONA5)');
  assert.strictEqual(bg.claseBgDeVista(3), 'bg-v3', 'vista3 → bg-v3 (OK Computer)');
  assert.strictEqual(bg.claseBgDeVista(4), 'bg-v4', 'vista4 → bg-v4 (The Bends)');
  assert.strictEqual(bg.claseBgDeVista(5), 'bg-v5', 'vista5 → bg-v5 (American Idiot — banda sonora, V7: era el único slider sin bg)');
  assert.strictEqual(bg.claseBgDeVista(6), 'bg-v6', 'vista6 → bg-v6 (The Black Parade)');
  // todo lo demás → null (idempotente, jamás lanza)
  assert.strictEqual(bg.claseBgDeVista(0), null, '0 → null');
  assert.strictEqual(bg.claseBgDeVista(7), null, '7 → null');
  assert.strictEqual(bg.claseBgDeVista(-1), null, '-1 → null');
  assert.strictEqual(bg.claseBgDeVista(3.5), null, '3.5 → null');
  assert.strictEqual(bg.claseBgDeVista('3'), null, "'3' → null (Number.isInteger de string es false)");
  assert.strictEqual(bg.claseBgDeVista(null), null, 'null → null');
  assert.strictEqual(bg.claseBgDeVista(undefined), null, 'undefined → null');
  assert.strictEqual(bg.claseBgDeVista(NaN), null, 'NaN → null');
  assert.deepStrictEqual(bg.CLASES_BG, ['bg-v1', 'bg-v2', 'bg-v3', 'bg-v4', 'bg-v5', 'bg-v6'], 'CLASES_BG = mapeo congelado (V7: vista5 = American Idiot)');
  const modulo = read('src/views/bgCore.js').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, ''); // sin comentarios: la prohibición es de CÓDIGO (el encabezado documenta el patrón mencionando window/document)
  assert.strictEqual(count(modulo, 'window') + count(modulo, 'document'), 0, 'bgCore.js: módulo PURO — 0 window/document en código (importable desde Node)');
});

// v5note:pin — V5-NOTE: la ♪ pineada FIJA en esquina inferior izquierda, fuera del HOST transformado
await check('v5note:pin', ['src/styles/v5.css'], () => {
  const html = read('index.html');
  const v5 = read('src/styles/v5.css');
  const main = read('src/main.js');
  const css = read('src/styles/player.css').replace(/\/\*[\s\S]*?\*\//g, '');
  // Estructura: la ♪ es HERMANA POSTERIOR del aside (jamás descendiente del HOST con transform del drag)
  const iAside = html.indexOf('<aside class="player-layer');
  const iAsideEnd = html.indexOf('</aside>');
  const iToggle = html.indexOf('class="player-toggle"');
  assert.ok(iAside !== -1 && iAside < iAsideEnd && iAsideEnd < iToggle, `index.html: la ♪ debe ser HERMANA POSTERIOR del aside (aside=${iAside}, cierre=${iAsideEnd}, toggle=${iToggle}) — position:fixed dentro del HOST transformado se ancla AL HOST (04-RESEARCH Pitfall 1)`);
  assert.ok(html.includes('aria-label="Abrir/cerrar música"'), 'index.html: el toggle conserva su accesibilidad');
  // Pin REAL al viewport: esquina inferior izquierda (decisión del usuario)
  const reglaToggle = /\.player-toggle \{[^}]*\}/.exec(v5);
  assert.ok(reglaToggle && /position:\s*fixed/.test(reglaToggle[0]) && /left:\s*10px/.test(reglaToggle[0]) && /bottom:\s*10px/.test(reglaToggle[0]), 'v5.css: la ♪ pineada position:fixed left:10px bottom:10px (esquina inferior izquierda — siempre accesible, no flota con el drag)');
  assert.ok(reglaToggle && /z-index:\s*65/.test(reglaToggle[0]), 'v5.css: la ♪ en z-65 (misma capa que el player — sobre flechas z-60, bajo wipe z-90)');
  assert.ok(reglaToggle && /writing-mode:\s*horizontal-tb/.test(reglaToggle[0]), 'v5.css: override del vertical-rl viejo — botón horizontal');
  assert.ok(reglaToggle && /width:\s*44px/.test(reglaToggle[0]), 'v5.css: la ♪ a 44px (WCAG 2.5.5 touch target — antes 36px)');
  // V4-HIDE preservado por HERMANO adyacente (el descendente viejo quedó sin efecto)
  assert.ok(/\.player-layer\.is-boot-hidden \+ \.player-toggle \{[^}]*pointer-events:\s*none/.test(v5), 'v5.css: la ♪ pineada oculta bajo is-boot-hidden vía selector hermano adyacente');
  assert.strictEqual(count(v5, 'display: none') + count(v5, 'display:none'), 0, 'PROHIBIDO display:none en v5.css (R2: solo opacity/visibility/pointer-events/transform)');
  // Cascada: v5.css = ÚLTIMA capa (después de v4.css)
  const idxV5 = main.indexOf('styles/v5.css');
  const idxV4 = main.indexOf('styles/v4.css');
  assert.ok(idxV5 !== -1 && idxV4 !== -1 && idxV5 > idxV4, 'main.js: v5.css debe importarse DESPUÉS de v4.css (última capa de la cascada)');
  // Contrato v4z intacto: la regla vieja de player.css conserva pointer-events auto (la ♪ re-habilita clicks)
  assert.ok(/\.player-toggle \{[^}]*pointer-events:\s*auto/.test(css), 'player.css: .player-toggle conserva pointer-events auto (contrato v4z)');
});

// v5prop:geometry — V5-PROP: geometría del panel bien proporcionada (gate en bg.js: crea 04-04 —
// cuando exista, la geometría de 04-02 ya pasó su frontera)
await check('v5prop:geometry', ['src/views/bg.js', 'index.html'], () => {
  const css = read('src/styles/player.css').replace(/\/\*[\s\S]*?\*\//g, '');
  assert.ok(/\.player-panel \{[^}]*width:\s*min\(382px,\s*calc\(100vw - 60px\)\)/.test(css), 'player.css: panel fluido min(382px, calc(100vw - 60px)) (V7-FIT: fin del recuadro gigante/cortado)');
  assert.ok(/\.player-body \{[^}]*display:\s*grid/.test(css) && /\.player-body \{[^}]*grid-template-columns:\s*minmax\(0,\s*1fr\)/.test(css), 'player.css: .player-body grilla de swap minmax(0,1fr) (la card oculta se APILABA bajo el embed)');
  assert.ok(/\.player-embed-slot \{[^}]*aspect-ratio:\s*1\s*\/\s*1/.test(css) && /\.player-embed-slot \{[^}]*width:\s*min\(100%,\s*352px,\s*calc\(100vh - 160px\)\)/.test(css), 'player.css: embed cuadrado min(100%, 352px, calc(100vh - 160px)) (fin del desborde móvil)');
  assert.ok(/\.player-embed-slot iframe/.test(css), 'player.css: iframe real via .player-embed-slot iframe (el SDK mata el id #embed-iframe)');
  assert.ok(/\.player-cover \{[^}]*width:\s*64px/.test(css) && /\.player-cover \{[^}]*height:\s*64px/.test(css), 'player.css: carátula CUADRADA 64×64');
  assert.ok(css.includes('text-overflow: ellipsis') && css.includes('overflow: hidden'), 'player.css: texto sin overflow (ellipsis + hidden)');
  assert.ok(css.includes('.player-btn-row') && count(read('index.html'), 'player-btn-row') >= 2, 'player.css: transporte en 2 filas (.player-btn-row: ⏮ ▶ ⏭ + «10 10» ⚄ ⟲)');
  assert.ok(css.includes('.player-btn-step'), 'player.css: botones de salto de tema (.player-btn-step)');
  assert.strictEqual(count(css, 'display: none') + count(css, 'display:none'), 0, 'PROHIBIDO display:none en player.css (R2)');
});

// v5bg:layer — V5-BG: capa .banda-bg fija bajo el contenido con 5 paneles estáticos (sin vista5)
await check('v5bg:layer', ['src/views/bg.js', 'src/styles/v5.css'], () => {
  const html = read('index.html');
  const v5 = read('src/styles/v5.css');
  assert.ok(html.includes('class="banda-bg"'), 'index.html: falta la capa .banda-bg');
  assert.ok(/<div class="banda-bg" aria-hidden="true">/.test(html), 'index.html: la capa es decorativa (aria-hidden)');
  const paneles = (html.match(/class="banda-bg-pane bg-/g) || []).length;
  assert.strictEqual(paneles, 6, `index.html: EXACTO 6 paneles estáticos (hay ${paneles}) — V7: vista5 (banda sonora) ya tiene bg`);
  for (const clase of ['bg-v1', 'bg-v2', 'bg-v3', 'bg-v4', 'bg-v6']) {
    assert.ok(html.includes(`banda-bg-pane ${clase}`), `index.html: falta el panel ${clase}`);
  }
  const reglaCapa = /\.banda-bg \{[^}]*\}/.exec(v5);
  assert.ok(reglaCapa && /position:\s*fixed/.test(reglaCapa[0]) && /inset:\s*0/.test(reglaCapa[0]) && /z-index:\s*-1/.test(reglaCapa[0]) && /pointer-events:\s*none/.test(reglaCapa[0]), 'v5.css: .banda-bg position:fixed inset:0 z-index:-1 pointer-events:none (pinta sobre el fondo del body y BAJO todo el contenido, jamás roba clicks)');
});

// v5bg:crossfade — V5-BG: crossfade SOLO propiedades compositadas + overlay oscuro + grain + reduced-motion
await check('v5bg:crossfade', ['src/styles/v5.css', 'src/views/bg.js'], () => {
  const v5 = read('src/styles/v5.css');
  const reglaPane = /\.banda-bg-pane \{[^}]*\}/.exec(v5);
  assert.ok(reglaPane && /transition:[^}]*opacity/.test(reglaPane[0]) && /transition:[^}]*transform/.test(reglaPane[0]), 'v5.css: crossfade con transition de opacity + transform SOLO (propiedades compositadas — jamás width/height/left)');
  assert.ok(reglaPane && /opacity:\s*0/.test(reglaPane[0]) && /transform:\s*scale\(1\.05/.test(reglaPane[0]), 'v5.css: pane apagado opacity 0 + zoom sutil 1.05 (entrada con vida punk)');
  assert.ok(/\.banda-bg-pane\.is-on \{[^}]*opacity:\s*1/.test(v5) && /\.banda-bg-pane\.is-on \{[^}]*transform:\s*scale\(1\)/.test(v5), 'v5.css: .is-on enciende el panel (opacity 1 + scale 1)');
  assert.ok(/\.banda-bg-pane::after \{[^}]*rgba\(13,\s*13,\s*13,\s*\.72\)/.test(v5), 'v5.css: overlay oscuro rgba(13,13,13,.72) por panel (legibilidad del texto — estética decidida)');
  assert.ok(v5.includes('feTurbulence'), 'v5.css: grain sobre la capa (patrón textures.css)');
  assert.ok(/@media \(prefers-reduced-motion: reduce\)[\s\S]*\.banda-bg-pane \{[^}]*transition:\s*none/.test(v5), 'v5.css: reduced-motion respeta el patrón uiux.css (transition none)');
  assert.strictEqual(count(v5, 'display: none') + count(v5, 'display:none'), 0, 'PROHIBIDO display:none en v5.css (crossfade = opacity/transform)');
});

// v5bg:urls — evolucionado V6-BG-LOCAL: los 5 fondos son ARCHIVOS LOCALES de public/img/bg
// (offline bajo file://); cero CDN remoto; los assets se verifican EN DISCO por la propia suite.
// Gate en bg.js + v5.css (ambos existen — el swap y este cuerpo viajan en el MISMO commit atómico
// de 05-02 Task 1; lección v4/v5: jamás frontera roja por un cuerpo viejo).
await check('v5bg:urls', ['src/views/bg.js', 'src/styles/v5.css'], () => {
  const v5 = read('src/styles/v5.css');
  const rutas = [
    'img/bg/dookie.jpg',      // vista1 (local)
    'img/bg/persona5.jpg',    // vista2 (local)
    'img/bg/ok-computer.jpg', // vista3 (local)
    'img/bg/the-bends.jpg',   // vista4 fotos (local)
    'img/bg/in-rainbows.jpg', // vista6 banda (local — decisión v6)
  ];
  for (const ruta of rutas) {
    assert.ok(v5.includes(`url('${ruta}')`), `v5.css: falta el fondo local ${ruta} (curl-equivalente: 05-RESEARCH verificó la copia public→dist)`);
    assert.ok(existsSync(join(ROOT, 'public', ruta)), `fondo local NO existe en public/: ${ruta} (la suite verifica los assets EN DISCO)`);
  }
  assert.strictEqual(count(v5, 'image-cdn-'), 0, 'PROHIBIDO: quedan URLs remotas de Spotify CDN — V6-BG-LOCAL exige reemplazo REAL (no override)');
  assert.strictEqual(count(v5, 'ab67616d00008274'), 0, 'PROHIBIDA la variante hi-res ab67616d00008274 (404 verificado en ak Y fa — constraint CDN vigente)');
});

// v5bg:offline — V5-BG: wiring class-only (mus05) + disparo único en show() + vista5 neutra
await check('v5bg:offline', ['src/views/bg.js', 'src/views/bgCore.js', 'src/styles/v5.css'], () => {
  const bg = read('src/views/bg.js');
  const slider = read('src/views/slider.js');
  const html = read('index.html');
  const v5 = read('src/styles/v5.css');
  assert.ok(bg.includes("from './bgCore.js'") && bg.includes('claseBgDeVista'), 'bg.js: consume el mapeo puro (jamás duplica CLASES_BG)');
  assert.ok(bg.includes('querySelector') && bg.includes('classList.toggle'), 'bg.js: wiring CLASS-ONLY (toggle de .is-on sobre los paneles estáticos)');
  assert.strictEqual(count(bg, 'appendChild') + count(bg, 'innerHTML') + count(bg, 'removeChild') + count(bg, 'createElement'), 0, 'mus05: bg.js JAMÁS genera DOM (0 appendChild/innerHTML/removeChild/createElement)');
  assert.ok(bg.includes("if (!capa) return"), 'bg.js: guard de capa ausente (no-op honesto — jamás rompe el boot)');
  assert.ok(slider.includes("from './bg.js'") && slider.includes('aplicarVistaBg('), 'slider.js: importa bg.js y llama aplicarVistaBg (disparo ÚNICO en show() — patrón dispararSfx)');
  assert.ok(slider.indexOf('aplicarVistaBg(current)') > slider.indexOf('counter.textContent'), 'slider.js: la llamada vive dentro de show() (tras el contador, antes del reveal)');
});

// ══════════════════════════════════════════════════════════════════════════════════
// ── V6: Fondos locales propios + stickers interactivos de personajes (idea v6) ──
// Wave 0 (6ta vez del proyecto): el contrato de la fase se declara ANTES de que exista
// cualquier artefacto — v6stkv:unit nace GREEN (stickerCore.js nace en esta misma tarea);
// v6stkv:layer y v6stkv:wire nacen PENDING needsFiles-gated sobre archivos que los
// planes 05-03 (v6.css) y 05-04 (stickers.js) crean. Anti false-completion.
// Las actualizaciones de cuerpos EXISTENTES (v5bg:urls, pwa:manifest-config,
// pwa:dist-artifacts) NO van en Wave 0: viajan atómicas con cada artefacto en 05-02.
// ══════════════════════════════════════════════════════════════════════════════════

// v6stkv:unit — V6-STICK: el registro de los 5 stickers es CONTRATO testeado (GREEN en Wave 0)
await check('v6stkv:unit', ['src/views/stickerCore.js'], async () => {
  const stkv = await import('../src/views/stickerCore.js');
  // registro congelado: EXACTO 5 stickers, ids/srcs/posiciones en el orden LOCKED de idea v6
  assert.strictEqual(stkv.STICKERS_V6.length, 6, 'EXACTO 6 stickers (5 de la idea v6 + gerard V7-SFX)');
  assert.deepStrictEqual(stkv.STICKERS_V6.map((s) => s.id), ['billie', 'kira', 'chico-gafas', 'chica-bate', 'dallon', 'gerard'], 'orden congelado del registro');
  assert.deepStrictEqual(stkv.STICKERS_V6.map((s) => s.src), ['img/stickers/billie.png', 'img/stickers/kira.png', 'img/stickers/chico-gafas.png', 'img/stickers/chica-bate.png', 'img/stickers/dallon.webp', 'img/stickers/gerard.png'], 'srcs EXACTOS de los assets (commit 3858ab3)');
  for (const s of stkv.STICKERS_V6) {
    assert.ok(existsSync(join(ROOT, 'public', s.src)), `asset del registro NO existe en public/: ${s.src} (la suite verifica los assets EN DISCO)`);
  }
  assert.deepStrictEqual(stkv.STICKERS_V6.filter((s) => s.dieCut).map((s) => s.id), ['chico-gafas'], 'SOLO chico-gafas die-cut (FONDO BLANCO OPAQUE — LOCKED idea v6)');
  const poses = stkv.STICKERS_V6.map((s) => s.pos);
  assert.strictEqual(new Set(poses).size, 6, 'posiciones ÚNICAS (6 posiciones distintas en zonas libres)');
  assert.deepStrictEqual([...poses].sort(), ['stkv-pos-bl', 'stkv-pos-br', 'stkv-pos-ml', 'stkv-pos-mr', 'stkv-pos-tl', 'stkv-pos-tr'], 'las 6 posiciones (bl/br/ml/mr/tl/tr)');
  for (const p of stkv.OCULTOS_EN_MOBILE) {
    assert.ok(poses.includes(p), `posición oculta en móvil ${p} no existe en el registro`);
  }
  assert.ok(stkv.OCULTOS_EN_MOBILE.length >= 1 && stkv.OCULTOS_EN_MOBILE.length <= 2, 'idea v6: esconder 1-2 stickers en móvil');
  assert.strictEqual(stkv.Z_CAPA_STKV, 40, 'capa stkv en z-40 (debajo del player z-65 y flechas z-60 — LOCKED)');
  // helpers: contrato de clases para el HTML/wiring + jamás lanzan
  assert.strictEqual(stkv.esDieCut('chico-gafas'), true, "esDieCut('chico-gafas') → true");
  assert.strictEqual(stkv.esDieCut('billie'), false, "esDieCut('billie') → false (transp flota libre)");
  assert.strictEqual(stkv.esDieCut('kira'), false, "esDieCut('kira') → false");
  for (const raro of ['no-existe', null, 42, undefined, {}, []]) {
    assert.strictEqual(stkv.esDieCut(raro), false, `esDieCut: ${typeof raro} inválido → false sin lanzar`);
  }
  assert.strictEqual(stkv.srcDeSticker('billie'), 'img/stickers/billie.png', "srcDeSticker('billie') → src exacto");
  assert.strictEqual(stkv.srcDeSticker('no-existe'), null, 'srcDeSticker: id desconocido → null');
  assert.strictEqual(stkv.srcDeSticker(null), null, 'srcDeSticker: null → null');
  assert.deepStrictEqual(stkv.clasesDeSticker('chico-gafas'), ['stkv-chico-gafas', 'stkv-pos-bl', 'stkv-diecut'], 'clases del slot die-cut (base + pos + modificador)');
  assert.deepStrictEqual(stkv.clasesDeSticker('dallon'), ['stkv-dallon', 'stkv-pos-br'], 'clases del slot transparente (sin die-cut)');
  assert.deepStrictEqual(stkv.clasesDeSticker('basura'), [], 'clasesDeSticker: id desconocido → []');
  const modulo = read('src/views/stickerCore.js').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, ''); // sin comentarios: la prohibición es de CÓDIGO (el encabezado documenta el patrón mencionando window/document)
  assert.strictEqual(count(modulo, 'window') + count(modulo, 'document'), 0, 'stickerCore.js: módulo PURO — 0 window/document en código (importable desde Node)');
});

// v6stkv:layer — V6-STICK: la banda HTML+CSS disciplinada (capa z-40, die-cut, responsive,
// reduced-motion) — needsFiles v6.css (crea 05-03): nace PENDING hasta que exista la capa
await check('v6stkv:layer', ['src/styles/v6.css'], async () => {
  const html = read('index.html');
  const v6 = read('src/styles/v6.css');
  const stkv = await import('../src/views/stickerCore.js');
  // index.html — la capa va DESPUÉS de la ♪ (jamás perturba el orden aside</aside<♪ de v5note:pin)
  const capa = html.indexOf('class="stkv-layer"');
  const iToggle = html.indexOf('<button class="player-toggle"');
  assert.ok(capa !== -1, 'index.html: falta la capa .stkv-layer');
  assert.ok(html.includes('<div class="stkv-layer" aria-hidden="true">'), 'index.html: la capa es decorativa (aria-hidden)');
  assert.ok(iToggle !== -1 && iToggle < capa, `index.html: la capa stkv va DESPUÉS del botón ♪ (toggle=${iToggle}, capa=${capa})`);
  // EXACTO 5 slots estáticos (mus05: jamás generados por JS)
  const slots = (html.match(/<img class="stkv /g) || []).length;
  assert.strictEqual(slots, 6, `index.html: EXACTO 6 slots <img class="stkv …"> (hay ${slots})`);
  // cada slot lleva las clases EXACTAS del registro + src del asset + atributos decorativos
  for (const s of stkv.STICKERS_V6) {
    assert.ok(html.includes(`src="${s.src}"`), `index.html: falta el slot con src="${s.src}"`);
    assert.ok(html.includes(`class="stkv ${s.clase} ${s.pos}`), `index.html: el slot de ${s.id} debe llevar class="stkv ${s.clase} ${s.pos}"`);
    if (s.dieCut) assert.ok(html.includes(`class="stkv ${s.clase} ${s.pos} stkv-diecut"`), 'index.html: die-cut como clase MODIFICADORA en el slot de chico-gafas');
  }
  const tags = html.match(/<img class="stkv [^>]*>/g) || [];
  assert.strictEqual(tags.length, 6, 'los 6 slots son <img> completos');
  for (const t of tags) {
    assert.ok(t.includes('aria-hidden="true"'), `sticker SIN aria-hidden="true": ${t.slice(0, 90)}`);
    assert.ok(t.includes('tabindex="-1"'), `sticker SIN tabindex="-1" (decorativo, no focuseable): ${t.slice(0, 90)}`);
    assert.ok(t.includes('draggable="false"'), `sticker SIN draggable="false" (drag nativo interfiere): ${t.slice(0, 90)}`);
    assert.ok(t.includes('alt=""'), `sticker SIN alt="" (decorativo): ${t.slice(0, 90)}`);
  }
  // v6.css — la capa: fixed + inset 0 + z EXACTO 40 + contenedor que jamás roba clicks
  const reglaCapa = /\.stkv-layer \{[^}]*\}/.exec(v6);
  assert.ok(reglaCapa && /position:\s*fixed/.test(reglaCapa[0]) && /inset:\s*0/.test(reglaCapa[0]) && /z-index:\s*40/.test(reglaCapa[0]) && /pointer-events:\s*none/.test(reglaCapa[0]), 'v6.css: .stkv-layer position:fixed inset:0 z-index:40 pointer-events:none (patrón #nav-arrows — debajo del player z-65 y flechas z-60)');
  assert.ok(/\.stkv \{[^}]*pointer-events:\s*auto/.test(v6), 'v6.css: .stkv re-habilita pointer-events (SOLO las cajas de los stickers capturan)');
  // die-cut (LOCKED): borde blanco 3px via token + radius + sombra + rotación
  const diecut = /\.stkv-diecut \{[^}]*\}/.exec(v6);
  assert.ok(diecut && /border:\s*3px solid var\(--punk-white\)/.test(diecut[0]), 'v6.css: .stkv-diecut border 3px solid var(--punk-white) (LOCKED idea v6 — via token, 0 hex)');
  assert.ok(diecut && /border-radius/.test(diecut[0]) && /box-shadow/.test(diecut[0]) && /transform:\s*rotate/.test(diecut[0]), 'v6.css: die-cut = border-radius + box-shadow + leve rotación (sticker físico pegado)');
  // interacción CSS pura: wiggle SOLO en hover + clase glitch que el wiring togglea
  const hover = /\.stkv:hover \{[^}]*\}/.exec(v6);
  assert.ok(hover && /animation/.test(hover[0]), 'v6.css: .stkv:hover con animation (wiggle SOLO en hover — sin animación idle)');
  assert.ok(/\.stkv\.is-glitch \{[^}]*animation/.test(v6), 'v6.css: .stkv.is-glitch existe (la clase que stickers.js togglea)');
  // @keyframes SOLO compositables (mismo walker que est03/uiux)
  const kfRe = /@keyframes\s+[\w-]+\s*\{/g;
  let kf;
  while ((kf = kfRe.exec(v6)) !== null) {
    let depth = 1, i = kfRe.lastIndex;
    while (depth > 0 && i < v6.length) {
      if (v6[i] === '{') depth++;
      else if (v6[i] === '}') depth--;
      i++;
    }
    const block = v6.slice(kfRe.lastIndex, i - 1);
    for (const prohibido of ['background-position', 'width:', 'height:', 'clip-path', 'background:', 'top:', 'left:', 'right:', 'bottom:']) {
      assert.strictEqual(count(block, prohibido), 0, `@keyframes de v6.css anima "${prohibido}" — SOLO transform/opacity/rotate/translate compositables`);
    }
    assert.ok(/transform|opacity/.test(block), '@keyframes de v6.css sin transform/opacity → vacía/inválida');
  }
  // disciplina global del archivo (patrón v4size/v4stick: las prohibiciones son de DECLARACIONES —
  // el conteo corre sobre el archivo SIN comentarios; el encabezado documenta la regla con palabras)
  const reglas = v6.replace(/\/\*[\s\S]*?\*\//g, '');
  assert.strictEqual(count(reglas, 'display: none') + count(reglas, 'display:none'), 0, 'PROHIBIDO display:none en v6.css (disciplina del proyecto: visibility/pointer-events)');
  assert.strictEqual(count(reglas, 'transition: all'), 0, 'PROHIBIDO transition: all en v6.css (fade corporativo)');
  const hexes = v6.match(/#[0-9a-fA-F]{3,6}\b/g) || [];
  assert.strictEqual(hexes.length, 0, `cero hex en v6.css (todo via var(--punk-*) / rgba; en data-URI usar %23) — encontrados: ${hexes.join(', ')}`);
  assert.strictEqual(count(reglas, 'touch-action'), 0, 'PROHIBIDO touch-action en v6.css (el swipe del carrusel y el canvas quedan como están — disciplina v4stick/resp)');
  // reduced-motion (LOCKED: sin wiggle/glitch)
  assert.ok(/@media \(prefers-reduced-motion: reduce\)[\s\S]*\.stkv[^{]*\{[^}]*animation:\s*none/.test(v6), 'v6.css: reduced-motion — .stkv sin animation (wiggle/glitch fuera)');
  assert.ok(/@media \(prefers-reduced-motion: reduce\)[\s\S]*\.stkv[^{]*\{[^}]*transition:\s*none/.test(v6), 'v6.css: reduced-motion — transition none (patrón uiux/v5)');
  // responsive <768px (LOCKED: esconder los OCULTOS_EN_MOBILE + reducir el resto)
  const idxMovil = v6.indexOf('@media (max-width: 768px)');
  assert.ok(idxMovil !== -1, 'v6.css: falta @media (max-width: 768px) (responsive LOCKED)');
  const bloqueMovil = v6.slice(idxMovil);
  for (const p of stkv.OCULTOS_EN_MOBILE) {
    assert.ok(new RegExp(p.replace(/-/g, '\\-') + '[^}]*visibility:\\s*hidden').test(bloqueMovil), `v6.css: la posición ${p} se OCULTA en móvil (visibility hidden — OCULTOS_EN_MOBILE del registro)`);
    assert.ok(new RegExp(p.replace(/-/g, '\\-') + '[^}]*pointer-events:\\s*none').test(bloqueMovil), `v6.css: la posición ${p} NO captura clicks en móvil`);
  }
  assert.ok(/\.stkv \{[^}]*height:\s*\d+px/.test(bloqueMovil), 'v6.css: los stickers visibles se REDUCEN en móvil (height menor)');
});

// v6stkv:wire — V6-STICK: wiring class-only con el SFX del SISTEMA EXISTENTE (mus05) —
// needsFiles stickers.js (crea 05-04): nace PENDING hasta que exista el wiring
await check('v6stkv:wire', ['src/views/stickers.js'], async () => {
  const js = read('src/views/stickers.js');
  const main = read('src/main.js');
  const html = read('index.html');
  const stkv = await import('../src/views/stickerCore.js');
  // stickers.js — SFX del SISTEMA EXISTENTE (LOCKED idea v6): import + disparo, 0 AudioContext propio
  assert.ok(js.includes("from '../player/sfxFiles.js'") && js.includes('dispararSfxArchivo('), 'stickers.js: el click dispara el mp3 DEL PERSONAJE (sfxFiles - V7-SFX)');
  assert.strictEqual(count(js, 'AudioContext'), 0, 'PROHIBIDO AudioContext en stickers.js (el sistema LAZY vive en sfx.js)');
  assert.ok(js.includes("querySelectorAll('.stkv')") || js.includes('querySelectorAll(".stkv")'), 'stickers.js: consulta la banda .stkv');
  assert.ok(/if \(!\w+\.length\) return/.test(js), 'stickers.js: guard no-op honesto (sin slots → jamás rompe el boot)');
  assert.ok(js.includes("classList.add('is-glitch', 'is-wobbling')"), 'stickers.js: el click agrega glitch + wobble grande (V7-MOVE: en touch no hay hover, el movimiento vive en el click)');
  assert.ok(js.includes("classList.remove('is-glitch', 'is-wobbling')"), "stickers.js: las clases de movimiento se limpian (glitch + wobble)");
  assert.ok(js.includes('animationend'), 'stickers.js: limpieza en animationend (patrón slider.js nav05)');
  assert.ok(js.includes('animationcancel'), 'stickers.js: limpieza también en animationcancel (tab/interrupción)');
  assert.strictEqual(count(js, 'appendChild') + count(js, 'innerHTML') + count(js, 'removeChild') + count(js, 'createElement'), 0, 'mus05: stickers.js JAMÁS genera DOM (slots estáticos, wiring class-only)');
  // main.js — cascada contractual + boot cableado
  const idxV6 = main.indexOf('styles/v6.css');
  const idxV5 = main.indexOf('styles/v5.css');
  assert.ok(idxV5 !== -1 && idxV6 !== -1 && idxV6 > idxV5, 'main.js: v6.css importada DESPUÉS de v5.css (última capa de la cascada)');
  const idxSw = main.indexOf('swRegister.js');
  assert.ok(idxSw !== -1 && idxSw > idxV6, 'main.js: el registro del SW corre al final del bloque de imports (v6 antes de sw)');
  assert.ok(main.includes("from './views/stickers.js'") && main.includes('initStkv('), 'main.js: initStkv importado Y llamado en el boot');
  // index.html — re-afirmación en profundidad: la capa existe y tiene los 5 slots del registro
  assert.strictEqual((html.match(/<img class="stkv /g) || []).length, 6, 'index.html: los 6 slots siguen presentes (defensa del wiring)');
  for (const s of stkv.STICKERS_V6) {
    assert.ok(html.includes(`src="${s.src}"`), `index.html: falta el slot con src="${s.src}" (el wiring consulta la banda entera)`);
  }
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
