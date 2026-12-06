// One Egg, One Legendary Breakfast — a make.fun image entry.
// A tiny program that draws one legendary one-egg breakfast, plated
// top-down with code, and writes it to $MAKEFUN_OUTPUT_DIR/entry.png
// (1024x1024, under 1 MiB) for the sealed scorer. One egg, stretched
// by plain kitchen ingredients: toast, bacon, avocado, tomato and a
// coffee. No photos, no copied art, no network — just hand-painted
// shapes on a pixel buffer, then a real PNG encoded with node:zlib
// and a hand-rolled CRC32.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { deflateSync } from "node:zlib";

const W = 1024;
const H = 1024;
const px = new Uint8Array(W * H * 3);
type RGB = [number, number, number];

function fill(c: RGB): void {
  for (let i = 0; i < W * H; i++) {
    px[i * 3] = c[0];
    px[i * 3 + 1] = c[1];
    px[i * 3 + 2] = c[2];
  }
}
function set(x: number, y: number, c: RGB): void {
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const i = (y * W + x) * 3;
  px[i] = c[0];
  px[i + 1] = c[1];
  px[i + 2] = c[2];
}
function ellipse(cx: number, cy: number, rx: number, ry: number, c: RGB): void {
  for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
    for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
      const dx = (x + 0.5 - cx) / rx;
      const dy = (y + 0.5 - cy) / ry;
      if (dx * dx + dy * dy <= 1) set(x, y, c);
    }
  }
}
function circle(cx: number, cy: number, r: number, c: RGB): void {
  ellipse(cx, cy, r, r, c);
}
function rect(x0: number, y0: number, x1: number, y1: number, c: RGB): void {
  for (let y = Math.max(0, y0); y < Math.min(H, y1); y++)
    for (let x = Math.max(0, x0); x < Math.min(W, x1); x++) set(x, y, c);
}
function line(x0: number, y0: number, x1: number, y1: number, w: number, c: RGB): void {
  const d = Math.hypot(x1 - x0, y1 - y0);
  const n = Math.ceil(d * 2);
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    circle(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, w / 2, c);
  }
}
function tri(ax: number, ay: number, bx: number, by: number, cx: number, cy: number, c: RGB): void {
  const minX = Math.floor(Math.min(ax, bx, cx));
  const maxX = Math.ceil(Math.max(ax, bx, cx));
  const minY = Math.floor(Math.min(ay, by, cy));
  const maxY = Math.ceil(Math.max(ay, by, cy));
  const d = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy);
  for (let y = minY; y <= maxY; y++) {
    for (let x = minX; x <= maxX; x++) {
      const a = ((by - cy) * (x - cx) + (cx - bx) * (y - cy)) / d;
      const b = ((cy - ay) * (x - cx) + (ax - cx) * (y - cy)) / d;
      const g = 1 - a - b;
      if (a >= 0 && b >= 0 && g >= 0) set(x, y, c);
    }
  }
}

// ---- paint the scene ----
const WOOD: RGB = [200, 155, 106];
const WOOD_DARK: RGB = [178, 132, 84];
const PLATE: RGB = [255, 255, 255];
const PLATE_RIM: RGB = [232, 228, 218];
const WHITE: RGB = [255, 253, 245];
const YOLK: RGB = [255, 182, 39];
const YOLK_HI: RGB = [255, 217, 122];
const TOAST: RGB = [232, 163, 61];
const CRUST: RGB = [176, 110, 32];
const BACON: RGB = [192, 57, 43];
const BACON_FAT: RGB = [231, 76, 60];
const AVO: RGB = [124, 179, 66];
const AVO_DARK: RGB = [85, 139, 47];
const TOMATO: RGB = [220, 60, 50];
const COFFEE: RGB = [90, 55, 30];
const CUP: RGB = [250, 248, 242];

fill(WOOD);
// wooden table planks
for (const y of [180, 420, 660, 900]) line(0, y, W, y, 5, WOOD_DARK);

// coffee cup, top right, with steam
circle(815, 215, 118, [0, 0, 0]); // soft shadow
circle(810, 210, 112, CUP);
circle(810, 210, 84, COFFEE);
circle(790, 190, 22, [150, 100, 60]);
circle(920, 210, 42, COFFEE); // handle ring
circle(920, 210, 26, CUP);
line(770, 60, 790, 95, 7, [255, 255, 255]);
line(820, 50, 800, 88, 7, [255, 255, 255]);

