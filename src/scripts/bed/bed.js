// The stones, grass and shells on the pond bed. Each is a small element of its own, and dragging only
// moves it. A stone or shell is painted once. A tuft of grass is painted once in layers, which are then
// laid into its canvas at slightly different angles, over and over, to make it sway.
import { paintStone, paintTuft, paintShell, STONE_BOX, GRASS_BOX, SHELL_BOX } from "./paint.js";
import { SHELLS } from "./shells.js";
import { seeded } from "../utils/seeded.js";
import { clamp } from "../utils/math.js";
import { store } from "../utils/store.js";

// where each starts, as fractions of the screen: groups of stones lie on the sand
const GROUPS = [[0.2, 0.82], [0.77, 0.23], [0.73, 0.85], [0.43, 0.36], [0.12, 0.19]];
const TUFTS = [[0.31, 0.7], [0.69, 0.15], [0.61, 0.9], [0.09, 0.66], [0.89, 0.16], [0.36, 0.42], [0.92, 0.72], [0.07, 0.33],
  [0.55, 0.55], [0.42, 0.92]];
// shells and starfish lie on the sand beside the stones, one at each of these
const SHORE = [[0.43, 0.79], [0.62, 0.17], [0.86, 0.76], [0.1, 0.92], [0.88, 0.34], [0.59, 0.89], [0.18, 0.12],
  [0.31, 0.93], [0.84, 0.93], [0.06, 0.25]];
// the stones of one group: place from its middle (in stone radii) and size; the big ones come first
const HEAP = [[0, 0, 1.2], [1.45, 0.3, 0.9], [-1.15, 0.75, 0.82], [0.35, -1.25, 0.7], [-1.35, -0.5, 0.56],
  [0.8, 1.3, 0.5], [-0.15, 1.5, 0.36], [1.65, -0.75, 0.4]];
// how many things one of the chosen number stands for
const KINDS = ["stones", "shells", "grass"];
const EACH = { stones: HEAP.length, shells: 1, grass: 1 };
const MOST = { stones: GROUPS.length, shells: SHORE.length, grass: TUFTS.length };
const BOX = { stones: STONE_BOX, shells: SHELL_BOX, grass: GRASS_BOX };
const RADIUS = { stones: 40, shells: 28, grass: 78 }; // before scaling
const REACH = { stones: 1, shells: 1.1, grass: 0.65 }; // share of the radius that can be taken hold of
const TURNS = 3; // each tuft is redrawn every third frame: 20 times a second is smooth for grass

