import { loadSprites } from "../fish/render/sprites.js";
import { createFishRenderer } from "../fish/render/renderer.js";
import { createSchool } from "../fish/school.js";
import { createFood } from "../effects/food.js";
import { createBubbles } from "../effects/bubbles.js";
import { createRipples } from "../effects/ripples.js";
import { drawMouth } from "../effects/mouth.js";
import { createGarden } from "../garden/garden.js";
import { createTurtles } from "../turtle/turtles.js";
import { createSpeedWatcher } from "./quality.js";
import { clamp } from "../utils/math.js";
import { pondScale } from "../utils/scale.js";
import { reducedMotion } from "../utils/motion.js";
import { pixelRatio } from "../utils/resolution.js";

const FRAME_MS = 1000 / 60; // don't draw faster than this on 120 Hz+ screens
const GARDEN_STEP = 1 / 30; // plants move slowly, so 30 redraws a second is plenty

// Stack, bottom to top: shadows (low resolution), turtles, fish, surface (pellets, ripples), plants.
// How sharp they are drawn depends on the screen: see utils/resolution.js.
export async function createPond({ fishCanvas, shadowCanvas, surfaceCanvas, gardenCanvas, turtleLayer, sprites = [], onEat, onBump, onProgress, isHungry = () => false }) {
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
  const turtles = createTurtles({ layer: turtleLayer, view, onSurface: breathe });

  let low = false, gardenWait = GARDEN_STEP, surfaceUsed = true;
  let last = performance.now(), raf = 0;

  function resize() {
    const r = surfaceCanvas.getBoundingClientRect();
    const prevW = view.W, prevH = view.H;
    const W = r.width, H = r.height, dpr = pixelRatio(W, H, low);
    const unit = pondScale(W, H);
    Object.assign(view, { W, H, dpr, unit, small: clamp(unit, 0.7, 2) });
    for (const c of [surfaceCanvas, gardenCanvas]) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); }
    sctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    gctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    gardenWait = GARDEN_STEP; // resizing wipes the canvas: redraw at once
    renderer.resize(W, H, dpr);
    school.resize(prevW, prevH);
    turtles.resize(prevW, prevH);
    garden.resize(W, H, dpr, unit * 0.9);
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

  // tapping a koi sends it darting off, and a turtle paddling away
  function scare(x, y) {
    // the koi swim above, so they are touched first
    const koi = school.scare(x, y), hit = koi || turtles.scare(x, y);
    if (!hit) return false;
    const size = koi ? koi.width : hit.len * 0.12;
    if (!reducedMotion.matches) { bubbles.burst(x, y, size * 2); bubbles.burst(x, y, size * 3); }
    return true;
  }

  // a right answer: two koi leap for joy
  function celebrate() {
    school.leap(2);
    if (reducedMotion.matches) return;
    for (const f of school.fish) bubbles.burst(f.pts[0].x, f.pts[0].y, f.width * 2);
  }

  function frame(now) {
    raf = requestAnimationFrame(frame);
    if (now - last < FRAME_MS - 4) return;
    watchSpeed((now - last) / 1000);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const slow = reducedMotion.matches;
    const { W, H } = view;

    school.swim(dt, food.list, slow, onEat, isHungry());
    turtles.update(dt, slow);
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
    if (gardenWait >= GARDEN_STEP - 0.004 || garden.holding()) {
      gctx.clearRect(0, 0, W, H);
      garden.draw(gctx, gardenWait, slow);
      gardenWait = 0;
    }
  }

  resize();
  window.addEventListener("resize", resize);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) cancelAnimationFrame(raf);
    else { last = performance.now(); raf = requestAnimationFrame(frame); }
  });
  raf = requestAnimationFrame(frame);

  return {
    feed, scare, celebrate,
    grab: (x, y) => garden.grab(x, y),
    drag: (plant, x, y) => garden.move(plant, x, y),
    release: (plant) => garden.release(plant),
    // what a tap here would act on
    under: (x, y) => (garden.find(x, y) ? "plant" : school.fishAt(x, y) || turtles.at(x, y) ? "fish" : "water"),
  };
}
