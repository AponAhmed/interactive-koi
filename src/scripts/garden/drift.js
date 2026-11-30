import { rand } from "../utils/math.js";
import { GROUPS } from "./layout.js";

// How the hyacinths move on their own. `g` is the shared garden state.

// the pad groups and the hyacinths, as circles to steer around
export function obstacles(g) {
  return [
    ...GROUPS.map((c) => ({ x: c.x * g.W, y: c.y * g.H, r: 125 })),
    ...g.floats.map((f) => ({ x: f.x, y: f.y, r: f.r, self: f })),
  ];
}

// food hitting the water shoves nearby hyacinths away
export function push(g, px, py) {
  const x = px / g.zoom, y = py / g.zoom;
  for (const f of g.floats) {
    const dx = f.x - x, dy = f.y - y, d = Math.hypot(dx, dy) || 1, range = 240;
    if (d >= range) continue;
    const near = 1 - d / range;
    f.vx += (dx / d) * 70 * near; f.vy += (dy / d) * 70 * near;
    f.spin += rand(-0.25, 0.25) * near;
  }
}

export function drift(g, dt) {
  const around = obstacles(g);
  for (const f of g.floats) {
    if (f.held) continue;
    for (const o of around) {
      if (o.self === f) continue;
      const dx = f.x - o.x, dy = f.y - o.y, d = Math.hypot(dx, dy) || 1, near = o.r + f.r;
      if (d < near) { const a = 28 * (1 - d / near) * dt; f.vx += (dx / d) * a; f.vy += (dy / d) * a; }
    }
    // ease back to a lazy drifting speed, wandering a little
    const speed = Math.hypot(f.vx, f.vy) || 1;
    const ease = 1 + ((9 - speed) / speed) * Math.min(1, dt * 0.9);
    const turn = rand(-0.5, 0.5) * dt, c = Math.cos(turn), s = Math.sin(turn);
    [f.vx, f.vy] = [(f.vx * c - f.vy * s) * ease, (f.vx * s + f.vy * c) * ease];
    f.x += f.vx * dt; f.y += f.vy * dt;
    f.spin += (Math.sign(f.spin || 1) * 0.03 - f.spin) * Math.min(1, dt * 0.5);
    f.rot += f.spin * dt;
    const m = f.art.w / 2; // leave one side, return on the other
    if (f.x < -m) f.x = g.W + m; else if (f.x > g.W + m) f.x = -m;
    if (f.y < -m) f.y = g.H + m; else if (f.y > g.H + m) f.y = -m;
  }
}
