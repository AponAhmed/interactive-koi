import { rand, pick, TAU } from "../../utils/math.js";

// Small pieces shared by the plants: petals, flowers, water drops and veins.

// A pointed petal from (0,0) along +x, pale at the base and deeper pink at the tip.
export function paintPetal(ctx, angle, len, wide, base, tip) {
  ctx.save();
  ctx.rotate(angle);
  const g = ctx.createLinearGradient(0, 0, len, 0);
  g.addColorStop(0, base);
  g.addColorStop(0.55, base);
  g.addColorStop(1, tip);
  ctx.fillStyle = g;
  ctx.shadowColor = "rgba(60,10,25,.35)";
  ctx.shadowBlur = 5;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(len * 0.25, -wide, len * 0.72, -wide * 0.85, len, 0);
  ctx.bezierCurveTo(len * 0.72, wide * 0.85, len * 0.25, wide, 0, 0);
  ctx.fill();
  ctx.shadowColor = "transparent";
  // creases
  ctx.strokeStyle = "rgba(190,70,115,.28)";
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  for (const s of [-0.32, 0, 0.32]) { ctx.moveTo(len * 0.15, 0); ctx.quadraticCurveTo(len * 0.55, s * wide, len * 0.9, s * wide * 0.2); }
  ctx.stroke();
  ctx.restore();
}

export function paintFlower(ctx, x, y, r) {
  ctx.save();
  ctx.translate(x, y);
  const rings = [ // count, length, width, base colour, tip colour
    [10, 1, 0.24, "#F8DCE4", "#D9628C"],
    [9, 0.8, 0.22, "#FCEAEF", "#E5809F"],
    [7, 0.6, 0.18, "#FFF5F6", "#EE9DB5"],
    [5, 0.42, 0.13, "#FFFBF6", "#F5BCCB"],
  ];
  rings.forEach(([count, len, wide, base, tip], k) => {
    const turn = k * 0.37 + rand(-0.1, 0.1);
    for (let i = 0; i < count; i++) {
      paintPetal(ctx, turn + (i / count) * TAU + rand(-0.09, 0.09), r * len * rand(0.9, 1.05), r * wide, base, tip);
    }
  });
  // stamens
  ctx.lineCap = "round";
  for (let i = 0; i < 38; i++) {
    const a = rand(0, TAU), d = r * rand(0.1, 0.24);
    const ex = Math.cos(a) * d, ey = Math.sin(a) * d;
    ctx.strokeStyle = "#E0A21C";
    ctx.lineWidth = Math.max(0.8, r * 0.02);
    ctx.beginPath(); ctx.moveTo(ex * 0.2, ey * 0.2); ctx.lineTo(ex, ey); ctx.stroke();
    ctx.fillStyle = pick(["#FFD94A", "#F7C32E", "#FFE98A"]);
    ctx.beginPath(); ctx.arc(ex, ey, Math.max(0.9, r * 0.025), 0, TAU); ctx.fill();
  }
  ctx.restore();
}

// A bead of water: dark on the far side, with a bright point toward the light.
export function paintDrop(ctx, x, y, r) {
  ctx.fillStyle = "rgba(10,30,5,.35)";
  ctx.beginPath(); ctx.arc(x + r * 0.35, y + r * 0.45, r, 0, TAU); ctx.fill();
  const g = ctx.createRadialGradient(x + r * 0.3, y + r * 0.35, 0, x, y, r);
  g.addColorStop(0, "rgba(220,250,180,.75)");
  g.addColorStop(1, "rgba(120,165,70,.35)");
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,.9)";
  ctx.beginPath(); ctx.arc(x - r * 0.35, y - r * 0.35, r * 0.25, 0, TAU); ctx.fill();
}

// A tapering, slightly curved vein from (x,y).
export function paintVein(ctx, x, y, angle, len, width, color) {
  const ex = x + Math.cos(angle) * len, ey = y + Math.sin(angle) * len;
  const bend = rand(-0.08, 0.08) * len, nx = -Math.sin(angle), ny = Math.cos(angle);
  const mx = (x + ex) / 2 + nx * bend, my = (y + ey) / 2 + ny * bend;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x + nx * width, y + ny * width);
  ctx.quadraticCurveTo(mx + nx * width * 0.5, my + ny * width * 0.5, ex, ey);
  ctx.quadraticCurveTo(mx - nx * width * 0.5, my - ny * width * 0.5, x - nx * width, y - ny * width);
  ctx.fill();
  return { x: (x + 2 * mx + ex) / 4, y: (y + 2 * my + ey) / 4 }; // halfway point
}
