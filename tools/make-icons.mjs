#!/usr/bin/env node
/**
 * Génère les icônes PNG de l'application web (PWA) sans dépendance externe.
 *
 *   node tools/make-icons.mjs
 *
 * Le logo reprend la marque « tableau de bord » : carré arrondi sombre,
 * halo violet et grille de quatre modules (identique à l'icône de la vue
 * d'ensemble). Les fichiers sont écrits dans `web-assets/assets/`.
 */
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.join(here, '..', 'web-assets', 'assets');

/** Encode un tableau de pixels RGBA en PNG. */
function encodePng(width, height, pixels) {
  const raw = Buffer.alloc((width * 4 + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[y * (width * 4 + 1)] = 0; // filtre « none »
    pixels.copy(raw, y * (width * 4 + 1) + 1, y * width * 4, (y + 1) * width * 4);
  }
  const chunks = [];
  const signature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

  function chunk(type, data) {
    const length = Buffer.alloc(4);
    length.writeUInt32BE(data.length);
    const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
    const crc = Buffer.alloc(4);
    crc.writeUInt32BE(crc32(body) >>> 0);
    return Buffer.concat([length, body, crc]);
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;  // profondeur
  ihdr[9] = 6;  // RGBA
  chunks.push(signature);
  chunks.push(chunk('IHDR', ihdr));
  chunks.push(chunk('IDAT', zlib.deflateSync(raw, { level: 9 })));
  chunks.push(chunk('IEND', Buffer.alloc(0)));
  return Buffer.concat(chunks);
}

let crcTable = null;
function crc32(buffer) {
  if (!crcTable) {
    crcTable = new Int32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      crcTable[n] = c;
    }
  }
  let crc = -1;
  for (let i = 0; i < buffer.length; i++) crc = crcTable[(crc ^ buffer[i]) & 0xff] ^ (crc >>> 8);
  return (crc ^ -1) >>> 0;
}

/** Distance signée à un rectangle arrondi (négative = intérieur). */
function roundedRectDistance(x, y, cx, cy, halfW, halfH, radius) {
  const dx = Math.abs(x - cx) - (halfW - radius);
  const dy = Math.abs(y - cy) - (halfH - radius);
  const outside = Math.hypot(Math.max(dx, 0), Math.max(dy, 0));
  return outside + Math.min(Math.max(dx, dy), 0) - radius;
}

function drawIcon(size) {
  const pixels = Buffer.alloc(size * size * 4);
  const s = size / 512; // le dessin est décrit en unités 512
  const put = (x, y, r, g, b, a) => {
    const i = (y * size + x) * 4;
    const src = a / 255;
    const dstA = pixels[i + 3] / 255;
    const outA = src + dstA * (1 - src);
    if (outA <= 0) return;
    pixels[i] = Math.round((r * src + pixels[i] * dstA * (1 - src)) / outA);
    pixels[i + 1] = Math.round((g * src + pixels[i + 1] * dstA * (1 - src)) / outA);
    pixels[i + 2] = Math.round((b * src + pixels[i + 2] * dstA * (1 - src)) / outA);
    pixels[i + 3] = Math.round(outA * 255);
  };

  const bg = { r: 10, g: 11, b: 16 };
  const plate = { r: 24, g: 26, b: 36 };
  const violet = { r: 167, g: 139, b: 250 };
  const blue = { r: 96, g: 165, b: 250 };

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const px = x / s;
      const py = y / s;

      // Fond : dégradé radial violet diffus sur fond nuit.
      const dx = px - 256;
      const dy = py - 220;
      const dist = Math.hypot(dx, dy) / 300;
      const glow = Math.max(0, 1 - dist);
      put(x, y,
        Math.round(bg.r + violet.r * glow * 0.22),
        Math.round(bg.g + violet.g * glow * 0.18),
        Math.round(bg.b + blue.b * glow * 0.28),
        255);

      // Plaque de verre arrondie.
      const plateDist = roundedRectDistance(px, py, 256, 256, 196, 196, 78);
      if (plateDist < 0) {
        const edge = Math.min(1, -plateDist / 3);
        const alpha = 235 * edge;
        const inner = { r: plate.r + violet.r * 0.10, g: plate.g + violet.g * 0.08, b: plate.b + blue.b * 0.16 };
        put(x, y, Math.round(inner.r), Math.round(inner.g), Math.round(inner.b), Math.round(alpha));
      }

      // Grille de quatre modules (l'icône « vue d'ensemble »).
      const cells = [
        [140, 140, 92, 116], [252, 140, 120, 84],
        [252, 244, 120, 128], [140, 276, 92, 96],
      ];
      for (const [cx, cy, cw, ch] of cells) {
        const d = roundedRectDistance(px, py, cx, cy, cw / 2, ch / 2, 18);
        if (d < 0) {
          const t = Math.min(1, Math.max(0, (px - (cx - cw / 2)) / cw));
          const r = Math.round(violet.r * (1 - t) + blue.r * t);
          const g = Math.round(violet.g * (1 - t) + blue.g * t);
          const b = Math.round(violet.b * (1 - t) + blue.b * t);
          put(x, y, r, g, b, 245);
        }
      }
    }
  }
  return encodePng(size, size, pixels);
}

fs.mkdirSync(outDir, { recursive: true });
for (const size of [192, 512]) {
  const file = path.join(outDir, 'icon-' + size + '.png');
  fs.writeFileSync(file, drawIcon(size));
  console.log('écrit :', path.relative(path.join(here, '..'), file), '(' + size + '×' + size + ')');
}

// Version vectorielle (utilisée par les notifications et favicon).
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#A78BFA"/><stop offset="100%" stop-color="#60A5FA"/>
    </linearGradient>
  </defs>
  <rect width="512" height="512" rx="112" fill="#0A0B10"/>
  <rect x="60" y="60" width="392" height="392" rx="78" fill="#181A24"/>
  <g fill="url(#g)">
    <rect x="94" y="94" width="128" height="162" rx="18"/>
    <rect x="236" y="94" width="182" height="126" rx="18"/>
    <rect x="236" y="234" width="182" height="184" rx="18"/>
    <rect x="94" y="270" width="128" height="148" rx="18"/>
  </g>
</svg>
`;
fs.writeFileSync(path.join(outDir, 'icon.svg'), svg);
console.log('écrit : web-assets/assets/icon.svg');
