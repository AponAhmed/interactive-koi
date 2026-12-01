// Sea shells and starfish, seen from above. Each is drawn about the origin with radius `r`.
import { smoothClosed } from "../utils/canvas.js";
import { TAU } from "../utils/math.js";

const outline = (ctx, points) => {
  ctx.beginPath();
  smoothClosed(ctx, points.map(([x, y]) => ({ x, y })));
};
// fills the current outline, lit from the upper left
function body(ctx, r, light, base, dark) {
  const g = ctx.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.05, 0, 0, r * 1.15);
  g.addColorStop(0, light); g.addColorStop(0.55, base); g.addColorStop(1, dark);
  ctx.fillStyle = g;
  ctx.fill();
}
function rim(ctx, r, colour) {
  ctx.strokeStyle = colour;
  ctx.lineWidth = Math.max(0.7, r * 0.03);
  ctx.stroke();
}
function dot(ctx, x, y, radius, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath(); ctx.arc(x, y, radius, 0, TAU); ctx.fill();
}

function starfish(ctx, r, random, [light, base, dark, bump]) {
  const arms = [];
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * TAU, long = r * (0.92 + random() * 0.16), sway = (random() - 0.5) * 0.16;
    const at = (angle, d) => [Math.cos(angle) * d, Math.sin(angle) * d];
    // the hollow before the arm, its side, its blunt tip, and the other side
    arms.push(at(a - TAU / 10, r * 0.32), at(a - 0.2, r * 0.58), at(a + sway - 0.075, long * 0.96), at(a + sway, long * 1.03),
      at(a + sway + 0.075, long * 0.96), at(a + 0.2, r * 0.58));
  }
  outline(ctx, arms);
  body(ctx, r, light, base, dark);
  rim(ctx, r, "rgba(80,18,4,.55)");
  ctx.save();
  ctx.clip();
  for (let i = 0; i < 160; i++) { // rough skin
    const a = random() * TAU, d = Math.sqrt(random()) * r;
    dot(ctx, Math.cos(a) * d, Math.sin(a) * d, r * (0.008 + random() * 0.018), random() < 0.5 ? "rgba(255,214,180,.5)" : "rgba(90,16,0,.35)");
  }
  ctx.restore();
  // rows of knobs down each arm
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * TAU;
    for (let k = 0; k < 6; k++) {
      const d = r * (0.12 + k * 0.14), size = r * (0.062 - k * 0.007);
      for (const side of k % 2 ? [-1, 1] : [0]) {
        const x = Math.cos(a) * d - Math.sin(a) * side * size * 1.4, y = Math.sin(a) * d + Math.cos(a) * side * size * 1.4;
        dot(ctx, x + size * 0.35, y + size * 0.45, size, "rgba(70,12,0,.45)");
        dot(ctx, x, y, size, bump);
      }
    }
  }
}

// a pointed spiral shell lying on its side
function conch(ctx, r, random, [light, base, dark, stripe]) {
  outline(ctx, [[-r, 0], [-r * 0.72, -r * 0.16], [-r * 0.45, -r * 0.36], [0, -r * 0.55], [r * 0.5, -r * 0.5], [r * 0.9, -r * 0.2],
    [r * 0.98, r * 0.12], [r * 0.6, r * 0.46], [r * 0.05, r * 0.5], [-r * 0.45, r * 0.32], [-r * 0.74, r * 0.14]]);
  body(ctx, r, light, base, dark);
  ctx.save();
  ctx.clip();
  ctx.lineCap = "round";
  for (let i = 0; i < 7; i++) { // whorls, closer together toward the tip
    const x = -r * 0.82 + r * 1.5 * (i / 7) ** 1.35, tall = r * (0.16 + i * 0.1);
    for (const [colour, off, wide] of [[stripe, 0, 0.07], ["rgba(255,248,230,.6)", -0.06, 0.03]]) {
      ctx.strokeStyle = colour;
      ctx.lineWidth = r * wide;
      ctx.beginPath(); ctx.moveTo(x + off * r, -tall); ctx.quadraticCurveTo(x + r * (0.22 + off), 0, x + off * r, tall); ctx.stroke();
    }
  }
  ctx.strokeStyle = "rgba(110,60,30,.3)"; // fine ridges along it
  ctx.lineWidth = Math.max(0.5, r * 0.015);
  for (let y = -0.4; y <= 0.4; y += 0.13) {
    ctx.beginPath(); ctx.moveTo(-r, 0); ctx.quadraticCurveTo(0, y * r * 1.9, r, y * r * 0.7); ctx.stroke();
  }
  ctx.restore();
  outline(ctx, [[r * 0.15, r * 0.2], [r * 0.6, r * 0.12], [r * 0.82, r * 0.24], [r * 0.52, r * 0.4], [r * 0.18, r * 0.38]]); // the opening
  body(ctx, r, "#fff3e6", "#eec7ac", "#a8735a");
  outline(ctx, [[-r, 0], [-r * 0.45, -r * 0.36], [0, -r * 0.55], [r * 0.5, -r * 0.5], [r * 0.98, r * 0.12], [r * 0.6, r * 0.46], [r * 0.05, r * 0.5], [-r * 0.45, r * 0.32]]);
  rim(ctx, r, "rgba(70,40,18,.35)");
}

