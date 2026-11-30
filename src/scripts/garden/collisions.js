import { rand } from "../utils/math.js";

// Floating plants knock into each other and nudge the lily pads. `g` is the shared garden state.

// where a pad is right now: its group drifts, and can be shoved
export const padAt = (g, p) => ({
  x: p.group.x * g.W + p.dx + p.group.ox + Math.sin(g.time * 0.11 + p.phase) * 22,
  y: p.group.y * g.H + p.dy + p.group.oy + Math.cos(g.time * 0.08 + p.phase) * 16,
});

// onBump(strength 0..1) is called when floating plants knock into something
export function collide(g, dt, onBump) {
  const knock = (speed) => { if (speed > 25 && onBump) onBump(Math.min(1, speed / 160)); };
  // shoved pad groups spring back home
  for (const c of g.groups) {
    c.vx += (-c.ox * 2.5 - c.vx * 2.2) * dt; c.vy += (-c.oy * 2.5 - c.vy * 2.2) * dt;
    c.ox += c.vx * dt; c.oy += c.vy * dt;
  }
  // hyacinth against hyacinth: push apart and trade speed
  for (let i = 0; i < g.floats.length; i++) {
    for (let j = i + 1; j < g.floats.length; j++) {
      const a = g.floats[i], b = g.floats[j];
      if (a.held && b.held) continue;
      const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1;
      const overlap = (a.r + b.r) * 0.85 - d;
      if (overlap <= 0) continue;
      const nx = dx / d, ny = dy / d;
      const share = a.held ? 0 : b.held ? 1 : 0.5; // a held plant doesn't give way
      a.x -= nx * overlap * share; a.y -= ny * overlap * share;
      b.x += nx * overlap * (1 - share); b.y += ny * overlap * (1 - share);
      const closing = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
      if (closing <= 0) continue;
      const hit = closing * 1.4;
      a.vx -= nx * hit * share; a.vy -= ny * hit * share;
      b.vx += nx * hit * (1 - share); b.vy += ny * hit * (1 - share);
      a.spin += rand(-0.2, 0.2); b.spin += rand(-0.2, 0.2);
      knock(closing);
    }
  }
  // hyacinth against lily pad: both give way, the heavy pad group less
  for (const f of g.floats) {
    for (const p of g.pads) {
      const at = padAt(g, p), dx = f.x - at.x, dy = f.y - at.y, d = Math.hypot(dx, dy) || 1;
      const overlap = f.r * 0.85 + p.r * 0.95 - d;
      if (overlap <= 0) continue;
      const nx = dx / d, ny = dy / d, c = p.group;
      const share = f.held ? 1 : 0.3; // part of the overlap taken by the pads
      c.ox -= nx * overlap * share; c.oy -= ny * overlap * share;
      f.x += nx * overlap * (1 - share); f.y += ny * overlap * (1 - share);
      const closing = -((f.vx - c.vx) * nx + (f.vy - c.vy) * ny);
      if (closing <= 0) continue;
      if (!f.held) { f.vx += nx * closing * 1.2; f.vy += ny * closing * 1.2; }
      c.vx -= nx * closing * 0.2; c.vy -= ny * closing * 0.2;
      knock(closing);
    }
  }
}
