// Heaps of pale sand on the pond floor, seen from above. Each is worked out pixel by pixel: soft
// mounds and hollows lit from the upper left, a ragged edge that thins into loose grains, and the
// grain of the sand itself. It is painted only when the screen changes.
import { seeded } from "../utils/seeded.js";
import { noise, hash } from "../utils/noise.js";
import { clamp, smooth, TAU } from "../utils/math.js";

// centre and reach, as fractions of the screen
export const SAND = [
  { x: 0.23, y: 0.81, rx: 0.27, ry: 0.2 },
  { x: 0.76, y: 0.23, rx: 0.21, ry: 0.18 },
  { x: 0.72, y: 0.84, rx: 0.23, ry: 0.16 },
  { x: 0.43, y: 0.36, rx: 0.12, ry: 0.11 },
  { x: 0.12, y: 0.2, rx: 0.13, ry: 0.12 },
];

const FINEST = 1.2;           // pixels of sand texture to a screen pixel, at most
const STEP = 4;               // screen pixels between the points where the mounds are worked out
const SPREAD = 1.55;          // how far past its reach a heap's loose grains may lie
const RELIEF = 24;            // height of the mounds, in pond units
const LOW = [182, 158, 108];  // sand in the hollows
const HIGH = [238, 218, 168]; // and on the rises
const WATER = [30, 100, 102]; // the colour of the water over it

// Working out noise for every pixel is slow, so the finest lumps come from a table made once
// (it repeats, but far too rarely to notice).
const FINE = new Float32Array(256 * 256);
for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) FINE[y * 256 + x] = noise(x / 4, y / 4, 5);
// the table's value at a point, in units of its noise
const fine = (x, y) => FINE[(((y * 4) & 255) << 8) | ((x * 4) & 255)];

export function paintSand(ctx, W, H, unit) {
  const dpr = ctx.getTransform().a, res = Math.min(dpr, FINEST);
  SAND.forEach((patch, n) => {
    const cx = patch.x * W, cy = patch.y * H, rx = patch.rx * W, ry = patch.ry * H;
    // the part of the screen it can cover
    const left = Math.floor(Math.max(0, cx - rx * SPREAD)), top = Math.floor(Math.max(0, cy - ry * SPREAD));
    const width = Math.ceil(Math.min(W, cx + rx * SPREAD)) - left, height = Math.ceil(Math.min(H, cy + ry * SPREAD)) - top;
    const art = heap({ cx, cy, rx, ry, left, top, width, height, unit, res, seed: n * 101 + 7 });
    ctx.save(); // a heap stands a little proud of the floor, and shades it
    ctx.shadowColor = "rgba(0,18,22,.5)";
    ctx.shadowBlur = 16 * unit * dpr;
    ctx.shadowOffsetX = 5 * unit * dpr;
    ctx.shadowOffsetY = 9 * unit * dpr;
    ctx.drawImage(art, left, top, width, height);
    ctx.restore();
    pebbles(ctx, cx, cy, rx, ry, unit, n);
  });
}

// Noise laid out on a square grid shows its squares. Turning it, and bending the ground it is read
// from, makes rounded shapes.
function rolls(u, v, seed) {
  const bu = u + (noise(u / 47, v / 47, seed + 8) - 0.5) * 46, bv = v + (noise(u / 47, v / 47, seed + 9) - 0.5) * 46;
  const turned = (angle, size, n) => {
    const c = Math.cos(angle), s = Math.sin(angle);
    return noise((bu * c - bv * s) / size, (bu * s + bv * c) / size, seed + n);
  };
  const crest = 1 - (turned(0.6, 72, 3) * 2 - 1) ** 2; // rounded heaps
  return crest * 0.6 + turned(2.1, 104, 4) * 0.55 + turned(3.9, 31, 5) * 0.2 + turned(5.2, 15, 6) * 0.07;
}

// On a coarse grid: how far the edge wanders, and how the light falls on the mounds.
function shape({ cx, cy, rx, ry, left, top, width, height, unit, seed }) {
  const cols = Math.ceil(width / STEP) + 2, rows = Math.ceil(height / STEP) + 2;
  const edge = new Float32Array(cols * rows), tall = new Float32Array(cols * rows);
  for (let j = 0, k = 0; j < rows; j++) {
    const y = top + j * STEP, v = y / unit;
    for (let i = 0; i < cols; i++, k++) {
      const x = left + i * STEP, u = x / unit;
      // broad bays and small frills
      edge[k] = (noise(u / 90, v / 90, seed) - 0.5) * 0.6 + (noise(u / 26, v / 26, seed + 1) - 0.5) * 0.22;
      const cover = 1 - smooth(0.5, 1.12, Math.hypot((x - cx) / rx, (y - cy) / ry) + edge[k]);
      tall[k] = cover * (0.35 + rolls(u, v, seed)); // heaps, wider rolls under them, and small dents
    }
  }
  // each point: [edge, light, height]
  const grid = new Float32Array(cols * rows * 3), steep = (RELIEF * unit) / (STEP * 2);
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const k = j * cols + i;
      const across = tall[j * cols + Math.min(cols - 1, i + 1)] - tall[j * cols + Math.max(0, i - 1)];
      const down = tall[Math.min(rows - 1, j + 1) * cols + i] - tall[Math.max(0, j - 1) * cols + i];
      grid[k * 3] = edge[k];
      // ground rising away from the upper left faces the light
      grid[k * 3 + 1] = clamp((across + down) * steep * 0.3, -0.27, 0.2);
      grid[k * 3 + 2] = tall[k];
    }
  }
  return { grid, cols };
}

