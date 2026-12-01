import { rand } from "../utils/math.js";
import { pondScale } from "../utils/scale.js";
import { paintSand } from "./sand.js";

// Pond floor, as in koi-pond.html: teal water that darkens outward, pebbles and a vignette,
// with patches of sand.
// It never moves, so it is painted only when the window changes size.
const WATER = ["#1F7276", "#0F4C53", "#05262C"]; // centre -> edge

export function initFloor(canvas) {
  const ctx = canvas.getContext("2d");

  function paint() {
    const W = canvas.clientWidth, H = canvas.clientHeight;
    const dpr = Math.min(2.5, window.devicePixelRatio || 1);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const reach = Math.hypot(W, H);

    const g = ctx.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, reach / 1.6);
    [0, 0.55, 1].forEach((stop, i) => g.addColorStop(stop, WATER[i]));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    const unit = pondScale(W, H);
    paintSand(ctx, W, H, unit);
    const pebbles = Math.floor((W * H) / (2500 * unit * unit));
    for (let i = 0; i < pebbles; i++) {
      const r = rand(1.5, 7) * unit;
      ctx.fillStyle = Math.random() < 0.5 ? `rgba(0,15,18,${rand(0.08, 0.2)})` : `rgba(160,200,190,${rand(0.03, 0.07)})`;
      ctx.beginPath();
      ctx.ellipse(Math.random() * W, Math.random() * H, r, r * rand(0.6, 1), rand(0, Math.PI * 2), 0, Math.PI * 2);
      ctx.fill();
    }

    const v = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.3, W / 2, H / 2, reach / 1.7);
    v.addColorStop(0, "rgba(0,0,0,0)");
    v.addColorStop(1, "rgba(0,0,0,.45)");
    ctx.fillStyle = v;
    ctx.fillRect(0, 0, W, H);
  }

  paint();
  // painting the sand takes a moment, so wait until the size stops changing
  let waiting = 0;
  window.addEventListener("resize", () => { clearTimeout(waiting); waiting = setTimeout(paint, 150); });
}
