// Picking up, moving and letting go of hyacinths. Pointer positions are in screen pixels.
export function createDragging(g) {
  // the hyacinth under the pointer, topmost first
  // (at least 26 screen pixels around the centre, so small plants are still easy to touch)
  const find = (x, y) => [...g.floats].reverse()
    .find((f) => Math.hypot(f.x - x / g.zoom, f.y - y / g.zoom) < Math.max(f.r * 0.95, 26 / g.zoom));

  function grab(x, y) {
    const f = find(x, y);
    if (!f || f.held) return null;
    f.held = { dx: f.x - x / g.zoom, dy: f.y - y / g.zoom, x: f.x, y: f.y };
    f.vx = f.vy = 0;
    g.floats.push(g.floats.splice(g.floats.indexOf(f), 1)[0]); // lift it above the others
    return f;
  }
  function move(f, x, y) {
    if (!f.held) return;
    f.held.x = Math.max(0, Math.min(g.W, x / g.zoom + f.held.dx));
    f.held.y = Math.max(0, Math.min(g.H, y / g.zoom + f.held.dy));
  }
  // it keeps gliding the way it was moving, then slows to a drift
  function release(f) {
    if (!f.held) return;
    f.held = null;
    const speed = Math.hypot(f.vx, f.vy), most = 160;
    if (speed > most) { f.vx *= most / speed; f.vy *= most / speed; }
  }
  function follow(dt) {
    for (const f of g.floats) {
      if (!f.held) continue;
      const k = Math.min(1, dt * 12);
      f.vx += ((f.held.x - f.x) / dt - f.vx) * k;
      f.vy += ((f.held.y - f.y) / dt - f.vy) * k;
      f.x = f.held.x; f.y = f.held.y;
    }
  }

  const holding = () => g.floats.some((f) => f.held);

  return { find, grab, move, release, follow, holding };
}
