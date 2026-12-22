// scripts/gen-pwa-icons.mjs — genera los iconos punk de la PWA (V2-PWA) SIN dependencias ni imágenes externas.
// Arte: fondo #0d0d0d, marco #e01e1e al 8% y franjas diagonales rojas (rojo/negro de tokens.css).
// Uso: node scripts/gen-pwa-icons.mjs → public/pwa-192.png, public/pwa-512.png, public/pwa-maskable-512.png
import { writeFileSync, mkdirSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
mkdirSync(join(ROOT, 'public'), { recursive: true });

// ── PNG mínimo: chunks IHDR/IDAT/IEND con CRC32 manual (RFC 2083) ──
const TABLA_CRC = (() => {
  const t = new Int32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    t[n] = c;
  }
  return t;
})();
const crc32 = (buf) => {
  let c = 0xffffffff;
  for (const b of buf) c = TABLA_CRC[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};
const chunk = (tipo, datos) => {
  const len = Buffer.alloc(4); len.writeUInt32BE(datos.length);
  const cuerpo = Buffer.concat([Buffer.from(tipo, 'ascii'), datos]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(cuerpo));
  return Buffer.concat([len, cuerpo, crc]);
};
const png = (w, h, pixel) => {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8; ihdr[9] = 2;   // profundidad 8, color type 2 (RGB truecolor)
  const crudos = Buffer.alloc(h * (1 + w * 3));
  let o = 0;
  for (let y = 0; y < h; y++) {
    crudos[o++] = 0; // filtro none por scanline
    for (let x = 0; x < w; x++) {
      const [r, g, b] = pixel(x, y);
      crudos[o++] = r; crudos[o++] = g; crudos[o++] = b;
    }
  }
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(crudos, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
};

// ── Arte punk (PRD: "assets simples coherentes con la estética rojo/negro") ──
const NEGRO = [13, 13, 13];    // var(--punk-black)
const ROJO = [224, 30, 30];    // var(--punk-red)
const arte = (size) => (x, y) => {
  const marco = Math.max(2, Math.round(size * 0.08));      // marco rojo perimetral
  const enMarco = x < marco || y < marco || x >= size - marco || y >= size - marco;
  if (enMarco) return ROJO;
  const periodo = Math.max(8, Math.round(size / 6));       // franjas diagonales
  const grosor = Math.max(3, Math.round(size / 32));
  const enFranja = ((x + y) % periodo) < grosor;
  return enFranja ? ROJO : NEGRO;                          // maskable-safe: fondo full-bleed
};

for (const [nombre, size] of [['pwa-192.png', 192], ['pwa-512.png', 512], ['pwa-maskable-512.png', 512]]) {
  writeFileSync(join(ROOT, 'public', nombre), png(size, size, arte(size)));
  console.log(`  ✅ public/${nombre} (${size}×${size})`);
}