// `layer` is the element to put them in; `view` holds the screen size and scale
export function createBed({ layer, view }) {
  const items = []; // the last one lies on top of others of its kind
  const wanted = { stones: 4, shells: 7, grass: 6 }, scales = { stones: 1, shells: 1, grass: 1 };
  const saved = store.read("bed", {}) ?? {}; // places the child has moved things to
  let ready = false;
  let time = 0, turn = 0;

  const keyOf = (item) => item.kind + item.index;
  const within = (v) => Number.isFinite(v) && v >= 0 && v <= 1;

  // the usual size of one, on this screen
  const usual = (kind) => RADIUS[kind] * clamp(view.unit, 0.65, 2.2) * scales[kind];

  // where one lies until it is moved
  function home(item) {
    if (item.kind === "grass") return TUFTS[item.index];
    if (item.kind === "shells") return SHORE[item.index];
    const group = Math.floor(item.index / HEAP.length), [x, y] = GROUPS[group];
    const [dx, dy] = HEAP[item.index % HEAP.length], turn = group * 2.2; // each group turned its own way
    const far = usual("stones"), c = Math.cos(turn), s = Math.sin(turn);
    return [clamp(x + ((dx * c - dy * s) * far) / view.W, 0.02, 0.98), clamp(y + ((dx * s + dy * c) * far) / view.H, 0.02, 0.98)];
  }

  function make(kind, index) {
    const random = seeded(index * 13 + KINDS.indexOf(kind) * 4 + 3);
    const el = document.createElement("div");
    el.className = "bed-item bed-" + kind;
    layer.append(el);
    const share = kind === "grass" ? 0.62 + random() * 0.42 + (index < 3 ? 0.18 : 0) // the first ones among the larger
      : kind === "shells" ? SHELLS[index % SHELLS.length][2]
        : HEAP[index % HEAP.length][2] * (0.88 + random() * 0.24);
    const moved = [0, 1].every((i) => within(saved[kind + index]?.[i])) ? saved[kind + index] : null;
    const item = { kind, index, fx: 0, fy: 0, moved, el, share, held: null, r: 0, side: 0 };
    // how each layer of a tuft sways: how far, how quickly and from where in its swing
    if (kind === "grass") {
      item.swing = Array.from({ length: 4 }, (_, n) => ({
        turn: (3 + n * 1.6 + random() * 2) * (Math.PI / 180), lean: (random() - 0.5) * 0.14,
        rate: Math.PI / (2.6 + random() * 2.2), from: random() * Math.PI * 2,
      }));
    }
    return item;
  }

  // lays a tuft's layers into its canvas, each at its own angle for this moment
  function bend(item) {
    const { ctx, layers, swing } = item, size = ctx.canvas.width;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, size, size);
    layers.forEach((layer, n) => {
      const { turn: far, lean, rate, from } = swing[n], at = Math.sin(time * rate + from);
      ctx.setTransform(1, 0, 0, 1, size / 2, size / 2);
      ctx.rotate(far * at);
      ctx.transform(1 + at * 0.035, 0, lean * at, 1 - at * 0.025, 0, 0); // lean and stretch with the water
      ctx.drawImage(layer, -size / 2, -size / 2);
    });
  }

  // paints one for the current size and screen
  function dress(item) {
    const grass = item.kind === "grass";
    item.r = usual(item.kind) * item.share;
    [item.fx, item.fy] = item.moved ?? home(item);
    item.side = item.r * BOX[item.kind];
    let canvas;
    if (grass) { // soft and moving, so it needs fewer pixels
      item.layers = paintTuft(item.r, item.index, Math.min(view.dpr, 1.25));
      canvas = document.createElement("canvas");
      canvas.width = canvas.height = item.layers[0].width;
      item.ctx = canvas.getContext("2d");
      bend(item);
    } else {
      canvas = (item.kind === "shells" ? paintShell : paintStone)(item.r, item.index, view.dpr);
    }
    item.el.replaceChildren(canvas);
    item.el.style.width = item.el.style.height = item.side + "px";
  }

  // sways the grass; call every frame
  function update(dt, still) {
    if (still) return;
    time += dt;
    turn = (turn + 1) % TURNS;
    for (const item of items) if (item.kind === "grass" && item.index % TURNS === turn) bend(item);
  }

  function place(item) {
    const x = item.fx * view.W - item.side / 2, y = item.fy * view.H - item.side / 2;
    item.el.style.transform = `translate3d(${x}px, ${y}px, 0)${item.held ? " scale(1.07)" : ""}`;
  }

  // adds and removes until the chosen number of each is there; returns those added
  function fill() {
    const added = [];
    for (const kind of KINDS) {
      const count = Math.min(wanted[kind], MOST[kind]) * EACH[kind];
      for (let i = items.length - 1; i >= 0; i--) {
        if (items[i].kind === kind && items[i].index >= count) items.splice(i, 1)[0].el.remove();
      }
      for (let index = 0; index < count; index++) {
        if (items.some((o) => o.kind === kind && o.index === index)) continue;
        const item = make(kind, index);
        items.push(item);
        dress(item);
        place(item);
        added.push(item);
      }
    }
    return added;
  }

  // first call fills the pond, later ones refit it to a new screen size
  function resize() {
    if (!ready) { ready = true; fill(); return; }
    for (const item of items) { dress(item); place(item); }
  }

  // changes how many there are and their sizes; returns where the `arriving` kind appeared
  function arrange(counts, sizes, arriving) {
    const resized = KINDS.filter((kind) => sizes[kind] !== scales[kind]);
    for (const kind of KINDS) { wanted[kind] = counts[kind]; scales[kind] = sizes[kind]; }
    if (!ready) return null;
    for (const item of items) if (resized.includes(item.kind)) { dress(item); place(item); }
    const added = fill().filter((item) => item.kind === arriving);
    if (!added.length) return null;
    for (const item of added) item.el.animate?.([{ opacity: 0 }, { opacity: 1 }], { duration: 1500, easing: "ease-out" });
    return { x: added[0].fx * view.W, y: added[0].fy * view.H };
  }

  // the one under the pointer: the one whose middle is nearest for its size
  function find(x, y) {
    let best = null, nearest = 1;
    for (const item of [...items].reverse()) {
      const d = Math.hypot(item.fx * view.W - x, item.fy * view.H - y) / Math.max(24, item.r * REACH[item.kind]);
      if (d < nearest) { best = item; nearest = d; }
    }
    return best;
  }

  function grab(x, y) {
    const item = find(x, y);
    if (!item || item.held) return null;
    item.held = { dx: item.fx * view.W - x, dy: item.fy * view.H - y };
    return item;
  }

  function move(item, x, y) {
    if (!item.held) return;
    item.fx = clamp((x + item.held.dx) / view.W, 0, 1);
    item.fy = clamp((y + item.held.dy) / view.H, 0, 1);
    // the one being moved goes on top
    if (items.at(-1) !== item) { items.push(items.splice(items.indexOf(item), 1)[0]); layer.append(item.el); }
    item.el.classList.add("is-held");
    place(item);
  }

  function release(item) {
    if (!item.held) return;
    item.held = null;
    item.el.classList.remove("is-held");
    place(item);
    item.moved = saved[keyOf(item)] = [+item.fx.toFixed(4), +item.fy.toFixed(4)];
    store.write("bed", saved);
  }

  return { resize, arrange, update, find, grab, move, release };
}
