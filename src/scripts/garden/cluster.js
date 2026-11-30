import { rand, TAU } from "../utils/math.js";

// Pack the pads of one group: each new one rests against an earlier one, barely overlapping.
export function cluster(radii) {
  const placed = [{ dx: 0, dy: 0, r: radii[0] }];
  for (const r of radii.slice(1)) {
    let best = null;
    for (let t = 0; t < 40; t++) {
      const by = placed[Math.floor(Math.random() * placed.length)];
      const a = rand(0, TAU), d = (by.r + r) * 0.9;
      const dx = by.dx + Math.cos(a) * d, dy = by.dy + Math.sin(a) * d;
      const clear = placed.every((p) => Math.hypot(p.dx - dx, p.dy - dy) >= (p.r + r) * 0.88);
      // of the free spots, keep the one closest to the middle so the group stays tight
      if (clear && (!best || Math.hypot(dx, dy) < Math.hypot(best.dx, best.dy))) best = { dx, dy, r };
    }
    if (best) placed.push(best);
  }
  return placed;
}