// a glass of orange juice, top-left
rect(150, 130, 240, 300, [255, 255, 255]);
rect(158, 170, 232, 292, [255, 165, 0]);
rect(158, 170, 232, 200, [255, 200, 90]);
line(225, 130, 255, 80, 8, [220, 60, 60]);

// the plate
circle(512, 540, 345, [0, 0, 0]);
circle(508, 536, 340, PLATE);
circle(508, 536, 300, PLATE_RIM);
circle(508, 536, 292, PLATE);

// two toast soldiers, bottom left of the plate
tri(255, 700, 420, 690, 300, 830, CRUST);
tri(270, 705, 405, 695, 305, 815, TOAST);
tri(430, 730, 560, 800, 400, 850, CRUST);
tri(440, 738, 545, 798, 410, 842, TOAST);

// bacon rashers, draped over the toast
line(270, 720, 400, 760, 34, BACON);
line(270, 720, 400, 760, 14, BACON_FAT);
line(430, 770, 540, 830, 34, BACON);
line(430, 770, 540, 830, 14, BACON_FAT);

// the star: one fried egg, sunny side up, centre of the plate
circle(470, 470, 128, [240, 230, 210]);
circle(570, 540, 118, [240, 230, 210]);
circle(430, 560, 96, [240, 230, 210]);
circle(470, 470, 122, WHITE);
circle(570, 540, 112, WHITE);
circle(430, 560, 90, WHITE);
circle(520, 510, 78, YOLK);
circle(520, 510, 62, [255, 196, 66]);
circle(498, 488, 24, YOLK_HI);

// avocado fan, top right of the plate
ellipse(700, 400, 95, 42, AVO_DARK);
ellipse(700, 392, 88, 36, AVO);
circle(700, 392, 20, [120, 72, 40]);
line(650, 380, 750, 380, 4, [200, 230, 140]);
line(650, 400, 750, 400, 4, [200, 230, 140]);

// cherry tomatoes, bottom right of the plate
circle(690, 700, 46, TOMATO);
circle(676, 686, 12, [255, 120, 110]);
circle(770, 740, 46, TOMATO);
circle(756, 726, 12, [255, 120, 110]);
circle(690, 700, 10, [90, 160, 60]);
circle(770, 740, 10, [90, 160, 60]);

// parsley sprinkle
circle(330, 420, 12, [60, 140, 60]);
circle(640, 300, 10, [60, 140, 60]);
circle(760, 560, 11, [60, 140, 60]);
circle(360, 640, 9, [60, 140, 60]);

// fork on the left, knife on the right
line(120, 380, 120, 700, 12, [210, 210, 210]);
line(100, 330, 100, 390, 10, [210, 210, 210]);
line(120, 330, 120, 390, 10, [210, 210, 210]);
line(140, 330, 140, 390, 10, [210, 210, 210]);
line(905, 400, 905, 700, 12, [210, 210, 210]);
tri(905, 330, 890, 420, 920, 420, [225, 225, 225]);

// ---- encode a real PNG (filter 0, zlib, CRC32) ----
const crcTable = new Int32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  crcTable[n] = c;
}
function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type: string, data: Buffer): Buffer {
  const out = Buffer.alloc(12 + data.length);
  out.writeUInt32BE(data.length, 0);
  out.write(type, 4, "ascii");
  data.copy(out, 8);
  out.writeUInt32BE(crc32(Buffer.concat([Buffer.from(type, "ascii"), data])), 8 + data.length);
  return out;
}
function encodePNG(): Buffer {
  const raw = Buffer.alloc(H * (1 + W * 3));
  for (let y = 0; y < H; y++) {
    raw[y * (1 + W * 3)] = 0;
    Buffer.from(px.buffer, y * W * 3, W * 3).copy(raw, y * (1 + W * 3) + 1);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(W, 0);
  ihdr.writeUInt32BE(H, 4);
  ihdr[8] = 8;
  ihdr[9] = 2;
  const idat = deflateSync(raw, { level: 9 });
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr),
    chunk("IDAT", idat),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

const png = encodePNG();
const outDir = process.env["MAKEFUN_OUTPUT_DIR"] ?? "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.png"), png);
console.log(`wrote entry.png (${png.length} bytes, ${W}x${H})`);
if (png.length > 1048576) throw new Error("entry.png exceeds 1 MiB");
