// Floating lily pads with flowers (based on koi-pond.html), water hyacinths,
// and leafy branches hanging in from the edges.
import { rand, TAU } from "../utils/math.js";
import { GROUPS, SIZES, BRANCHES, HYACINTHS, BLOOMS, SHADOW } from "./layout.js";
import { paintPad } from "./paint/lilyPad.js";
import { paintBranch } from "./paint/branch.js";
import { paintHyacinth } from "./paint/hyacinth.js";
import { cluster } from "./cluster.js";
import { obstacles, push, drift } from "./drift.js";
import { createDragging } from "./drag.js";
import { collide, padAt } from "./collisions.js";

function stamp(ctx, image, art, x, y, rot) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.drawImage(image, -(art.ox ?? art.w / 2), -(art.oy ?? art.h / 2), art.w, art.h);
  ctx.restore();
}

export function createGarden({ onBump } = {}) {
  // Shared state. Positions are in design units; zoom turns them into screen pixels.
  const g = { pads: [], groups: [], branches: [], floats: [], W: 0, H: 0, time: 0, zoom: 1 };
  let painted = 1; // the zoom the plants were painted at
  let res = 1;     // pixels per design unit when painting
  const all = { groups: [], pads: [], floats: [], branches: [] }; // everything, shown or not
  let counts = { pads: GROUPS.length, hyacinths: HYACINTHS, branches: 1 };
  let scales = { pads: 1, hyacinths: 1, branches: 1 };
  const dragging = createDragging(g);

  function paintPads() {
    g.padScale = scales.pads;
    // ox, oy: how far a group has been shoved from its home
    all.groups = GROUPS.map((c) => ({ ...c, ox: 0, oy: 0, vx: 0, vy: 0 }));
    all.pads = all.groups.flatMap((group, n) => {
      const radii = SIZES.slice(0, group.pads).map((r) => r * rand(0.9, 1.1) * scales.pads);
      const members = cluster(radii).map((m, i) => ({
        ...m, group, phase: n * 2.4, wobble: rand(0, TAU),
        rot: rand(0, TAU),
        art: paintPad(m.r, i < group.flowers, res),
      }));
      return members.reverse(); // small pads first, so flowers end up on top
    });
  }

  // `keep`: hyacinths to take positions from, when only their size changes
  function paintHyacinths(keep = []) {
    all.floats = [];
    for (let i = 0; i < HYACINTHS; i++) {
      const r = rand(44, 66) * scales.hyacinths;
      // start in open water, away from the pad groups and each other
      const around = obstacles({ W: g.W, H: g.H, padScale: scales.pads, groups: all.groups.slice(0, counts.pads), floats: all.floats });
      let x, y;
      for (let t = 0; t < 30; t++) {
        x = rand(g.W * 0.1, g.W * 0.9); y = rand(g.H * 0.12, g.H * 0.88);
        if (around.every((o) => Math.hypot(o.x - x, o.y - y) > o.r + r)) break;
      }
      const was = keep.find((f) => f.index === i);
      if (was) ({ x, y } = was);
      const heading = rand(0, TAU);
      all.floats.push({
        index: i, x, y, r, held: null, vx: Math.cos(heading) * 9, vy: Math.sin(heading) * 9,
        rot: rand(0, TAU), spin: rand(-0.04, 0.04),
        art: paintHyacinth(r, i < BLOOMS, res),
      });
    }
  }

  function paintBranches() {
    const reach = 320 * scales.branches;
    all.branches = BRANCHES.map((b, i) => ({ ...b, phase: i * 2.1, art: paintBranch(reach * b.k, res) }));
  }

  // puts the chosen number of each into the pond
  function show() {
    g.groups = all.groups.slice(0, counts.pads);
    g.pads = all.pads.filter((p) => g.groups.includes(p.group));
    g.floats = all.floats.filter((f) => f.index < counts.hyacinths);
    g.branches = counts.branches ? all.branches : [];
  }

  function resize(w, h, dpr, size = 1) {
    const oldW = g.W, oldH = g.H;
    g.zoom = size;
    g.W = w / size; g.H = h / size;
    res = dpr * size;
    // repaint when the screen changes a lot; otherwise just keep plants in the same places
    const changed = !all.pads.length || Math.abs(size / painted - 1) > 0.15 || Math.abs(g.W - oldW) / oldW > 0.3;
    if (!changed) {
      for (const f of all.floats) { f.x *= g.W / oldW; f.y *= g.H / oldH; }
      return;
    }
    painted = size;
    paintPads();
    paintHyacinths();
    paintBranches();
    show();
  }

  // changes how many plants there are and their sizes
  function arrange(next, sizes) {
    const before = scales;
    counts = { pads: next.pads, hyacinths: next.hyacinths, branches: next.branches };
    scales = { pads: sizes.pads, hyacinths: sizes.hyacinths, branches: sizes.branches };
    if (!all.pads.length) return; // not painted yet: resize will do it
    if (scales.pads !== before.pads) paintPads();
    if (scales.hyacinths !== before.hyacinths) paintHyacinths(all.floats);
    if (scales.branches !== before.branches) paintBranches();
    show();
  }

  // where the newest plant of a kind is, in screen pixels
  function newest(kind) {
    let at = null;
    if (kind === "pads" && g.groups.length) { const c = g.groups.at(-1); at = { x: c.x * g.W, y: c.y * g.H }; }
    if (kind === "hyacinths") at = g.floats.reduce((a, b) => (!a || b.index > a.index ? b : a), null);
    if (kind === "branches" && g.branches.length) at = { x: 110, y: g.H - 110 };
    return at && { x: at.x * g.zoom, y: at.y * g.zoom };
  }

  function draw(ctx, dt, still) {
    dragging.follow(dt);
    if (!still) { g.time += dt; drift(g, dt); }
    collide(g, dt, onBump);
    // each group drifts as one around its home; its pads and the branches only sway
    const items = [
      ...g.pads.map((p) => ({
        art: p.art,
        ...padAt(g, p),
        rot: p.rot + Math.sin(g.time * 0.35 + p.wobble) * 0.07,
      })),
      ...g.floats.map((f) => ({ art: f.art, x: f.x, y: f.y, rot: f.rot, lift: !!f.held })),
      ...g.branches.map((b) => ({ art: b.art, x: b.x * g.W, y: b.y * g.H,
        rot: (b.angle * Math.PI) / 180 + Math.sin(g.time * 0.6 + b.phase) * 0.025 })),
    ];
    ctx.save();
    ctx.scale(g.zoom, g.zoom);
    // all shadows first, so no shadow lands on top of a neighbouring leaf;
    // a held plant is lifted, so its shadow falls further away
    for (const it of items) {
      const far = it.lift ? 1.8 : 1;
      stamp(ctx, it.art.shadow, it.art, it.x + SHADOW.x * far, it.y + SHADOW.y * far, it.rot);
    }
    for (const it of items) stamp(ctx, it.art.art, it.art, it.x, it.y, it.rot);
    ctx.restore();
  }

  return {
    resize, arrange, newest, draw,
    push: (x, y) => push(g, x, y),
    find: dragging.find, grab: dragging.grab, move: dragging.move, release: dragging.release, holding: dragging.holding,
  };
}