// a fan-shaped shell with ribs
function scallop(ctx, r, random, [light, base, dark, stripe]) {
  const hinge = r * 0.62, ribs = 11, from = Math.PI * 1.08, to = Math.PI * 1.92;
  const edge = (t, d) => [Math.cos(t) * d, hinge + Math.sin(t) * d];
  const trace = () => {
    ctx.beginPath();
    ctx.moveTo(-r * 0.26, hinge + r * 0.12);
    ctx.lineTo(...edge(from, r * 1.12));
    for (let i = 0; i < ribs; i++) {
      const a = from + ((to - from) * i) / ribs, b = from + ((to - from) * (i + 1)) / ribs;
      ctx.quadraticCurveTo(...edge((a + b) / 2, r * 1.5), ...edge(b, r * (1.12 + Math.sin(((i + 1) / ribs) * Math.PI) * 0.2)));
    }
    ctx.lineTo(r * 0.26, hinge + r * 0.12);
    ctx.closePath();
  };
  trace();
  body(ctx, r * 1.2, light, base, dark);
  ctx.save();
  ctx.clip();
  for (let i = 0; i <= ribs; i++) {
    const a = from + ((to - from) * i) / ribs;
    for (const [colour, off, wide] of [[stripe, 0.012, 0.06], ["rgba(255,250,235,.7)", -0.025, 0.035]]) {
      ctx.strokeStyle = colour;
      ctx.lineWidth = r * wide;
      ctx.beginPath(); ctx.moveTo(0, hinge); ctx.lineTo(...edge(a + off, r * 1.6)); ctx.stroke();
    }
  }
  ctx.strokeStyle = "rgba(150,80,40,.28)"; // bands of growth
  ctx.lineWidth = r * 0.05;
  for (const d of [0.55, 0.85, 1.1]) { ctx.beginPath(); ctx.arc(0, hinge, r * d, from, to); ctx.stroke(); }
  ctx.restore();
  trace();
  rim(ctx, r, "rgba(90,50,24,.45)");
}

// a snail shell seen from its coiled top
function snail(ctx, r, random, [light, base, dark, stripe]) {
  outline(ctx, [[r * 0.95, -r * 0.1], [r * 0.6, -r * 0.7], [0, -r * 0.85], [-r * 0.66, -r * 0.55], [-r * 0.85, 0], [-r * 0.55, r * 0.62],
    [r * 0.05, r * 0.78], [r * 0.45, r * 0.66], [r * 0.9, r * 0.78], [r * 1.02, r * 0.45]]);
  body(ctx, r, light, base, dark);
  rim(ctx, r, "rgba(70,40,18,.45)");
  ctx.save();
  ctx.clip();
  ctx.lineCap = "round";
  const coil = (turns) => {
    ctx.beginPath();
    for (let t = 0; t <= turns; t += 0.1) {
      const d = r * 0.045 * Math.exp(t * 0.19);
      ctx[t ? "lineTo" : "moveTo"](Math.cos(t) * d - r * 0.08, Math.sin(t) * d - r * 0.06);
    }
  };
  coil(16); ctx.strokeStyle = "rgba(90,45,20,.65)"; ctx.lineWidth = r * 0.06; ctx.stroke();
  for (let i = 0; i < 26; i++) { // stripes across the whorls
    const a = (i / 26) * TAU + random() * 0.1;
    ctx.strokeStyle = stripe;
    ctx.lineWidth = r * (0.025 + random() * 0.04);
    ctx.beginPath(); ctx.moveTo(Math.cos(a) * r * 0.38, Math.sin(a) * r * 0.38);
    ctx.quadraticCurveTo(Math.cos(a + 0.25) * r * 0.72, Math.sin(a + 0.25) * r * 0.72, Math.cos(a + 0.4) * r * 1.2, Math.sin(a + 0.4) * r * 1.2); ctx.stroke();
  }
  ctx.restore();
}

// in the order they appear: [painter, colours (light, base, dark, markings), size]
export const SHELLS = [
  [starfish, ["#ff8a52", "#d6401f", "#7d1c0a", "#ffd9bd"], 1.35],
  [conch, ["#fbe3bd", "#d59a5c", "#7c4a24", "rgba(150,78,34,.7)"], 1],
  [scallop, ["#fff0dd", "#eab592", "#a8664a", "rgba(168,88,58,.65)"], 0.82],
  [snail, ["#fdf0da", "#cfa77e", "#755238", "rgba(120,70,44,.55)"], 0.8],
  [conch, ["#fff7ea", "#e2c7a8", "#8d6f57", "rgba(140,96,72,.6)"], 0.72],
  [starfish, ["#ffc766", "#e68a1e", "#8a4a06", "#fff0cc"], 0.9],
  [scallop, ["#fff6ea", "#e8cfa6", "#9d7d52", "rgba(150,108,62,.6)"], 0.7],
  [snail, ["#f7ded0", "#bf8a72", "#684035", "rgba(100,52,40,.55)"], 0.62],
  [conch, ["#f3d8c8", "#c07f6a", "#683a30", "rgba(110,50,40,.65)"], 0.6],
  [scallop, ["#fde2e0", "#e59d9a", "#9c5254", "rgba(150,66,70,.6)"], 0.62],
];
