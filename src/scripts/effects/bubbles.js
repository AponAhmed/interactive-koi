import { rand, TAU } from "../utils/math.js";

export function createBubbles(view) {
  let list = [];
  return {
    get count() { return list.length; },
    // air let out after a swallow, or by a startled fish
    burst(x, y, size) {
      const small = view.small;
      for (let i = 0; i < 4; i++) {
        const a = rand(0, TAU), v = rand(6, 22) * small;
        list.push({
          x: x + Math.cos(a) * size * 0.3, y: y + Math.sin(a) * size * 0.3,
          vx: Math.cos(a) * v, vy: Math.sin(a) * v,
          r: rand(1.2, 3.2) * small, age: -rand(0, 0.3), life: rand(0.5, 1.2),
        });
      }
    },
    update(dt) {
      const drag = Math.pow(0.16, dt);
      for (const b of list) {
        b.age += dt;
        if (b.age > 0) { b.x += b.vx * dt; b.y += b.vy * dt; b.vx *= drag; b.vy *= drag; }
      }
      list = list.filter((b) => b.age < b.life);
    },
    // a thin ring with a glint, swelling a little before it pops
    draw(ctx) {
      for (const b of list) {
        if (b.age <= 0) continue;
        const k = b.age / b.life, r = b.r * (0.7 + 0.5 * k);
        ctx.globalAlpha = 1 - k * k;
        ctx.fillStyle = "rgba(210,245,240,.16)";
        ctx.strokeStyle = "rgba(225,250,245,.75)";
        ctx.lineWidth = 0.8;
        ctx.beginPath(); ctx.arc(b.x, b.y, r, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "rgba(255,255,255,.9)";
        ctx.beginPath(); ctx.arc(b.x - r * 0.35, b.y - r * 0.35, r * 0.28, 0, TAU); ctx.fill();
      }
      ctx.globalAlpha = 1;
    },
  };
}
