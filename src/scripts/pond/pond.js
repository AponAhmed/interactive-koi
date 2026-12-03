import { loadSprites } from "../fish/render/sprites.js";
import { createFishRenderer } from "../fish/render/renderer.js";
import { createSchool } from "../fish/school.js";
import { createFood } from "../effects/food.js";
import { createBubbles } from "../effects/bubbles.js";
import { createRipples } from "../effects/ripples.js";
import { drawMouth } from "../effects/mouth.js";
import { createGarden } from "../garden/garden.js";
import { createTurtles } from "../turtle/turtles.js";
import { createMinnows } from "../minnows/minnows.js";
import { createBed } from "../bed/bed.js";
import { createSpeedWatcher } from "./quality.js";
import { pace } from "./pace.js";
import { SIZES } from "./elements.js";
import { clamp } from "../utils/math.js";
import { pondScale } from "../utils/scale.js";
import { reducedMotion } from "../utils/motion.js";
import { pixelRatio } from "../utils/resolution.js";

// plants move slowly, so they are redrawn less often than the rest: seconds between redraws
const gardenStep = () => (pace.saving ? 1 / 15 : 1 / 30);

// Stack, bottom to top: stones and grass, shadows (low resolution), turtles, tiny fish, koi, surface (pellets, ripples), plants.
// How sharp they are drawn depends on the screen: see utils/resolution.js.
export async function createPond({ fishCanvas, shadowCanvas, surfaceCanvas, gardenCanvas, turtleLayer, minnowCanvas, bedLayer, sprites = [], onEat, onBump, onProgress, isHungry = () => false, arrangement }) {
  const images = sprites.length ? await loadSprites(sprites, onProgress) : [];
  const sctx = surfaceCanvas.getContext("2d");
  const gctx = gardenCanvas.getContext("2d");

  // current screen: size, pixel ratio, scale, and the scale limited for tiny things like pellets
  const view = { W: 0, H: 0, dpr: 1, unit: 1, small: 1 };
  const renderer = createFishRenderer({ fishCanvas, shadowCanvas, surface: sctx, sprites: images });
  const school = createSchool(renderer.painted, view);
  const bubbles = createBubbles(view);
  const ripples = createRipples(view);
  const food = createFood(view, bubbles);
  const garden = createGarden({ onBump });
  const bed = createBed({ layer: bedLayer, view });
  const turtles = createTurtles({ layer: turtleLayer, view, onSurface: breathe });
  const minnows = createMinnows({ canvas: minnowCanvas, view });

  let low = false, gardenWait = Infinity, surfaceUsed = true; // Infinity: draw the garden at once
  let last = performance.now(), raf = 0;

  function resize() {
    const r = surfaceCanvas.getBoundingClientRect();
    const prevW = view.W, prevH = view.H;
    const W = r.width, H = r.height, dpr = pixelRatio(W, H, low, pace.saving);
    surfaceCanvas.parentElement.classList.toggle("is-saver", pace.saving);
    const unit = pondScale(W, H);
    Object.assign(view, { W, H, dpr, unit, small: clamp(unit, 0.7, 2) });
    for (const c of [surfaceCanvas, gardenCanvas]) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); }
    sctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    gctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    gardenWait = Infinity; // resizing wipes the canvas: redraw at once
    renderer.resize(W, H, dpr);
    bed.resize();
    school.resize(prevW, prevH);
    turtles.resize(prevW, prevH);
    minnows.resize(prevW, prevH);
    garden.resize(W, H, dpr, unit * 0.9);
  }

  // Sets how many of each thing are in the pond and their sizes: { counts, sizes }, see
  // elements.js. `arriving` names a kind that has a newcomer to welcome.
  function arrange({ counts, sizes }, arriving) {
    const size = Object.fromEntries(Object.entries(sizes).map(([id, name]) => [id, SIZES[name]]));
    const came = {
      koi: school.arrange(counts.koi, size.koi, arriving === "koi"),
      turtles: turtles.arrange(counts.turtles, size.turtles, arriving === "turtles"),
      minnows: minnows.arrange(counts.minnows, size.minnows, arriving === "minnows"),
    };
    garden.arrange(counts, size);
    const onBed = bed.arrange(counts, size, arriving);
    if (onBed) came[arriving] = onBed;
    gardenWait = Infinity;
    if (!arriving) return;
    const at = came[arriving] ?? garden.newest(arriving);
    if (!at) return;
    // rings and bubbles show where to look
    const x = clamp(at.x, 30, view.W - 30), y = clamp(at.y, 30, view.H - 30);
    ripples.add(x, y, 150, 1);
    ripples.add(x, y, 110, 0.8, 0.35);
    ripples.add(x, y, 70, 0.6, 0.7);
    if (!reducedMotion.matches) { bubbles.burst(x, y, 40); bubbles.burst(x, y, 70); }
  }

  // On a machine that can't keep up: draw at lower resolution (and the light updates less often).
  const watchSpeed = createSpeedWatcher(() => {
    low = true;
    surfaceCanvas.parentElement.classList.add("is-low");
    resize();
  });

  // drop food at this point
  function feed(x, y, pellets) {
    garden.push(x, y);
    minnows.scatter(x, y);
    ripples.add(x, y, 120, 1);
    ripples.add(x, y, 90, 0.7, 0.25);
    ripples.add(x, y, 62, 0.5, 0.5);
    food.scatter(x, y, pellets);
  }

  // a turtle's nose breaks the surface
  function breathe(t) {
    const x = t.x + Math.cos(t.heading) * t.len * 0.5, y = t.y + Math.sin(t.heading) * t.len * 0.5;
    ripples.add(x, y, t.len * 0.35, 0.6);
    ripples.add(x, y, t.len * 0.25, 0.4, 0.4);
    if (!reducedMotion.matches) bubbles.burst(x, y, t.len * 0.12);
  }

  // tapping a koi sends it darting off, and a turtle paddling away; returns which was hit
  function scare(x, y) {
    // the koi swim above, so they are touched first
    const koi = school.scare(x, y), hit = koi || turtles.scare(x, y);
    if (!hit) return null;
    minnows.scatter(x, y);
    const size = koi ? koi.width : hit.len * 0.12;
    if (!reducedMotion.matches) { bubbles.burst(x, y, size * 2); bubbles.burst(x, y, size * 3); }
    return koi ? "koi" : "turtle";
  }

  // a right answer: two koi leap for joy
  function celebrate() {
    school.leap(2);
    if (reducedMotion.matches) return;
    for (const f of school.fish) bubbles.burst(f.pts[0].x, f.pts[0].y, f.width * 2);
  }

  // what the tiny fish keep clear of: points along each koi, and the turtles
  function bigThings() {
    const list = [];
    for (const f of school.fish) {
      for (const i of [0, 4, 8, 12]) list.push({ x: f.pts[i].x, y: f.pts[i].y, r: f.width });
    }
    for (const t of turtles.list) list.push({ x: t.x, y: t.y, r: t.len * 0.35 });
    return list;
  }

  function frame(now) {
    raf = requestAnimationFrame(frame);
    const rate = pace.rate;
    if (now - last < 1000 / rate - 4) return;
    if (rate >= 30) watchSpeed((now - last) / 1000, 1 / rate);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const slow = reducedMotion.matches;
    const { W, H } = view;

    school.swim(dt, food.list, slow, onEat, isHungry());
    turtles.update(dt, slow);
    bed.update(dt, slow);
    minnows.update(dt, bigThings(), slow);
    food.update(dt, school.fish, slow);
    bubbles.update(dt);
    ripples.update(dt);

    const order = [...school.fish].sort((a, b) => a.len - b.len);
    renderer.draw(school.fish, order, W, H);

    // the surface layer is usually empty: leave it alone unless something is on it
    const busy = !renderer.useGL || food.list.length || ripples.count || bubbles.count || school.fish.some((f) => f.open);
    if (busy || surfaceUsed) sctx.clearRect(0, 0, W, H);
    surfaceUsed = busy;

    renderer.drawOnSurface(order);
    for (const f of order) drawMouth(sctx, f);
    food.draw(sctx);
    bubbles.draw(sctx);
    ripples.draw(sctx, slow);

    // plants float above everything, on their own layer;
    // redraw every frame while one is being dragged, so it keeps up with the pointer
    gardenWait += dt;
    if (gardenWait >= gardenStep() - 0.004 || garden.holding()) {
      gctx.clearRect(0, 0, W, H);
      garden.draw(gctx, Math.min(gardenWait, 0.1), slow);
      gardenWait = 0;
    }
  }

  if (arrangement) arrange(arrangement); // before the first resize fills the pond
  resize();
  window.addEventListener("resize", resize);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) cancelAnimationFrame(raf);
    else { last = performance.now(); raf = requestAnimationFrame(frame); }
  });
  raf = requestAnimationFrame(frame);

  return {
    feed, scare, celebrate, arrange,
    refresh: resize, // after the choice between smoothness and saving changes
    // floating plants lie on top of everything; stones and grass on the bed lie under it all
    grab: (x, y) => garden.grab(x, y),
    grabBed: (x, y) => bed.grab(x, y),
    drag: (thing, x, y) => (thing.el ? bed : garden).move(thing, x, y),
    release: (thing) => (thing.el ? bed : garden).release(thing),
    // what a tap here would act on
    under: (x, y) => (garden.find(x, y) ? "plant" : school.fishAt(x, y) || turtles.at(x, y) ? "fish" : bed.find(x, y) ? "plant" : "water"),
  };
}
