import { rand } from "../../utils/math.js";
import { MARGIN } from "../layout.js";
import { sprite } from "../sprite.js";

// [lit half, shaded half]; the last one is a leaf turning yellow
const GREENS = [
  ["#6E9A2C", "#44701C"], ["#80A834", "#517D20"], ["#587F24", "#345616"],
  ["#729530", "#486A1D"], ["#B39B32", "#80701F"],
];

export function paintLeaf(ctx, x, y, angle, len) {
  const [light, dark] = GREENS[Math.random() < 0.08 ? 4 : Math.floor(Math.random() * 4)];
  const wide = len * rand(0.21, 0.28), curl = rand(-0.14, 0.14) * len;
  const mid = (t) => curl * Math.sin(Math.PI * t);                  // curved midrib
  const half = (t) => wide * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.72)), 0.9);
  const stem = len * 0.1; // short stalk before the blade
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.strokeStyle = "#5C5A1E";
  ctx.lineWidth = Math.max(1, len * 0.03);
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(stem + 1, 0); ctx.stroke();
  ctx.translate(stem, 0);

  for (const [side, color] of [[-1, light], [1, dark]]) {
    const g = ctx.createLinearGradient(0, 0, len, side * wide);
    g.addColorStop(0, dark);
    g.addColorStop(0.45, color);
    g.addColorStop(1, light);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    for (let i = 1; i <= 22; i++) { // finely toothed edge
      const t = i / 22, tooth = i % 2 ? 1.04 : 0.97;
      ctx.lineTo(t * len, mid(t) + side * half(t) * tooth);
    }
    for (let i = 21; i >= 0; i--) { const t = i / 22; ctx.lineTo(t * len, mid(t)); }
    ctx.closePath();
    ctx.fill();
  }
  // side veins
  ctx.strokeStyle = "rgba(200,222,125,.4)";
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  for (let t = 0.14; t < 0.75; t += 0.14) {
    for (const side of [-1, 1]) {
      const u = t + 0.17;
      ctx.moveTo(t * len, mid(t));
      ctx.quadraticCurveTo((t + 0.1) * len, mid(t) + side * half(u) * 0.35, u * len, mid(u) + side * half(u) * 0.82);
    }
  }
  ctx.stroke();
  // midrib
  ctx.strokeStyle = "rgba(205,220,130,.75)";
  ctx.lineWidth = Math.max(0.8, len * 0.022);
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(len * 0.5, curl * 2, len * 0.94, mid(0.94)); ctx.stroke();
  ctx.restore();
}

// A tapering twig along a gentle curve, with leaves on alternating sides and one at the tip.
// Returns a function giving the position and direction at any point along it.
function paintTwig(ctx, x, y, angle, len, leaf, width) {
  const bend = rand(-0.25, 0.25);
  const mx = x + Math.cos(angle - bend) * len * 0.5, my = y + Math.sin(angle - bend) * len * 0.5;
  const ex = x + Math.cos(angle) * len, ey = y + Math.sin(angle) * len;
  const at = (t) => ({
    x: (1 - t) * (1 - t) * x + 2 * (1 - t) * t * mx + t * t * ex,
    y: (1 - t) * (1 - t) * y + 2 * (1 - t) * t * my + t * t * ey,
    a: Math.atan2((1 - t) * (my - y) + t * (ey - my), (1 - t) * (mx - x) + t * (ex - mx)),
  });
  ctx.lineCap = "round";
  // bark first, then a thin lit edge along the top
  for (const [color, scale, lift] of [["#3E2814", 1, 0], ["rgba(165,120,70,.7)", 0.3, -0.22]]) {
    ctx.strokeStyle = color;
    for (let i = 0; i < 12; i++) {
      const a = at(i / 12), b = at((i + 1) / 12), w = width * (1 - 0.75 * (i / 12));
      ctx.lineWidth = w * scale;
      ctx.beginPath(); ctx.moveTo(a.x, a.y + w * lift); ctx.lineTo(b.x, b.y + w * lift); ctx.stroke();
    }
  }
  // each leaf casts a small shadow on the ones beneath it
  ctx.save();
  ctx.shadowColor = "rgba(10,20,0,.35)";
  ctx.shadowBlur = 4;
  ctx.shadowOffsetX = ctx.shadowOffsetY = 3;
  for (let i = 0; i < 7; i++) {
    const p = at(0.18 + i * 0.12 + rand(-0.02, 0.02)), side = i % 2 ? 1 : -1;
    paintLeaf(ctx, p.x, p.y, p.a + side * rand(0.55, 1.1), leaf * rand(0.7, 1.12));
  }
  paintLeaf(ctx, ex, ey, at(1).a + rand(-0.15, 0.15), leaf);
  ctx.restore();
  return at;
}

// The branch starts at the middle of the sprite's left side and grows to the right.
export function paintBranch(len, dpr) {
  const w = Math.ceil(len * 1.25 + MARGIN * 2), h = Math.ceil(len * 0.95 + MARGIN * 2);
  const art = sprite(w, h, dpr, (ctx) => {
    const leaf = len * 0.18;
    const at = paintTwig(ctx, MARGIN, h / 2, 0, len, leaf, Math.max(4, len * 0.028));
    for (const [t, side] of [[0.25, -1], [0.48, 1]]) {
      const p = at(t);
      paintTwig(ctx, p.x, p.y, p.a + side * rand(0.55, 0.75), len * rand(0.36, 0.44),
        leaf * 0.85, Math.max(2.5, len * 0.014));
    }
  });
  return { ...art, ox: MARGIN, oy: h / 2 }; // turn around the stem's base
}
