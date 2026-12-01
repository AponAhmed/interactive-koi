// The turtles swim below the koi. Each has a small canvas of its own, and a second one for its
// shadow, which are moved and turned by the browser, so no full-screen layer needs redrawing.
import { makeTurtle, swim, pose, startle } from "./swim.js";
import { paintParts, drawTurtle, KINDS, LENGTH, BOX } from "./paint.js";
import { clamp } from "../utils/math.js";
import { entry } from "../utils/entry.js";

const SHARES = [1, 0.74, 0.86, 0.64]; // each turtle as a share of the biggest
const SHADOW_RES = 0.3;       // canvas pixels per turtle unit: a blurred shadow needs few
const SHADOW_BLUR = 7;        // in turtle units
const RISEN = 0.14;           // how much bigger a turtle looks at the surface
const PAINT_STEP = 1 / 30;    // legs move slowly: this often is enough to repaint them

// `layer` is the element to put them in; `view` holds the screen size and scale
export function createTurtles({ layer, view, onSurface }) {
  let turtles = [];
  let wanted = 2, scale = 1; // how many turtles to show, and how big
  let ready = false;
  let unpainted = 0; // seconds since the turtles were last repainted

  const canvas = (name) => {
    const c = document.createElement("canvas");
    c.className = name;
    layer.append(c);
    return c;
  };
  const longest = () => clamp(190 * view.unit, 100, 420) * scale;

  // paints a turtle's parts and shadow for the current screen
  function dress(t) {
    const css = (BOX * t.len) / LENGTH; // width of its canvas on screen
    const px = Math.ceil(css * view.dpr);
    t.parts = paintParts(KINDS[t.kind], px / BOX);
    t.size = css;
    for (const c of [t.body, t.shadow]) c.style.width = c.style.height = css + "px";
    t.body.width = t.body.height = px;
    t.ctx = t.body.getContext("2d");

    // the shadow is the resting shape, blurred once
    const side = Math.ceil(BOX * SHADOW_RES);
    const shape = document.createElement("canvas");
    shape.width = shape.height = side;
    const s = shape.getContext("2d");
    s.setTransform(SHADOW_RES, 0, 0, SHADOW_RES, side / 2, side / 2);
    drawTurtle(s, t.parts, pose({ ...t, effort: 0, turn: 0, flee: 0, lift: 0, time: 0 }));
    t.shadow.width = t.shadow.height = side;
    const g = t.shadow.getContext("2d");
    // draw off to the side and keep only the canvas shadow
    g.shadowColor = "#000";
    g.shadowBlur = SHADOW_BLUR * SHADOW_RES * 2;
    g.shadowOffsetX = side;
    g.drawImage(shape, -side, 0);
  }

  function place(t) {
    const at = (dx, dy, scale) => `translate3d(${t.x - t.size / 2 + dx}px, ${t.y - t.size / 2 + dy}px, 0) rotate(${t.heading}rad) scale(${scale})`;
    const grow = 1 + t.lift * RISEN, away = t.len * (0.08 + t.lift * 0.14); // the shadow falls further off as it rises
    t.body.style.transform = at(0, 0, grow);
    t.shadow.style.transform = at(away * 0.6, away, 1 + t.lift * 0.06);
  }

  function paint(t) {
    const k = t.body.width / BOX;
    t.ctx.setTransform(1, 0, 0, 1, 0, 0);
    t.ctx.clearRect(0, 0, t.body.width, t.body.height);
    t.ctx.setTransform(k, 0, 0, k, t.body.width / 2, t.body.height / 2);
    drawTurtle(t.ctx, t.parts, pose(t));
  }

  // adds the next turtle
  function add() {
    const i = turtles.length, t = makeTurtle(view.W, view.H, longest() * SHARES[i], i % KINDS.length);
    t.shadow = canvas("turtle-shadow");
    t.body = canvas("turtle");
    turtles.push(t);
    return t;
  }
  const show = (t) => { dress(t); paint(t); place(t); };

  // first call fills the pond, later ones refit it to a new screen size
  function resize(prevW, prevH) {
    if (!ready) {
      ready = true;
      while (turtles.length < wanted) add();
    } else {
      for (const [i, t] of turtles.entries()) {
        t.x *= view.W / prevW; t.y *= view.H / prevH;
        t.len = longest() * SHARES[i];
        t.goalT = 0;
      }
    }
    turtles.forEach(show);
  }

  // changes how many turtles there are and their size; returns where a newcomer came in
  function arrange(count, size, arriving) {
    wanted = count;
    const resized = size !== scale;
    scale = size;
    if (!ready) return null;
    while (turtles.length > wanted) { const t = turtles.pop(); t.body.remove(); t.shadow.remove(); }
    if (resized) turtles.forEach((t, i) => { t.len = longest() * SHARES[i]; show(t); });
    let at = null;
    while (turtles.length < wanted) {
      const t = add();
      if (arriving) {
        at = entry(view.W, view.H);
        Object.assign(t, { x: at.x, y: at.y, heading: at.heading, goal: { x: view.W / 2, y: view.H / 2 }, goalT: 12 });
      }
      show(t);
    }
    return at;
  }

  function update(dt, slow) {
    unpainted += dt;
    const due = unpainted >= PAINT_STEP - 0.004;
    if (due) unpainted = 0;
    for (const t of turtles) {
      swim(t, dt, view.W, view.H, turtles, slow, onSurface);
      if (due) paint(t);
      place(t); // the browser moves the painted canvas smoothly
    }
  }

  // the turtle at this point, if any
  const at = (x, y) => turtles.find((t) => Math.hypot(t.x - x, t.y - y) < t.len * 0.38);

  // sends the turtle at this point paddling off; returns it
  function scare(x, y) {
    const hit = at(x, y);
    if (hit) startle(hit, x, y);
    return hit;
  }

  return { get list() { return turtles; }, resize, arrange, update, at, scare };
}
