// Turns the footer artwork into a point cloud the footer can animate.
//
//   node scripts/build-footer-hands.mjs
//
// Reads  public/footer-hands.webp  (the flat 736×414 ASCII picture)
// Writes public/footer-hands.bin   (one 8-byte record per glyph)
//
// Record, little endian:
//   u16 x, u16 y   position in artwork pixels, stored as (value + 256) * 16
//   u8  tone       how bright the artwork is here
//   u8  depth      how far the surface bulges towards the viewer
//   i8  nx, i8 ny  which way the surface faces, for lighting
//
// The rig (joints, finger weights) lives in src/components/footer-hands/rig.ts.
import { writeFile } from "node:fs/promises";
import sharp from "sharp";

const SRC = "public/footer-hands.webp";
const OUT = "public/footer-hands.bin";

const EXTEND = 170; // artwork px of forearm to invent past each cropped edge
const COL = 2.3;    // glyph pitch
const ROW = 3.35;   // matches the row pitch of the original artwork
const DEPTH = 26;   // px from the silhouette at which the surface is "full"

const { data, info } = await sharp(SRC).greyscale().raw().toBuffer({ resolveWithObject: true });
const W = info.width, H = info.height;
const source = Float32Array.from(data);

function blur(src, w, h, sigma) {
  const r = Math.ceil(sigma * 3);
  const k = Array.from({ length: r * 2 + 1 }, (_, i) => Math.exp(-((i - r) ** 2) / (2 * sigma * sigma)));
  const sum = k.reduce((a, b) => a + b);
  const pass = (from, dx, dy) => {
    const to = new Float32Array(from.length);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      let v = 0;
      for (let i = -r; i <= r; i++) {
        const sx = Math.min(w - 1, Math.max(0, x + i * dx));
        const sy = Math.min(h - 1, Math.max(0, y + i * dy));
        v += from[sy * w + sx] * k[i + r];
      }
      to[y * w + x] = v / sum;
    }
    return to;
  };
  return pass(pass(src, 1, 0), 0, 1);
}

// ── Silhouette ───────────────────────────────────────────────────────────────
const soft = blur(source, W, H, 2);
let solid = Uint8Array.from(soft, (v) => (v > 15 ? 1 : 0));

// Fill pinholes: anything dark that cannot reach the border is inside a hand.
{
  const outside = new Uint8Array(W * H);
  const stack = [];
  const visit = (x, y) => {
    if (x < 0 || y < 0 || x >= W || y >= H) return;
    const i = y * W + x;
    if (!solid[i] && !outside[i]) { outside[i] = 1; stack.push(i); }
  };
  for (let x = 0; x < W; x++) { visit(x, 0); visit(x, H - 1); }
  while (stack.length) {
    const i = stack.pop(), x = i % W, y = (i / W) | 0;
    visit(x + 1, y); visit(x - 1, y); visit(x, y + 1); visit(x, y - 1);
  }
  solid = solid.map((_, i) => (outside[i] ? 0 : 1));
}

// ── Continue both forearms past the crop ─────────────────────────────────────
// Every invented pixel borrows one from a narrow band just inside the edge, at
// the same relative height, so the arm carries on instead of ending in a cut.
// The pick within the band is scattered: walking it in order reads as a pattern.
const EW = W + EXTEND * 2;
const mask = new Uint8Array(EW * H);
const tone = new Float32Array(EW * H);
const span = (x) => {
  let top = -1, bottom = -1;
  for (let y = 0; y < H; y++) if (solid[y * W + x]) { if (top < 0) top = y; bottom = y; }
  return [top, bottom];
};
const spans = Array.from({ length: W }, (_, x) => span(x));
let seed = 7;
const scatter = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
  mask[y * EW + x + EXTEND] = solid[y * W + x];
  tone[y * EW + x + EXTEND] = source[y * W + x];
}
for (const [edge, dir] of [[2, -1], [W - 3, 1]]) {
  const [eTop, eBottom] = spans[edge];
  for (let d = -2; d < EXTEND; d++) {
    const x = edge + dir * (d + 3);
    const top = eTop - d * 0.03, bottom = eBottom + d * 0.1;
    for (let y = 0; y < H; y++) {
      const i = y * EW + x + EXTEND;
      const v = (y - top) / (bottom - top);
      const inside = v >= 0 && v <= 1;
      mask[i] = inside ? 1 : 0;
      const from = edge - dir * Math.floor(scatter() * 14);
      const [fTop, fBottom] = spans[from];
      tone[i] = inside ? source[Math.round(fTop + v * (fBottom - fTop)) * W + from] : 0;
    }
  }
}

