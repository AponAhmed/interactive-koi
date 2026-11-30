import { TAU } from "../utils/math.js";

export function createRipples(view) {
  let list = [];
  return {
    get count() { return list.length; },
    // delay: seconds to wait before the ring appears
    add(x, y, max = 110, strength = 1, delay = 0) {
      list.push({ x, y, age: -delay, life: 0.6 + max / 80, max: max * view.small, strength });
    },
    update(dt) {
      for (const r of list) r.age += dt;
      list = list.filter((r) => r.age < r.life);
    },
    // a light ring with a dark one just inside it
    draw(ctx, slow) {
      const small = view.small;
      for (const r of list) {
        if (r.age <= 0 || (slow && r.strength < 1)) continue;
        const k = r.age / r.life;
        const rad = r.max * (1 - Math.pow(1 - k, 1.8));
        ctx.lineWidth = (1.8 * (1 - k) + 0.4) * small;
        ctx.strokeStyle = `rgba(220,245,240,${0.65 * (1 - k) * r.strength})`;
        ctx.beginPath(); ctx.arc(r.x, r.y, rad, 0, TAU); ctx.stroke();
        if (rad > 8) {
          ctx.strokeStyle = `rgba(0,30,35,${0.3 * (1 - k) * r.strength})`;
          ctx.beginPath(); ctx.arc(r.x, r.y, rad - 3 * small, 0, TAU); ctx.stroke();
        }
      }
    },
  };
}
