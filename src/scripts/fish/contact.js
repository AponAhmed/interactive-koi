import { at } from "./spine.js";

// Koi bodies can brush past each other but not pass through: ease overlapping pairs apart.
export function separate(school, dt) {
  for (let i = 0; i < school.length; i++) {
    for (let j = i + 1; j < school.length; j++) {
      const a = school[i], b = school[j], reach = (a.width + b.width) * 0.95;
      if (Math.hypot(a.pts[7].x - b.pts[7].x, a.pts[7].y - b.pts[7].y) > (a.len + b.len) * 0.6) continue;
      // average over every overlapping point, so the push direction doesn't jump about
      let deep = 0, sx = 0, sy = 0;
      for (let m = 0; m <= 12; m += 2) {
        for (let n = 0; n <= 12; n += 2) {
          const dx = b.pts[n].x - a.pts[m].x, dy = b.pts[n].y - a.pts[m].y, d = Math.hypot(dx, dy);
          if (d >= reach || d < 0.01) continue;
          deep = Math.max(deep, reach - d);
          sx += (dx / d) * (reach - d); sy += (dy / d) * (reach - d);
        }
      }
      const sum = Math.hypot(sx, sy);
      if (sum < 0.01) continue;
      const nx = sx / sum, ny = sy / sum;
      // never faster than a slow swim, so nobody is flicked aside
      const push = Math.min(deep * dt * 8, Math.min(a.len, b.len) * 0.6 * dt);
      const share = b.len / (a.len + b.len); // the smaller fish gives way more
      for (const p of a.pts) { p.x -= nx * push * share; p.y -= ny * push * share; }
      for (const p of b.pts) { p.x += nx * push * (1 - share); p.y += ny * push * (1 - share); }
    }
  }
}

// is the point on this fish's body?
export function touches(f, x, y) {
  for (let t = 0; t <= 1; t += 0.08) {
    const s = at(f, t);
    if (Math.hypot(s.x - x, s.y - y) < Math.max(18, s.w * 1.3)) return true;
  }
  return false;
}
