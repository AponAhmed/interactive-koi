// Stones, grass and shells on the pond bed, seen from straight above.
import { smoothClosed } from "../utils/canvas.js";
import { seeded } from "../utils/seeded.js";
import { SHELLS } from "./shells.js";
import { TAU } from "../utils/math.js";

const WATER = "rgba(16,82,88,.24)"; // the water between them and the eye

// a square canvas `side` wide on screen, drawn about its centre
function sheet(side, res, paint) {
  const c = document.createElement("canvas");
  c.width = c.height = Math.ceil(side * res);
  const ctx = c.getContext("2d");
  ctx.setTransform(c.width / side, 0, 0, c.width / side, c.width / 2, c.height / 2);
  paint(ctx, c);
  return c;
}

function tint(ctx, side, strength = 1) {
  ctx.globalCompositeOperation = "source-atop";
  ctx.globalAlpha = strength;
  ctx.fillStyle = WATER;
  ctx.fillRect(-side / 2, -side / 2, side, side);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = "source-over";
}

export const STONE_BOX = 3; // side of a stone's canvas, in radii: room for its shadow
const ROCKS = [ // lit side, body, shaded side
  ["#b9bcb4", "#7d827a", "#3b403c"],
  ["#b7a58a", "#86735a", "#42372a"],
  ["#8f9a9e", "#5a666c", "#272f34"],
  ["#d0bd94", "#a08a62", "#554730"],
  ["#8d8579", "#5c554c", "#2a2621"],
];

export function paintStone(r, seed, res) {
  const random = seeded(seed * 53 + 11), between = (a, b) => a + random() * (b - a);
  const [light, body, dark] = ROCKS[seed % ROCKS.length];
  const stretch = between(0.68, 0.95), turn = random() * TAU, corners = 11;
  const outline = Array.from({ length: corners }, (_, i) => {
    const a = (i / corners) * TAU, d = r * between(0.82, 1.08);
    const x = Math.cos(a) * d, y = Math.sin(a) * d * stretch;
    return { x: x * Math.cos(turn) - y * Math.sin(turn), y: x * Math.sin(turn) + y * Math.cos(turn) };
  });
  const trace = (ctx) => { ctx.beginPath(); smoothClosed(ctx, outline); };

  const rock = sheet(r * STONE_BOX, res, (ctx) => {
    const g = ctx.createRadialGradient(-r * 0.4, -r * 0.45, r * 0.05, 0, 0, r * 1.25);
    g.addColorStop(0, light); g.addColorStop(0.5, body); g.addColorStop(1, dark);
    trace(ctx);
    ctx.fillStyle = g;
    ctx.fill();
    ctx.save();
    ctx.clip();
    for (let i = 0; i < r * 5; i++) { // grain
      ctx.fillStyle = random() < 0.5 ? "rgba(255,250,235,.22)" : "rgba(10,12,8,.28)";
      ctx.beginPath();
      ctx.arc(between(-r, r), between(-r, r), between(0.4, Math.max(0.8, r * 0.04)), 0, TAU);
      ctx.fill();
    }
    ctx.strokeStyle = "rgba(15,18,12,.35)"; // a crack or two
    ctx.lineWidth = Math.max(0.7, r * 0.025);
    for (let i = 0; i < 2; i++) {
      let x = between(-r * 0.5, r * 0.5), y = between(-r * 0.5, r * 0.5);
      ctx.beginPath(); ctx.moveTo(x, y);
      for (let k = 0; k < 3; k++) { x += between(-r, r) * 0.3; y += between(-r, r) * 0.3; ctx.lineTo(x, y); }
      ctx.stroke();
    }
    if (random() < 0.7) { // moss growing on one side
      const mx = between(-r * 0.5, r * 0.5), my = between(-r * 0.4, r * 0.4);
      for (let i = 0; i < 90; i++) {
        ctx.fillStyle = `rgba(${Math.round(between(60, 120))},${Math.round(between(115, 160))},40,${between(0.18, 0.45)})`;
        ctx.beginPath();
        ctx.arc(mx + between(-1, 1) * between(0, r * 0.6), my + between(-1, 1) * between(0, r * 0.45), between(r * 0.025, r * 0.09), 0, TAU);
        ctx.fill();
      }
    }
    ctx.restore();
    trace(ctx);
    ctx.strokeStyle = "rgba(8,14,10,.4)"; ctx.lineWidth = Math.max(0.8, r * 0.03); ctx.stroke();
    tint(ctx, r * STONE_BOX);
  });

  return grounded(rock, r, r * STONE_BOX, res);
}

