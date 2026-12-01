// How a turtle moves: strokes with diagonal pairs of legs, glides between spells of paddling,
// wanders slowly, and now and then rises to the surface for a breath.
import { rand, clamp, wrap, smooth, TAU } from "../utils/math.js";

const POWER = 0.4;      // share of a stroke spent pushing back; the rest brings the foot forward
const FLEE_TIME = 2.2;  // seconds of hurrying after a tap
const RISE = 2.2;       // seconds to float up, and to sink again
const BREATHE = 1.8;    // seconds with the nose out of the water

export function makeTurtle(W, H, len, kind) {
  const x = rand(W * 0.2, W * 0.8), y = rand(H * 0.2, H * 0.8);
  return {
    x, y, len, kind,
    heading: rand(-Math.PI, Math.PI), turn: 0, speed: len * 0.2,
    phase: rand(0, 1), effort: 1, time: rand(0, 20),
    paddling: true, spell: rand(4, 9),
    goal: { x: W / 2, y: H / 2 }, goalT: 0,
    flee: 0, from: null,
    breath: rand(12, 30), rising: null, lift: 0, // lift: 0 deep down, 1 at the surface
  };
}

// 0 with the foot forward, 1 with it pushed right back
const sweep = (p) => (p < POWER ? smooth(0, 1, p / POWER) : 1 - smooth(0, 1, (p - POWER) / (1 - POWER)));
// the push a pair of legs gives, strongest mid-stroke
const push = (p) => (p < POWER ? Math.sin((p / POWER) * Math.PI) : 0);
const mix = (a, b, t) => a + (b - a) * t;
const deg = Math.PI / 180;

export function pose(t) {
  const legs = [0, 1, 2, 3].map((i) => {
    const front = i < 2;
    // front right moves with hind left, front left with hind right
    const p = (t.phase + (i === 0 || i === 3 ? 0 : 0.5)) % 1;
    // the legs on the outside of a turn work harder
    const side = i % 2 ? -1 : 1, work = clamp(t.effort * (1 - side * t.turn * 0.8), 0, 1.15);
    const stroke = front ? mix(32, 128, sweep(p)) : mix(108, 168, sweep(p));
    const resting = front ? 72 : 138;
    return {
      angle: mix(resting, stroke, work) * deg + Math.sin(t.time * 1.3 + i * 2) * 0.04,
      spread: p < POWER ? 1 : 1 - 0.38 * Math.sin(((p - POWER) / (1 - POWER)) * Math.PI) * Math.min(1, work),
    };
  });
  return {
    legs,
    head: Math.sin(t.time * 0.7) * 0.09 + clamp(t.turn * 0.45, -0.3, 0.3),
    neck: Math.sin(t.time * 0.45) * 2.5 - (t.flee > 0 ? 7 : 0) + t.lift * 4,
    tail: Math.sin(t.time * 2.1) * 0.14 - clamp(t.turn * 0.5, -0.3, 0.3),
  };
}

export function startle(t, x, y) {
  t.flee = FLEE_TIME;
  t.from = { x, y };
  t.paddling = true;
  t.rising = null;
}

// One time step. Calls onSurface once as the nose breaks the water.
export function swim(t, dt, W, H, others, slow, onSurface) {
  t.time += dt;
  t.flee = Math.max(0, t.flee - dt);

  // spells of paddling and gliding
  if (t.flee === 0 && (t.spell -= dt) <= 0) {
    t.paddling = !t.paddling;
    t.spell = t.paddling ? rand(5, 11) : rand(1.5, 4);
  }

  // coming up for air
  if (!t.rising && t.flee === 0 && (t.breath -= dt) <= 0) t.rising = { t: 0, breathed: false };
  let lift = 0;
  if (t.rising) {
    const r = t.rising;
    r.t += dt;
    lift = Math.min(smooth(0, RISE, r.t), 1 - smooth(RISE + BREATHE, RISE * 2 + BREATHE, r.t));
    if (!r.breathed && r.t >= RISE) { r.breathed = true; onSurface?.(t); }
    if (r.t >= RISE * 2 + BREATHE) { t.rising = null; t.breath = rand(18, 40); }
  }
  t.lift += (lift - t.lift) * Math.min(1, dt * 5);
  const hovering = t.rising && t.rising.t > RISE * 0.7 && t.rising.t < RISE + BREATHE;

  // where to go
  t.goalT -= dt;
  if (t.goalT <= 0 || Math.hypot(t.goal.x - t.x, t.goal.y - t.y) < t.len * 0.7) {
    t.goal = { x: rand(W * 0.1, W * 0.9), y: rand(H * 0.12, H * 0.88) };
    t.goalT = rand(9, 18);
  }
  let desired = t.flee > 0
    ? Math.atan2(t.y - t.from.y, t.x - t.from.x)
    : Math.atan2(t.goal.y - t.y, t.goal.x - t.x);
  for (const o of others) { // steer clear of each other
    if (o === t) continue;
    const dx = t.x - o.x, dy = t.y - o.y, d = Math.hypot(dx, dy) || 1, room = (t.len + o.len) * 0.6;
    if (d >= room) continue;
    const near = 1 - d / room;
    desired = wrap(desired + wrap(Math.atan2(dy, dx) - desired) * Math.min(1, near * 2));
    t.x += (dx / d) * near * t.len * 0.5 * dt; t.y += (dy / d) * near * t.len * 0.5 * dt;
  }
  const m = t.len * 0.5, over = Math.max(m - t.x, t.x - (W - m), m - t.y, t.y - (H - m), 0);
  if (over > 0) desired = wrap(desired + wrap(Math.atan2(H / 2 - t.y, W / 2 - t.x) - desired) * clamp(0.4 + over / m, 0, 1));

  const hurry = t.flee > 0 ? t.flee / FLEE_TIME : 0;
  const maxTurn = 0.5 + hurry * 2 + (over > 0 ? 0.4 : 0);
  const want = clamp(wrap(desired - t.heading) * (0.7 + hurry * 3), -maxTurn, maxTurn);
  t.turn += (want - t.turn) * Math.min(1, dt * (hurry ? 5 : 1.6));
  t.heading = wrap(t.heading + t.turn * dt * (slow ? 0.5 : 1));

  // legs, and the surge each stroke gives
  const effort = hurry ? 1.15 : hovering ? 0.3 : t.paddling ? 1 : 0.08;
  t.effort += (effort - t.effort) * Math.min(1, dt * 2);
  t.phase = (t.phase + dt * (0.55 + hurry * 0.95) * (0.35 + 0.65 * Math.min(1, t.effort)) * (slow ? 0.6 : 1)) % 1;
  const surge = push(t.phase) + push((t.phase + 0.5) % 1);
  const speed = t.len * (0.05 + t.effort * (0.1 + surge * 0.26) + hurry * 0.75) * (slow ? 0.5 : 1);
  // quick to gather speed, slow to lose it: the glide
  t.speed += (speed - t.speed) * Math.min(1, dt * (speed > t.speed ? 3.5 : 0.9));
  t.x += Math.cos(t.heading) * t.speed * dt + Math.cos(t.heading + TAU / 4) * Math.sin(t.time * 0.9) * t.len * 0.01 * dt;
  t.y += Math.sin(t.heading) * t.speed * dt + Math.sin(t.heading + TAU / 4) * Math.sin(t.time * 0.9) * t.len * 0.01 * dt;
}