function heap(spec) {
  const { cx, cy, rx, ry, left, top, width, height, unit, res, seed } = spec;
  const { grid, cols } = shape(spec);
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(width * res); canvas.height = Math.ceil(height * res);
  const g = canvas.getContext("2d"), image = g.createImageData(canvas.width, canvas.height), out = image.data;
  const here = [0, 0, 0];

  for (let j = 0, p = 0; j < canvas.height; j++) {
    const y = top + j / res, v = y / unit, dy = (y - cy) / ry, gy = j / res / STEP, row = gy | 0, fy = gy - row;
    for (let i = 0; i < canvas.width; i++, p += 4) {
      const x = left + i / res, dx = (x - cx) / rx, away = Math.sqrt(dx * dx + dy * dy);
      if (away > SPREAD) continue;
      // read the grid, between its four points around here
      const gx = i / res / STEP, col = gx | 0, fx = gx - col, a = (row * cols + col) * 3, b = a + cols * 3;
      for (let n = 0; n < 3; n++) {
        const upper = grid[a + n] + (grid[a + 3 + n] - grid[a + n]) * fx;
        const lower = grid[b + n] + (grid[b + 3 + n] - grid[b + n]) * fx;
        here[n] = upper + (lower - upper) * fy;
      }
      const ragged = away + here[0];
      if (ragged > 1.34) continue;
      const cover = 1 - smooth(0.62, 1.08, ragged);
      const grain = hash(i, j, seed + 2), other = (grain * 7919) % 1;
      // toward the edge the sand thins out into single grains
      let alpha = cover * cover * (3 - 2 * cover);
      if (grain > 0.94 - cover * 0.3) alpha = Math.max(alpha, Math.min(1, (1.34 - ragged) * 1.5));
      if (alpha < 0.01) continue;

      const u = x / unit;
      // tiny lumps, lit on one side and shaded on the other
      const lump = fine((u - 1.2) / 3.4, (v - 1.2) / 3.4) - fine((u + 1.2) / 3.4, (v + 1.2) / 3.4);
      const light = 1 + here[1] - lump * 0.17;
      const tone = clamp(here[2] * 0.62 + fine(u / 14, v / 14) * 0.24, 0, 1);
      // single grains: mostly slight differences, now and then a bright or a dark one
      const speck = (grain - 0.5) * 34 + (other > 0.975 ? 34 : 0) - (other < 0.022 ? 52 : 0);
      const depth = 0.1 + (1 - cover) * 0.3; // the thin edges sink into the colour of the water
      for (let c = 0; c < 3; c++) {
        const dry = (LOW[c] + (HIGH[c] - LOW[c]) * tone) * light + speck;
        out[p + c] = dry + (WATER[c] - dry) * depth;
      }
      out[p + 3] = alpha * 250;
    }
  }
  g.putImageData(image, 0, 0);
  return canvas;
}

// a few small stones lying on the sand, each casting a little shadow
function pebbles(ctx, cx, cy, rx, ry, unit, n) {
  const random = seeded(31 + n * 97), between = (a, b) => a + random() * (b - a);
  const colours = ["#a79a7c", "#8c8268", "#cdbd97", "#e9dcbc", "#9b7f58"];
  const count = Math.round((rx * ry) / (1100 * unit * unit));
  for (let i = 0; i < count; i++) {
    const a = random() * TAU, d = random() ** 0.8 * 0.8;
    const x = cx + Math.cos(a) * rx * d, y = cy + Math.sin(a) * ry * d;
    const r = between(1, 3) * unit, turn = random() * TAU, flat = between(0.6, 0.85);
    const oval = (dx, dy, k, colour) => {
      ctx.fillStyle = colour;
      ctx.beginPath();
      ctx.ellipse(x + dx, y + dy, r * k, r * flat * k, turn, 0, TAU);
      ctx.fill();
    };
    oval(r * 0.5, r * 0.65, 1.05, "rgba(52,40,12,.32)");
    oval(0, 0, 1, colours[Math.floor(random() * colours.length)]);
    oval(-r * 0.25, -r * 0.28, 0.45, "rgba(255,250,232,.45)");
  }
}
