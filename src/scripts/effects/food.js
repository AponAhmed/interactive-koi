import { rand, clamp, TAU } from "../utils/math.js";
import { reducedMotion } from "../utils/motion.js";
import { mouthOf } from "../fish/spine.js";
import { paintPellets } from "./pellets.js";

const PER_TAP = 6;
const LIFE = 14;        // seconds before uneaten food disappears
const PULL_TIME = 0.24; // seconds for a pellet to be sucked in

export function createFood(view, bubbles) {
  const art = paintPellets();
  let list = [];

  // one tap scatters a handful of pellets
  function scatter(x, y, count = PER_TAP) {
    const small = view.small;
    for (let i = 0; i < count; i++) {
      const a = rand(0, TAU), d = rand(4, 30) * small, v = rand(8, 28) * small;
      list.push({
        x: x + Math.cos(a) * d, y: y + Math.sin(a) * d,
        vx: Math.cos(a) * v, vy: Math.sin(a) * v,
        r: rand(3.2, 4.6) * small, bob: rand(0, TAU), age: 0,
        art: art[i % art.length], rot: rand(0, TAU), spin: rand(-1.2, 1.2),
        taker: null, pull: 0,
      });
    }
  }

  function update(dt, school, slow) {
    const drag = Math.pow(0.16, dt); // pellets drift apart, then settle
    for (const p of list) {
      p.age += dt;
      if (p.taker) { // sucked into the mouth
        const m = mouthOf(p.taker), k = Math.min(1, dt * 16);
        p.pull += dt;
        p.x += (m.x - p.x) * k; p.y += (m.y - p.y) * k;
        p.rot += 14 * dt;
        if (p.pull >= PULL_TIME && !slow) bubbles.burst(m.x, m.y, p.taker.width);
        continue;
      }
      // the suction of a feeding fish tugs at pellets close by
      for (const f of school) {
        if (!f.open) continue;
        const m = mouthOf(f), dx = m.x - p.x, dy = m.y - p.y, d = Math.hypot(dx, dy), range = f.width * 3;
        if (d >= range || d < 1) continue;
        const tug = 110 * f.open * (1 - d / range) * dt;
        p.vx += (dx / d) * tug; p.vy += (dy / d) * tug;
      }
      p.x += p.vx * dt; p.y += p.vy * dt;
      p.vx *= drag; p.vy *= drag;
      p.rot += p.spin * dt; p.spin *= drag;
    }
    list = list.filter((p) => (p.taker ? p.pull < PULL_TIME : p.age < LIFE));
  }

  function drawPellet(ctx, p) {
    // uneaten pellets fade over the last 2 s; swallowed ones shrink into the mouth
    const gone = p.taker ? Math.min(1, p.pull / PULL_TIME) : 0;
    const r = p.r * (1 - 0.75 * gone), small = view.small;
    ctx.globalAlpha = p.taker ? 1 - gone * gone : clamp((LIFE - p.age) / 2, 0, 1);
    if (!p.taker) {
      ctx.fillStyle = "rgba(0,10,12,.35)";
      ctx.beginPath(); ctx.arc(p.x + 3 * small, p.y + 5 * small, r, 0, TAU); ctx.fill();
    }
    const bob = reducedMotion.matches || p.taker ? 0 : Math.sin(p.age * 3 + p.bob) * 0.7;
    ctx.save();
    ctx.translate(p.x, p.y + bob);
    ctx.rotate(p.rot);
    ctx.drawImage(p.art, -r * 1.2, -r * 1.2, r * 2.4, r * 2.4);
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  return {
    get list() { return list; },
    scatter, update,
    draw(ctx) { for (const p of list) drawPellet(ctx, p); },
  };
}
