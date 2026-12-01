// Shoals of tiny fish below the koi. Each fish watches its neighbours: it keeps a little room,
// swims the way they do and stays with the group, in short bursts of the tail followed by glides.
// All of them scatter from the big fish, from turtles and from a finger on the water.
import { paintStrips, paintShadows, FRAMES, BOX, BEATS, COLOURS } from "./paint.js";
import { rand, clamp, wrap, TAU } from "../utils/math.js";
import { entry } from "../utils/entry.js";

const FEWEST = 5, MOST = 9;     // fish in a shoal: the smaller number on small screens
const SCARE_TIME = 1.1;         // seconds of hurrying after a splash

export function createMinnows({ canvas, view }) {
  const ctx = canvas.getContext("2d");
  let shoals = [], fish = [], strips = [], shadows = [], frameSize = 0;
  let wanted = 3, scale = 1; // how many shoals to show, and how big the fish are
  let ready = false;

  const length = () => clamp(30 * view.unit, 17, 56) * scale; // of the longest tiny fish
  const spot = () => ({ x: rand(view.W * 0.12, view.W * 0.88), y: rand(view.H * 0.12, view.H * 0.88) });

  // adds the next shoal, in open water or swimming in from an edge
  function add(arriving) {
    const each = Math.round(clamp(view.W * view.H / 130000, FEWEST, MOST));
    const at = arriving ? entry(view.W, view.H) : null;
    const start = at ? { x: at.x, y: at.y } : spot(), goal = at ? { x: view.W / 2, y: view.H / 2 } : spot();
    const shoal = { ...start, goal, wait: rand(8, 14), colour: shoals.length % COLOURS.length };
    shoals.push(shoal);
    const heading = Math.atan2(goal.y - start.y, goal.x - start.x), spread = at ? 20 : 50;
    for (let i = 0; i < each; i++) {
      fish.push({
        shoal,
        x: start.x + rand(-spread, spread), y: start.y + rand(-spread, spread),
        heading: heading + rand(-0.3, 0.3), turn: 0, speed: length() * rand(0.5, 1),
        size: rand(0.7, 1),
        phase: rand(0, TAU), effort: 0, burst: 0, glide: rand(0, 1), kick: length(),
        meander: rand(0, TAU), // so that no two wiggle alike
        scared: 0, wait: 0, from: null, drawn: null,
      });
    }
    return at;
  }

  // paints the frames for the current size and screen
  function dress() {
    frameSize = Math.ceil(length() * BOX * view.dpr);
    strips = paintStrips(frameSize);
    shadows = paintShadows(strips, frameSize);
  }

  // first call fills the pond, later ones refit it to a new screen size
  function resize(prevW, prevH) {
    canvas.width = Math.round(view.W * view.dpr); canvas.height = Math.round(view.H * view.dpr);
    dress();
    if (!ready) {
      ready = true;
      while (shoals.length < wanted) add(false);
      return;
    }
    for (const p of [...fish, ...shoals, ...shoals.map((s) => s.goal)]) { p.x *= view.W / prevW; p.y *= view.H / prevH; }
    for (const f of fish) f.drawn = null; // the canvas is blank again
  }

  // changes how many shoals there are and the size of the fish; returns where a new one came in
  function arrange(count, size, arriving) {
    wanted = count;
    const resized = size !== scale;
    scale = size;
    if (!ready) return null;
    if (resized) dress();
    shoals.length = Math.min(shoals.length, wanted);
    fish = fish.filter((f) => shoals.includes(f.shoal));
    let at = null;
    while (shoals.length < wanted) at = add(arriving);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const f of fish) f.drawn = null;
    return at;
  }

  // something splashed here: the fish nearby dash away, the nearest first
  function scatter(x, y) {
    const reach = length() * 6;
    for (const f of fish) {
      const d = Math.hypot(f.x - x, f.y - y);
      if (d >= reach) continue;
      f.wait = (d / reach) * 0.18;
      f.scared = SCARE_TIME * rand(0.7, 1);
      f.from = { x, y };
    }
  }

  // where each shoal is, and where it is making for
  function lead(dt) {
    const len = length();
    for (const s of shoals) {
      let x = 0, y = 0, n = 0;
      for (const f of fish) if (f.shoal === s) { x += f.x; y += f.y; n++; }
      s.x = x / n; s.y = y / n;
      s.wait -= dt;
      if (s.wait <= 0 || Math.hypot(s.goal.x - s.x, s.goal.y - s.y) < len * 4) { s.goal = spot(); s.wait = rand(8, 16); }
    }
  }

  // `big` lists what to keep clear of: points with a radius
  function swim(dt, big, slow) {
    const len = length(), { W, H } = view;
    lead(dt);
    for (const f of fish) {
      // what it would like to do, added up as a direction; it starts by carrying straight on
      let vx = Math.cos(f.heading), vy = Math.sin(f.heading);

      // neighbours: room first, then swim alongside
      let ax = 0, ay = 0, mates = 0;
      for (const o of fish) {
        if (o === f) continue;
        const dx = o.x - f.x, dy = o.y - f.y;
        if (Math.abs(dx) > len * 3.5 || Math.abs(dy) > len * 3.5) continue;
        const d = Math.hypot(dx, dy) || 1;
        if (d < len * 1.1) { const push = (1 - d / (len * 1.1)) * 2.2; vx -= (dx / d) * push; vy -= (dy / d) * push; }
        if (o.shoal === f.shoal && d < len * 3.5) { ax += Math.cos(o.heading); ay += Math.sin(o.heading); mates++; }
      }
      if (mates) { vx += (ax / mates) * 0.7; vy += (ay / mates) * 0.7; }

      // stay with the shoal, harder the further it has strayed, and go where it is going
      const cx = f.shoal.x - f.x, cy = f.shoal.y - f.y, strayed = Math.hypot(cx, cy) || 1;
      const together = clamp((strayed - len * 1.2) / (len * 4), 0, 1.4);
      vx += (cx / strayed) * together; vy += (cy / strayed) * together;
      const gx = f.shoal.goal.x - f.shoal.x, gy = f.shoal.goal.y - f.shoal.y, gd = Math.hypot(gx, gy) || 1;
      vx += (gx / gd) * 0.55; vy += (gy / gd) * 0.55;

      // away from anything big
      let alarm = 0;
      for (const b of big) {
        const reach = b.r + len * 1.8, dx = f.x - b.x, dy = f.y - b.y;
        if (Math.abs(dx) > reach || Math.abs(dy) > reach) continue;
        const d = Math.hypot(dx, dy) || 1;
        if (d >= reach) continue;
        const near = 1 - d / reach;
        vx += (dx / d) * near * 6; vy += (dy / d) * near * 6;
        alarm = Math.max(alarm, near);
      }
      if (f.wait > 0) f.wait -= dt;
      else if (f.scared > 0) {
        f.scared -= dt;
        const dx = f.x - f.from.x, dy = f.y - f.from.y, d = Math.hypot(dx, dy) || 1;
        vx += (dx / d) * 8; vy += (dy / d) * 8;
        alarm = Math.max(alarm, clamp(f.scared / (SCARE_TIME * 0.5), 0, 1));
      }
      // curve away from the edges well before reaching them
      const margin = len * 4, inward = (gap) => Math.max(0, 1 - gap / margin) ** 2 * 5;
      vx += inward(f.x) - inward(W - f.x);
      vy += inward(f.y) - inward(H - f.y);

      // turn smoothly toward that, with a slight meander
      const startled = alarm > 0.15, quick = startled ? 11 : 3.2;
      f.meander += dt * 2.3;
      const want = clamp(wrap(Math.atan2(vy, vx) - f.heading) * (startled ? 9 : 2.4), -quick, quick) + Math.sin(f.meander) * (startled ? 0 : 0.7);
      f.turn += (want - f.turn) * Math.min(1, dt * (startled ? 18 : 6));
      f.heading = wrap(f.heading + f.turn * dt);

      // burst and glide: the tail drives it for a moment, then it slides on, slowly losing speed
      if (f.burst > 0) f.burst -= dt;
      else {
        f.glide -= dt;
        const lagging = strayed > len * 4 && f.speed < len * 1.2;
        if (f.glide <= 0 || lagging || f.speed < len * 0.45) {
          f.burst = rand(0.22, 0.45);
          f.glide = rand(0.35, 1.3);
          f.kick = len * (rand(1.3, 2.1) + (lagging ? 0.8 : 0));
        }
      }
      const driving = startled || f.burst > 0, aim = startled ? len * (2.2 + 4 * alarm) : f.kick;
      if (driving && aim > f.speed) f.speed += (aim - f.speed) * Math.min(1, dt * (startled ? 12 : 5));
      else f.speed *= Math.exp(-dt * 0.9);

      const pace = f.speed * (slow ? 0.5 : 1);
      f.x += Math.cos(f.heading) * pace * dt;
      f.y += Math.sin(f.heading) * pace * dt;

      // the tail beats hard in a burst and nearly rests in a glide
      const effort = startled ? 1 : f.burst > 0 ? 0.65 : Math.min(0.3, Math.abs(f.turn) * 0.15);
      f.effort += (effort - f.effort) * Math.min(1, dt * 9);
      f.phase = (f.phase + dt * TAU * (0.7 + f.effort * (startled ? 6 : 3.6)) * (slow ? 0.6 : 1)) % TAU;
    }
  }

  // only the patches the fish were drawn on are cleared
  function draw() {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    for (const f of fish) {
      if (f.drawn) ctx.clearRect(f.drawn.x, f.drawn.y, f.drawn.side, f.drawn.side);
    }
    const k = view.dpr, longest = length();
    const put = (sheet, f, dx, dy) => {
      const side = longest * BOX * f.size * k, c = Math.cos(f.heading), s = Math.sin(f.heading);
      ctx.setTransform(c, s, -s, c, (f.x + dx) * k, (f.y + dy) * k);
      const frame = Math.floor((f.phase / TAU) * FRAMES) % FRAMES;
      const beat = Math.min(BEATS.length - 1, Math.floor(f.effort * BEATS.length));
      ctx.drawImage(sheet, frame * frameSize, beat * frameSize, frameSize, frameSize, -side / 2, -side / 2, side, side);
    };
    for (const f of fish) put(shadows[f.shoal.colour], f, longest * 0.18, longest * 0.3);
    for (const f of fish) put(strips[f.shoal.colour], f, 0, 0);
    for (const f of fish) {
      // a square big enough for the fish at any angle, and for its shadow
      const reach = longest * (BOX * f.size * 0.72 + 0.35) * k + 2;
      f.drawn = { x: Math.floor(f.x * k - reach), y: Math.floor(f.y * k - reach), side: Math.ceil(reach * 2) };
    }
  }

  function update(dt, big, slow) {
    swim(dt, big, slow);
    draw();
  }

  return { get list() { return fish; }, resize, arrange, update, scatter };
}
