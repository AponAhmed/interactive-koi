import { makeFish } from "./fish.js";
import { VARIETIES } from "./varieties.js";
import { LOOKS } from "./looks.js";
import { update } from "./behaviour.js";
import { separate, touches } from "./contact.js";
import { clamp } from "../utils/math.js";
import { N, LEAP_TIME, LAZY, LEAVE_AFTER, LEAVE_EVERY } from "./constants.js";

// The group of koi. `painted` is the list of loaded sprites (empty when koi are drawn in code);
// `view` holds the current screen size and scale.
export function createSchool(painted, view) {
  const useGL = painted.length > 0;
  let fish = [];
  let grown = 0; // the fish length the school was last sized for
  let starved = 0; // seconds spent with nothing to eat

  // length of the biggest fish
  const fishLen = () => clamp(340 * view.unit, 150, 820) * (useGL ? 1 : 0.78);
  // One fish per painted image, at most 5; three when drawn in code.
  const fishCount = () => (useGL ? Math.min(painted.length, 5) : 3);

  function populate() {
      const len = fishLen();
      // clearly different sizes and builds: one big fish, a few mid, one small
      const sizes = [1, 0.74, 0.86, 0.6, 0.68];
      const girths = [1, 0.88, 1.1, 0.94, 1.04];
      fish = [];
      grown = len;
      for (let i = 0; i < fishCount(); i++) {
        const sprite = useGL ? painted[i % painted.length] : null;
        const f = makeFish(view.W, view.H, len * sizes[i], VARIETIES[i % VARIETIES.length], sprite);
        if (sprite) {
          const copy = Math.floor(i / painted.length); // 0 = first use of this image
          f.look = LOOKS[copy % LOOKS.length];
          f.mirror = copy % 2 === 1;
          f.girth = girths[i];
        }
        fish.push(f);
      }
      // let them settle and spread apart before the first frame
      for (let k = 0; k < 240; k++) {
        for (const f of fish) update(f, 1 / 60, view.W, view.H, fish, [], false);
        separate(fish, 1 / 60);
      }
    }

  // after a resize or rotation, keep the same fish: move and resize them to fit
  function refit(prevW, prevH) {
    const k = fishLen() / grown, sx = view.W / prevW, sy = view.H / prevH;
    grown = fishLen();
    for (const f of fish) {
      const hx = f.pts[0].x, hy = f.pts[0].y;
      for (const p of f.pts) { p.x = hx * sx + (p.x - hx) * k; p.y = hy * sy + (p.y - hy) * k; }
      for (const key of ["len", "seg", "width", "base", "speed"]) f[key] *= k;
      f.wander.x *= sx; f.wander.y *= sy;
      if (f.away) f.away = outside(f);
    }
  }

  // a spot out of sight beyond the nearest edge, far enough to hide the tail too
  function outside(f) {
    const { x, y } = f.pts[0], { W, H } = view, far = f.len * 1.4;
    const nearest = Math.min(x, W - x, y, H - y);
    if (nearest === x) return { x: -far, y };
    if (nearest === W - x) return { x: W + far, y };
    if (nearest === y) return { x, y: -far };
    return { x, y: H + far };
  }

  const seen = (f) => f.pts.some((p) => p.x > 0 && p.x < view.W && p.y > 0 && p.y < view.H);

  // Calls a fish home. One that is already out of sight turns round there, to swim in head first.
  function comeBack(f) {
    f.away = null;
    f.wanderT = 0;
    if (seen(f)) return;
    const head = f.pts[0];
    f.heading = Math.atan2(view.H / 2 - head.y, view.W / 2 - head.x);
    f.turnVel = 0;
    for (let i = 1; i < N; i++) {
      f.pts[i].x = head.x - Math.cos(f.heading) * f.seg * i;
      f.pts[i].y = head.y - Math.sin(f.heading) * f.seg * i;
    }
  }

  // swim one step; calls onEat for each pellet struck
  function swim(dt, food, slow, onEat, hungry = false) {
    // koi tire gradually, and perk up quickly when there is food
    const target = hungry && !food.length ? LAZY : 1;
    starved = target < 1 ? starved + dt : 0;
    for (const [i, f] of fish.entries()) {
      f.energy += (target - f.energy) * Math.min(1, dt * (target < f.energy ? 0.5 : 2.5));
      // after a long wait they leave one at a time, the smallest last
      if (!starved) { if (f.away) comeBack(f); }
      else if (!f.away && starved > LEAVE_AFTER + i * LEAVE_EVERY) f.away = outside(f);
      if (update(f, dt, view.W, view.H, fish, food, slow) && onEat) onEat();
    }
    separate(fish, dt);
    for (const f of fish) if (f.leap !== null && (f.leap += dt) >= LEAP_TIME) f.leap = null;
  }

  // up to `count` koi jump, one just after another
  function leap(count) {
    [...fish].sort(() => Math.random() - 0.5).slice(0, count).forEach((f, i) => { f.leap = -i * 0.25; });
  }

  // the fish drawn on top at this point, if any
  const fishAt = (x, y) => [...fish].sort((a, b) => b.len - a.len).find((f) => touches(f, x, y));

  function startle(f, x, y, time) {
    f.flee = { x, y, t: time, time };
    f.gulp = null; f.open = 0;
    f.wanderT = 0; // pick somewhere new once calm
  }

  // sends the koi at this point darting off, unsettling those close by; returns it
  function scare(x, y) {
    const hit = fishAt(x, y);
    if (!hit) return null;
    for (const f of fish) {
      if (f === hit) startle(f, x, y, 1.8);
      else if (Math.hypot(f.pts[5].x - x, f.pts[5].y - y) < hit.len * 0.8) startle(f, x, y, 0.8);
    }
    return hit;
  }

  return {
    get fish() { return fish; },
    // first call fills the pond, later ones refit it to a new screen size
    resize(prevW, prevH) { if (!fish.length) populate(); else refit(prevW, prevH); },
    swim, fishAt, scare, leap,
  };
}
