import { rand, clamp, wrap, smooth, TAU } from "../utils/math.js";
import { N, GULP_TIME } from "./constants.js";

// One time step for one fish: pick a goal, steer, swim and bend the spine.
// Returns the pellet it struck at, if any.
export function update(f, dt, W, H, school, food, slow) {
  const head = f.pts[0];
  let goal = null, nd = Infinity;
  if (f.gulp) {
    f.gulp.t += dt;
    const k = f.gulp.t / GULP_TIME;
    f.open = k < 1 ? Math.min(smooth(0, 0.2, k), 1 - smooth(0.45, 1, k)) : 0;
    if (k >= 1) f.gulp = null;
  }
  if (f.flee && (f.flee.t -= dt) <= 0) f.flee = null;
  // a fish that is swallowing or fleeing doesn't look for food
  for (const p of f.gulp || f.flee ? [] : food) {
    if (p.taker) continue;
    const d = Math.hypot(p.x - head.x, p.y - head.y);
    if (d < nd) { nd = d; goal = p; }
  }
  let tx, ty;
  if (goal) { tx = goal.x; ty = goal.y; }
  else if (f.flee) { // straight away from the scare
    tx = head.x * 2 - f.flee.x; ty = head.y * 2 - f.flee.y;
  } else if (f.gulp) { // coast on while swallowing
    tx = head.x + Math.cos(f.heading) * f.len; ty = head.y + Math.sin(f.heading) * f.len;
  } else if (f.away) { // off the screen, to look elsewhere
    tx = f.away.x; ty = f.away.y;
  } else {
    f.wanderT -= dt;
    if (f.wanderT <= 0 || Math.hypot(f.wander.x - head.x, f.wander.y - head.y) < f.len * 0.3) {
      f.wander = { x: rand(W * 0.12, W * 0.88), y: rand(H * 0.12, H * 0.88) };
      f.wanderT = rand(5, 11);
    }
    tx = f.wander.x; ty = f.wander.y;
  }
  let desired = Math.atan2(ty - head.y, tx - head.x);

  // Watch for other koi: pick a side to pass the nearest one on, and slow if it is in the way.
  let brake = 1, crowd = 0;
  if (!f.flee) {
    const px = head.x + Math.cos(f.heading) * f.len * 0.22, py = head.y + Math.sin(f.heading) * f.len * 0.22;
    let near = null;
    for (const o of school) {
      if (o === f) continue;
      const reach = (f.width + o.width) * 1.1, sight = reach + f.len * 0.3;
      for (let i = 0; i < N; i += 2) {
        const p = o.pts[i];
        const close = (sight - Math.min(Math.hypot(p.x - px, p.y - py), Math.hypot(p.x - head.x, p.y - head.y))) / (sight - reach * 0.5);
        if (close > crowd) { crowd = Math.min(1, close); near = p; }
      }
    }
    const bearing = near ? wrap(Math.atan2(near.y - head.y, near.x - head.x) - f.heading) : Math.PI;
    // the longer a fish has been after food, the less it gives way
    f.chase = goal ? (f.chase || 0) + dt : 0;
    const care = goal ? Math.max(0.05, 0.55 - f.chase * 0.12) : 1;
    if (Math.cos(bearing) > -0.1) { // ignore whatever is behind
      // stick with the chosen side until clear, so the fish doesn't waver
      if (!f.dodge) f.dodge = bearing >= 0 ? -1 : 1;
      desired = wrap(desired + wrap(f.heading + f.dodge * 1.5 - desired) * Math.min(1, crowd * 1.4) * care);
      brake = 1 - (goal ? care : 0.85) * clamp(crowd * 1.7 * Math.max(0, Math.cos(bearing)), 0, 1);
      crowd *= care;
    } else {
      if (!near) f.dodge = 0;
      crowd = 0;
    }
  }
  // turn back from the edges, unless it means to leave
  const m = f.len * 0.3, leaving = !!f.away && !goal && !f.flee;
  const over = leaving ? 0 : Math.max(m - head.x, head.x - (W - m), m - head.y, head.y - (H - m), 0);
  if (over > 0) {
    const c = Math.atan2(H / 2 - head.y, W / 2 - head.x);
    desired = wrap(desired + wrap(c - desired) * clamp(0.4 + over / m, 0, 1));
  }

  const diff = wrap(desired - f.heading);
  const maxTurn = f.flee ? 5.5 : goal ? 2.6 : 0.85 + (over > 0 ? 1 : 0) + crowd * 1.4;
  const tv = clamp(diff * (f.flee ? 6 : goal ? 3 : 1.2 + crowd * 1.5), -maxTurn, maxTurn);
  f.turnVel += (tv - f.turnVel) * Math.min(1, dt * (f.flee ? 10 : 3));
  f.heading = wrap(f.heading + f.turnVel * dt);

  const facing = (1 + Math.cos(diff)) / 2;
  // rush in from far away, then ease up to take the pellet gently
  const vigour = 0.5 + 0.5 * f.energy; // even a tired fish can still dart away or go for food
  const want = f.flee ? (f.base + f.len * 1.4 * (f.flee.t / f.flee.time)) * vigour
    : goal ? f.len * (0.2 + 0.9 * clamp(nd / (f.len * 1.1), 0, 1)) * (0.35 + 0.65 * facing)
    : leaving ? (Math.hypot(tx - head.x, ty - head.y) < f.len * 0.3 ? 0 : f.base) // wait once out of sight
    : over > f.len * 0.5 ? f.base * 2.4 // hurrying back from outside
    : f.base * f.energy * (f.gulp ? 0.55 : 1);
  f.speed += (want * brake * (slow ? 0.5 : 1) - f.speed) * Math.min(1, dt * (f.flee ? 9 : brake < 0.9 ? 3.5 : goal ? 2.5 : 0.8));
  const sf = f.speed / f.base;
  f.phase += dt * (2.2 + sf * 1.8) * vigour; // the tail beats slower too

  head.x += Math.cos(f.heading) * f.speed * dt;
  head.y += Math.sin(f.heading) * f.speed * dt;

  // follow-the-leader spine with a bend limit so the body curves smoothly
  let prev = f.heading;
  for (let i = 1; i < N; i++) {
    const a = f.pts[i - 1], b = f.pts[i];
    let ang = Math.atan2(a.y - b.y, a.x - b.x);
    const d = wrap(ang - prev), lim = 0.2;
    if (d > lim) ang = prev + lim; else if (d < -lim) ang = prev - lim;
    b.x = a.x - Math.cos(ang) * f.seg;
    b.y = a.y - Math.sin(ang) * f.seg;
    prev = ang;
  }

  // swimming undulation, stronger toward the tail
  const amp = f.len * 0.03 * clamp(0.6 + 0.4 * sf, 0.6, 1.6);
  for (let i = 0; i < N; i++) {
    const t = i / (N - 1);
    const a = i === 0 ? f.pts[0] : f.pts[i - 1], b = i === 0 ? f.pts[1] : f.pts[i];
    const ang = Math.atan2(a.y - b.y, a.x - b.x);
    const off = Math.sin(f.phase - t * TAU * 0.85) * amp * (0.08 + 0.92 * t * t);
    f.rp[i].x = f.pts[i].x - Math.sin(ang) * off;
    f.rp[i].y = f.pts[i].y + Math.cos(ang) * off;
  }
  for (let i = 0; i < N; i++) {
    const a = f.rp[Math.max(0, i - 1)], b = f.rp[Math.min(N - 1, i + 1)];
    f.ang[i] = Math.atan2(a.y - b.y, a.x - b.x);
  }

  // strike once the pellet is right in front of the mouth
  if (goal && (nd < f.width * 0.65 || (nd < f.width * 1.35 && Math.abs(diff) < 0.8))) {
    goal.taker = f; goal.pull = 0;
    f.gulp = { t: 0 };
    return goal;
  }
  return null;
}