// puts a shadow under something of radius `r`, painted into the same picture
function grounded(art, r, side, res) {
  return sheet(side, res, (ctx, c) => {
    const k = c.width / side;
    ctx.save();
    ctx.shadowColor = "rgba(0,12,14,.55)";
    ctx.shadowBlur = r * 0.3 * k;
    ctx.shadowOffsetX = c.width + r * 0.16 * k;
    ctx.shadowOffsetY = r * 0.24 * k;
    ctx.setTransform(1, 0, 0, 1, -c.width, 0);
    ctx.drawImage(art, 0, 0);
    ctx.restore();
    ctx.drawImage(art, -side / 2, -side / 2, side, side);
  });
}

export const SHELL_BOX = 3.4; // side of a shell's canvas, in radii

export function paintShell(r, index, res) {
  const [draw, colours] = SHELLS[index % SHELLS.length];
  const random = seeded(index * 37 + 19), side = r * SHELL_BOX;
  const art = sheet(side, res, (ctx) => {
    ctx.rotate(random() * TAU);
    draw(ctx, r, random, colours);
    ctx.setTransform(ctx.canvas.width / side, 0, 0, ctx.canvas.width / side, ctx.canvas.width / 2, ctx.canvas.width / 2);
    tint(ctx, side, 0.5); // shells are bright, and show through the water more
  });
  return grounded(art, r, side, res);
}

export const GRASS_BOX = 2.5; // side of a tuft's canvases, in radii: room for swaying
export const GRASS_LAYERS = 4;
const GREENS = [ // root, blade, tip: lower layers darker
  ["#123016", "#245a24", "#3f7a2c"],
  ["#173a19", "#34742a", "#599a34"],
  ["#1f4a1d", "#468a30", "#77b43e"],
  ["#2a5a22", "#5ca238", "#a4d456"],
];

// A tuft is blades spreading from one root, painted in layers that sway on their own.
export function paintTuft(r, seed, res) {
  const random = seeded(seed * 71 + 5), between = (a, b) => a + random() * (b - a);
  const lean = random() * TAU; // the current combs the blades a little to one side
  return Array.from({ length: GRASS_LAYERS }, (_, layer) => sheet(r * GRASS_BOX, res, (ctx) => {
    if (layer === 0) { // shade under the tuft
      const g = ctx.createRadialGradient(r * 0.15, r * 0.22, 0, r * 0.15, r * 0.22, r * 0.85);
      g.addColorStop(0, "rgba(0,14,12,.5)"); g.addColorStop(1, "rgba(0,14,12,0)");
      ctx.fillStyle = g;
      ctx.fillRect(-r, -r, r * 2.2, r * 2.2);
    }
    const [root, blade, tip] = GREENS[layer], count = 11 - layer;
    for (let i = 0; i < count; i++) {
      let a = (i / count) * TAU + between(-0.35, 0.35) + layer * 0.6;
      a += Math.sin(lean - a) * 0.25;
      const length = r * between(0.6, 1) * (1 - layer * 0.13), wide = r * between(0.07, 0.12) * (1 - layer * 0.08);
      const x0 = between(-r, r) * 0.08, y0 = between(-r, r) * 0.08, bend = between(-0.35, 0.35) * length;
      const x1 = x0 + Math.cos(a) * length, y1 = y0 + Math.sin(a) * length;
      const nx = -Math.sin(a), ny = Math.cos(a);
      const mx = (x0 + x1) / 2 + nx * bend, my = (y0 + y1) / 2 + ny * bend;
      const g = ctx.createLinearGradient(x0, y0, x1, y1);
      g.addColorStop(0, root); g.addColorStop(0.55, blade); g.addColorStop(1, tip);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(x0 + nx * wide * 0.4, y0 + ny * wide * 0.4);
      ctx.quadraticCurveTo(mx + nx * wide, my + ny * wide, x1, y1);
      ctx.quadraticCurveTo(mx - nx * wide, my - ny * wide, x0 - nx * wide * 0.4, y0 - ny * wide * 0.4);
      ctx.fill();
      ctx.strokeStyle = "rgba(205,235,140,.3)"; // the vein along the middle
      ctx.lineWidth = Math.max(0.6, wide * 0.12);
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(mx, my, x0 + (x1 - x0) * 0.9, y0 + (y1 - y0) * 0.9); ctx.stroke();
    }
    tint(ctx, r * GRASS_BOX);
  }));
}
