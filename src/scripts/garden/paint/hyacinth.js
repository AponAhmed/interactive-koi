import { rand, pick, TAU } from "../../utils/math.js";
import { MARGIN } from "../layout.js";
import { sprite } from "../sprite.js";
import { paintPetal } from "./parts.js";

// One leaf: a swollen stalk leading out to a broad, glossy, rounded blade.
function paintHyacinthLeaf(ctx, angle, reach) {
  const blade = reach * rand(0.56, 0.66), start = reach - blade, wide = blade * rand(0.46, 0.56);
  ctx.save();
  ctx.rotate(angle);
  ctx.shadowColor = "rgba(5,25,5,.4)";
  ctx.shadowBlur = 6;

  const stalk = ctx.createLinearGradient(0, -reach * 0.1, 0, reach * 0.1);
  stalk.addColorStop(0, "#9DBB4A");
  stalk.addColorStop(1, "#4F7424");
  ctx.fillStyle = stalk;
  ctx.beginPath(); ctx.ellipse(start * 0.72, 0, start * 0.75, reach * rand(0.075, 0.1), 0, 0, TAU); ctx.fill();

  const g = ctx.createRadialGradient(start + blade * 0.4, -wide * 0.35, 0, start + blade * 0.5, 0, blade * 0.75);
  g.addColorStop(0, pick(["#9CCB45", "#8DC03C", "#A9D152"]));
  g.addColorStop(0.6, "#4F8A24");
  g.addColorStop(1, "#2F5E18");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(start, 0);
  ctx.bezierCurveTo(start + blade * 0.05, -wide * 1.25, reach * 0.98, -wide * 1.15, reach, 0);
  ctx.bezierCurveTo(reach * 0.98, wide * 1.15, start + blade * 0.05, wide * 1.25, start, 0);
  ctx.fill();
  ctx.shadowColor = "transparent";

  // veins run from the base to the tip, following the outline
  ctx.strokeStyle = "rgba(215,240,150,.32)";
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  for (const s of [-0.95, -0.6, -0.28, 0.28, 0.6, 0.95]) {
    ctx.moveTo(start + 1, 0);
    ctx.bezierCurveTo(start + blade * 0.2, s * wide, reach - blade * 0.2, s * wide, reach - 2, 0);
  }
  ctx.stroke();
  ctx.fillStyle = "rgba(245,255,220,.2)"; // gloss
  ctx.beginPath(); ctx.ellipse(start + blade * 0.45, -wide * 0.38, blade * 0.22, wide * 0.18, -0.15, 0, TAU); ctx.fill();
  ctx.restore();
}

// A small spike of lilac flowers; each has one upper petal marked blue and yellow.
function paintHyacinthBloom(ctx, r) {
  const spots = [[0, 0.3], [-0.2, 0.12], [0.22, 0.1], [-0.05, -0.08], [0.18, -0.22], [-0.22, -0.2], [0, -0.34]];
  for (const [sx, sy] of spots) {
    ctx.save();
    ctx.translate(sx * r, sy * r);
    ctx.rotate(rand(-0.25, 0.25));
    const len = r * rand(0.22, 0.27);
    for (let i = 0; i < 6; i++) {
      paintPetal(ctx, -Math.PI / 2 + (i / 6) * TAU, i ? len : len * 1.15, len * 0.34, "#D9CCF5", "#9C84D6");
    }
    ctx.fillStyle = "#5B52B4";
    ctx.beginPath(); ctx.ellipse(0, -len * 0.55, len * 0.17, len * 0.3, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = "#F9D648";
    ctx.beginPath(); ctx.arc(0, -len * 0.55, len * 0.1, 0, TAU); ctx.fill();
    ctx.restore();
  }
}

export function paintHyacinth(r, flower, dpr) {
  const size = Math.ceil((r + MARGIN) * 2);
  return sprite(size, size, dpr, (ctx) => {
    ctx.translate(size / 2, size / 2);
    // trailing roots, seen through the water
    ctx.strokeStyle = "rgba(55,30,55,.5)";
    ctx.lineWidth = 0.8;
    const tail = rand(0, TAU);
    for (let i = 0; i < 70; i++) {
      const a = tail + rand(-0.9, 0.9), len = r * rand(0.55, 1.05), bend = rand(-0.35, 0.35);
      ctx.beginPath(); ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(Math.cos(a + bend) * len * 0.6, Math.sin(a + bend) * len * 0.6, Math.cos(a) * len, Math.sin(a) * len);
      ctx.stroke();
    }
    // two rings of leaves: long outer ones, then shorter ones on top
    for (const [count, scale, turn] of [[7, 1, 0], [5, 0.7, 0.5]]) {
      for (let i = 0; i < count; i++) {
        paintHyacinthLeaf(ctx, turn + (i / count) * TAU + rand(-0.25, 0.25), r * scale * rand(0.82, 1));
      }
    }
    if (flower) paintHyacinthBloom(ctx, r * 0.9);
  });
}