// ── Tone: local average of the artwork, corrected for the silhouette edge ────
const area = blur(Float32Array.from(mask), EW, H, 2.1);
const lit = blur(tone, EW, H, 2.1);
const shade = lit.map((v, i) => (mask[i] ? v / Math.max(0.25, area[i]) : 0));
const sorted = Array.from(shade).filter((_, i) => mask[i]).sort((a, b) => a - b);
const lo = sorted[(sorted.length * 0.04) | 0], hi = sorted[(sorted.length * 0.97) | 0];

// ── Depth: distance to the silhouette, rounded over like a limb ──────────────
const dist = new Float32Array(EW * H).fill(1e4);
for (let i = 0; i < dist.length; i++) if (!mask[i]) dist[i] = 0;
const relax = (i, j, c) => { if (dist[j] + c < dist[i]) dist[i] = dist[j] + c; };
for (let y = 1; y < H; y++) for (let x = 1; x < EW - 1; x++) {
  const i = y * EW + x;
  relax(i, i - 1, 1); relax(i, i - EW, 1); relax(i, i - EW - 1, Math.SQRT2); relax(i, i - EW + 1, Math.SQRT2);
}
for (let y = H - 2; y >= 0; y--) for (let x = EW - 2; x > 0; x--) {
  const i = y * EW + x;
  relax(i, i + 1, 1); relax(i, i + EW, 1); relax(i, i + EW + 1, Math.SQRT2); relax(i, i + EW - 1, Math.SQRT2);
}
const height = blur(dist.map((d) => {
  const t = Math.min(1, d / DEPTH);
  return Math.sqrt(1 - (1 - t) ** 2) * DEPTH;
}), EW, H, 2.4);

// ── Emit glyphs ──────────────────────────────────────────────────────────────
const at = (f, x, y) => f[Math.min(H - 1, Math.max(0, Math.round(y))) * EW + Math.min(EW - 1, Math.max(0, Math.round(x)))];
const all = [];
for (let y = ROW / 2; y < H; y += ROW) for (let x = COL / 2; x < EW; x += COL) {
  if (!at(mask, x, y)) continue;
  const t = Math.min(1, Math.max(0, (at(shade, x, y) - lo) / (hi - lo)));
  const gx = (at(height, x + 2, y) - at(height, x - 2, y)) / 4;
  const gy = (at(height, x, y + 2) - at(height, x, y - 2)) / 4;
  const len = Math.hypot(gx, gy, 1);
  all.push([x - EXTEND, y, t, at(height, x, y) / DEPTH, -gx / len, -gy / len]);
}
// Specks the threshold let through have almost nothing around them.
const records = all.filter(([x, y]) =>
  all.filter(([u, v]) => Math.abs(u - x) < COL * 1.5 && Math.abs(v - y) < ROW * 1.5).length > 4);
const buf = Buffer.alloc(records.length * 8);
records.forEach(([x, y, t, z, nx, ny], i) => {
  const o = i * 8;
  buf.writeUInt16LE(Math.round((x + 256) * 16), o);
  buf.writeUInt16LE(Math.round((y + 256) * 16), o + 2);
  buf.writeUInt8(Math.round(t * 255), o + 4);
  buf.writeUInt8(Math.round(Math.min(1, z) * 255), o + 5);
  buf.writeInt8(Math.round(nx * 127), o + 6);
  buf.writeInt8(Math.round(ny * 127), o + 7);
});
await writeFile(OUT, buf);
console.log(`${records.length} glyphs, ${(buf.length / 1024).toFixed(0)} KB → ${OUT}`);
