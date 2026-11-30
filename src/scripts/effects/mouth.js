import { TAU } from "../utils/math.js";
import { mouthOf } from "../fish/spine.js";

// The round open mouth breaking the surface: pale lips around a dark throat.
export function drawMouth(ctx, f) {
  const m = mouthOf(f), r = f.width * 0.34 * f.open;
  if (r < 0.8) return;
  ctx.save();
  ctx.translate(m.x, m.y);
  ctx.rotate(m.ang);
  ctx.translate(-r * 0.9, 0);
  ctx.globalAlpha = 0.9 * Math.min(1, f.open * 1.6);
  const throat = ctx.createRadialGradient(r * 0.1, 0, 0, 0, 0, r);
  throat.addColorStop(0, "rgba(35,8,8,.95)");
  throat.addColorStop(0.6, "rgba(105,40,35,.9)");
  throat.addColorStop(1, "rgba(215,140,120,.85)");
  ctx.fillStyle = throat;
  ctx.beginPath(); ctx.ellipse(0, 0, r * 0.8, r, 0, 0, TAU); ctx.fill();
  ctx.lineWidth = Math.max(1, r * 0.3);
  ctx.strokeStyle = "rgba(244,205,185,.92)";
  ctx.stroke();
  ctx.lineWidth = Math.max(0.6, r * 0.12); // wet shine on the front lip
  ctx.strokeStyle = "rgba(255,255,255,.6)";
  ctx.beginPath(); ctx.ellipse(0, 0, r * 0.85, r * 1.05, 0, -0.9, 0.5); ctx.stroke();
  ctx.restore();
}
