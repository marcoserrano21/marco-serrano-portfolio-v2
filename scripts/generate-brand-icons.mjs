// Generate raster brand icons from the exact same 32x32 BrandMark geometry
// using only Node built-ins (node:fs, node:zlib). Zero dependencies.
// Outputs:
// - public/icon-192.png (192x192 RGBA PNG)
// - public/apple-touch-icon.png (180x180 RGBA PNG)
// - public/favicon.ico (32x32 PNG-in-ICO)
import { writeFileSync } from "node:fs";
import { deflateSync } from "node:zlib";

const FOREST = [0x10, 0x23, 0x1b, 0xff]; // #10231B Deep Forest tile
const SPROUT = [0xd8, 0xf3, 0xa5, 0xff]; // #D8F3A5 sprout M, fill only
const CLEAR = [0x00, 0x00, 0x00, 0x00];

// Exact polygon from components/BrandMark.tsx & public/favicon.svg:
// M6 25V7h4.6L16 15.8 21.4 7H26v18h-4.4V14.4l-4.1 6.8h-3l-4.1-6.8V25H6Z
const M_POLY = [
  [6, 25],
  [6, 7],
  [10.6, 7],
  [16, 15.8],
  [21.4, 7],
  [26, 7],
  [26, 25],
  [21.6, 25],
  [21.6, 14.4],
  [17.5, 21.2],
  [14.5, 21.2],
  [10.4, 14.4],
  [10.4, 25],
];

function pointInPoly(x, y, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0];
    const yi = poly[i][1];
    const xj = poly[j][0];
    const yj = poly[j][1];
    const intersect = yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function insideRoundedSquare(x, y, size = 32, r = 8) {
  if (x < 0 || y < 0 || x > size || y > size) return false;
  const cx = x < r ? r : x > size - r ? size - r : x;
  const cy = y < r ? r : y > size - r ? size - r : y;
  const dx = x - cx;
  const dy = y - cy;
  return dx * dx + dy * dy <= r * r;
}

function renderMarkRGBA(size, samples = 4) {
  const buf = Buffer.alloc(size * size * 4);
  const scale = 32 / size;
  const total = samples * samples;

  for (let py = 0; py < size; py++) {
    for (let px = 0; px < size; px++) {
      let rAcc = 0;
      let gAcc = 0;
      let bAcc = 0;
      let aAcc = 0;

      for (let sy = 0; sy < samples; sy++) {
        const y = (py + (sy + 0.5) / samples) * scale;
        for (let sx = 0; sx < samples; sx++) {
          const x = (px + (sx + 0.5) / samples) * scale;
          const color = !insideRoundedSquare(x, y)
            ? CLEAR
            : pointInPoly(x, y, M_POLY)
              ? SPROUT
              : FOREST;
          const a = color[3] / 255;
          rAcc += color[0] * a;
          gAcc += color[1] * a;
          bAcc += color[2] * a;
          aAcc += a;
        }
      }

      const idx = (py * size + px) * 4;
      if (aAcc > 0) {
        buf[idx] = Math.round(rAcc / aAcc);
        buf[idx + 1] = Math.round(gAcc / aAcc);
        buf[idx + 2] = Math.round(bAcc / aAcc);
        buf[idx + 3] = Math.round((aAcc / total) * 255);
      }
    }
  }
  return buf;
}

// CRC32 for PNG chunks.
const CRC_TABLE = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) {
    c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  }
  CRC_TABLE[n] = c >>> 0;
}

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const typeBuf = Buffer.from(type, "ascii");
  const lenBuf = Buffer.alloc(4);
  lenBuf.writeUInt32BE(data.length, 0);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([lenBuf, typeBuf, data, crcBuf]);
}

function encodePNG(size, rgba) {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // color type RGBA
  ihdr[10] = 0; // compression
  ihdr[11] = 0; // filter
  ihdr[12] = 0; // interlace

  const stride = size * 4;
  const raw = Buffer.alloc((stride + 1) * size);
  for (let y = 0; y < size; y++) {
    raw[y * (stride + 1)] = 0; // filter type None
    rgba.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride);
  }
  const idat = deflateSync(raw, { level: 9 });
  return Buffer.concat([
    signature,
    pngChunk("IHDR", ihdr),
    pngChunk("IDAT", idat),
    pngChunk("IEND", Buffer.alloc(0)),
  ]);
}

function encodeICO(png32, size = 32) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // type: icon
  header.writeUInt16LE(1, 4); // count: 1 image

  const entry = Buffer.alloc(16);
  entry[0] = size === 256 ? 0 : size; // width
  entry[1] = size === 256 ? 0 : size; // height
  entry[2] = 0; // palette colors
  entry[3] = 0; // reserved
  entry.writeUInt16LE(1, 4); // color planes
  entry.writeUInt16LE(32, 6); // bits per pixel
  entry.writeUInt32LE(png32.length, 8); // image size
  entry.writeUInt32LE(22, 12); // offset (6 + 16)

  return Buffer.concat([header, entry, png32]);
}

const icon192 = encodePNG(192, renderMarkRGBA(192, 4));
const apple180 = encodePNG(180, renderMarkRGBA(180, 4));
const icon32 = encodePNG(32, renderMarkRGBA(32, 8));
const faviconIco = encodeICO(icon32, 32);

writeFileSync(new URL("../public/icon-192.png", import.meta.url), icon192);
writeFileSync(new URL("../public/apple-touch-icon.png", import.meta.url), apple180);
writeFileSync(new URL("../public/favicon.ico", import.meta.url), faviconIco);

console.log(
  `Generated icons: icon-192.png (${icon192.length}B), apple-touch-icon.png (${apple180.length}B), favicon.ico (${faviconIco.length}B)`,
);
