import { rand, TAU } from "../utils/math.js";
import { smoothClosed } from "../utils/canvas.js";

// A few grainy, uneven pellets painted once and reused.
export function paintPellets() {
  return Array.from({ length: 4 }, () => {
    const c = document.createElement("canvas");
    c.width = c.height = 48;
    const ctx = c.getContext("2d");
    const edge = Array.from({ length: 9 }, (_, i) => {
      const a = (i / 9) * TAU, r = rand(16, 21);
      return { x: 24 + Math.cos(a) * r, y: 24 + Math.sin(a) * r };
    });
    const g = ctx.createRadialGradient(18, 17, 1, 24, 24, 23);
    g.addColorStop(0, "#D9A65C");
    g.addColorStop(0.55, "#A56A2C");
    g.addColorStop(1, "#5A3314");
    ctx.fillStyle = g;
    ctx.beginPath(); smoothClosed(ctx, edge); ctx.fill();
    ctx.save();
    ctx.clip();
    for (let i = 0; i < 60; i++) {
      ctx.fillStyle = i % 3 ? "rgba(70,38,12,.45)" : "rgba(240,200,130,.5)";
      ctx.beginPath(); ctx.arc(rand(6, 42), rand(6, 42), rand(0.7, 2.4), 0, TAU); ctx.fill();
    }
    ctx.restore();
    ctx.fillStyle = "rgba(255,240,210,.7)"; // wet highlight
    ctx.beginPath(); ctx.ellipse(18, 16, 5, 3, -0.7, 0, TAU); ctx.fill();
    return c;
  });
}
