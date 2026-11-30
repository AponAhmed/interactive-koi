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
  const dragging = createDragging(g);

  function resize(w, h, dpr, size = 1) {
    const oldW = g.W, oldH = g.H;
    g.zoom = size;
    g.W = w / size; g.H = h / size;
    // repaint when the screen changes a lot; otherwise just keep plants in the same places
    const changed = !g.pads.length || Math.abs(size / painted - 1) > 0.15 || Math.abs(g.W - oldW) / oldW > 0.3;
    if (!changed) {
      for (const f of g.floats) { f.x *= g.W / oldW; f.y *= g.H / oldH; }
      return;
    }
    painted = size;
    const res = dpr * size; // pixels per design unit
    // ox, oy: how far a group has been shoved from its home
    g.groups = GROUPS.map((c) => ({ ...c, ox: 0, oy: 0, vx: 0, vy: 0 }));
    g.pads = g.groups.flatMap((group, n) => {
      const radii = SIZES.slice(0, group.pads).map((r) => r * rand(0.9, 1.1));
      const members = cluster(radii).map((m, i) => ({
        ...m, group, phase: n * 2.4, wobble: rand(0, TAU),
        rot: rand(0, TAU),
        art: paintPad(m.r, i < group.flowers, res),
      }));
      return members.reverse(); // small pads first, so flowers end up on top
    });
    g.floats = [];
    for (let i = 0; i < HYACINTHS; i++) {
      const r = rand(44, 66);
      // start in open water, away from the pad groups and each other
      let x, y;
      for (let t = 0; t < 30; t++) {
        x = rand(g.W * 0.1, g.W * 0.9); y = rand(g.H * 0.12, g.H * 0.88);
        if (obstacles(g).every((o) => Math.hypot(o.x - x, o.y - y) > o.r + r)) break;
      }
      const heading = rand(0, TAU);
      g.floats.push({
        x, y, r, held: null, vx: Math.cos(heading) * 9, vy: Math.sin(heading) * 9,
        rot: rand(0, TAU), spin: rand(-0.04, 0.04),
        art: paintHyacinth(r, i < BLOOMS, res),
      });
    }
    const reach = 320;
    g.branches = BRANCHES.map((b, i) => ({ ...b, phase: i * 2.1, art: paintBranch(reach * b.k, res) }));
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
    resize, draw,
    push: (x, y) => push(g, x, y),
    find: dragging.find, grab: dragging.grab, move: dragging.move, release: dragging.release, holding: dragging.holding,
  };
}
