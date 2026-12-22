#!/usr/bin/env node
// scripts/sync-tracks.mjs — V3-SYNC: shuffle vía sync en build (decisión del usuario, 2026-12-22).
// Corre como PREBUILD (npm run build → node scripts/sync-tracks.mjs ANTES de vite build).
// Hace fetch de la página del embed PÚBLICO de la playlist ACTIVA (src/config.js), extrae los
// spotify:track:IDs con regex (metadatos públicos del embed — sin OAuth, sin DRM) y los escribe
// en src/data/playlist-tracks.json (array puro de IDs — el invariant mus05 grepea src/ y este
// JSON no contiene ningún string prohibido por construcción).
// FALLBACK (Pitfall 9 del research): si el fetch falla o extrae 0 IDs → NO escribir nada,
// conservar el JSON previo (cache del último sync exitoso) y salir 0 — el build continúa.
// Verificado en vivo el 2026-12-22: HTTP 200, 100 IDs únicos en la playlist default.
import { writeFileSync, readFileSync, existsSync, mkdirSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { join, dirname } from 'node:path';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const JSON_PATH = 'src/data/playlist-tracks.json';
const REGEX = /spotify:track:([A-Za-z0-9]{22})/g;

// Helper PURE exportada para unit (check sync:unit de scripts/validate.mjs).
export function extraerTrackIds(html) {
  return [...new Set([...(String(html || '').matchAll(REGEX))].map((m) => m[1]))];
}

// El ID de la playlist ACTIVA vive en src/config.js (única fuente de verdad — jamás hardcodear).
// config.js es importable desde Node por contrato del proyecto (top-level sin window/document).
async function idPlaylistActiva() {
  const { DEFAULT_PLAYLIST_URL } = await import('../src/config.js');
  const url = String(DEFAULT_PLAYLIST_URL || '');
  // Patrón normalize.js: URL completa, URI spotify:playlist:... o ID desnudo de 22 chars.
  const m = url.match(/playlist\/([A-Za-z0-9]{22})/) || url.match(/spotify:playlist:([A-Za-z0-9]{22})/) || ( /^[A-Za-z0-9]{22}$/.test(url) ? [null, url] : null );
  return m ? m[1] : null;
}

async function main() {
  const id = await idPlaylistActiva();
  if (!id) {
    console.warn('[sync-tracks] DEFAULT_PLAYLIST_URL no parsea a un ID de 22 chars — conservando cache previo');
    return; // exit 0: el build continúa con el cache
  }
  const url = `https://open.spotify.com/embed/playlist/${id}`;
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const ids = extraerTrackIds(await res.text());
    if (ids.length === 0) {
      // FALLO SUAVE: la página cambió de estructura o no es embebible — jamás sobrescribir con []
      console.warn(`[sync-tracks] 0 IDs extraídos de ${url} — conservando cache previo (Pitfall 9)`);
      return;
    }
    mkdirSync(dirname(join(ROOT, JSON_PATH)), { recursive: true }); // src/data/ puede no existir aún
    writeFileSync(join(ROOT, JSON_PATH), JSON.stringify(ids, null, 2) + '\n', 'utf8');
    console.log(`[sync-tracks] ${ids.length} tracks → ${JSON_PATH} (playlist ${id})`);
  } catch (e) {
    // FALLO SUAVE: sin red / rate limit / estructura cambiada — el cache previo manda
    const cache = existsSync(join(ROOT, JSON_PATH)) ? JSON.parse(readFileSync(join(ROOT, JSON_PATH), 'utf8')).length + ' IDs' : 'vacío (primer build offline)';
    console.warn(`[sync-tracks] fetch falló (${e.message}) — conservando cache previo: ${cache}`);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await main();
}
