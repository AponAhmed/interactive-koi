import { smooth, wrap, clamp } from "../../utils/math.js";
import { N, COLS, ROWS } from "../constants.js";
import { at, height } from "../spine.js";

// This runs for every koi in every frame, so whatever stays the same is worked out just once.
// Across the body, for each row of the mesh: d is the place (-0.5 to 0.5), fin is 0 on the body
// and 1 at the fin tips.
const ACROSS = Array.from({ length: ROWS + 1 }, (_, r) => {
  const d = r / ROWS - 0.5;
  return { d, fin: smooth(0.17, 0.46, Math.abs(d)), cos: Math.cos(d * 6), sin: Math.sin(d * 6) };
});
// Along it, for each column: where on the spine it lies, and how much the gill covers there can flare.
const ALONG = Array.from({ length: COLS + 1 }, (_, c) => {
  const u = c / COLS, t = clamp(1 - u, 0, 1) * (N - 1), i = Math.min(N - 2, Math.floor(t));
  return { u, i, k: t - i, gill: smooth(0.66, 0.8, u) * (1 - smooth(0.83, 0.97, u)) };
});

// Painted sprites are a texture bent along the spine. Image rules: head pointing right,
// transparent background, body centreline at the vertical middle, cropped from tail tip to nose.
export function meshPositions(f) {
  // girth makes a fish slimmer or plumper; a negative sign mirrors its pattern
  const out = f.mesh, H = f.len * f.sprite.aspect * f.girth * (f.mirror ? -1 : 1);
  const ripple = f.len * 0.012, sweep = f.len * 0.006, bend = Math.abs(f.turnVel) * f.len * 0.02;
  for (let c = 0; c <= COLS; c++) {
    const { u, i, k, gill } = ALONG[c];
    // the point on the spine, and the way it runs there
    const a = f.rp[i], b = f.rp[i + 1];
    const x = a.x + (b.x - a.x) * k, y = a.y + (b.y - a.y) * k;
    const ang = f.ang[i] + wrap(f.ang[i + 1] - f.ang[i]) * k;
    const tx = Math.cos(ang), ty = Math.sin(ang);
    // the gill covers flare as the fish swallows
    const half = H * (1 + f.open * 0.13 * gill);
    // fins ripple and sweep back a little when the fish turns
    const wave = f.phase * 1.4 + u * 7, waveSin = Math.sin(wave), waveCos = Math.cos(wave);
    const trail = Math.sin(f.phase * 1.1 + u * 5) * sweep - bend;
    for (let r = 0; r <= ROWS; r++) {
      const row = ACROSS[r];
      // sin(wave + 6d), from the parts already known
      const off = row.d * half + (waveSin * row.cos + waveCos * row.sin) * ripple * row.fin;
      const along = trail * row.fin;
      const n = (r * (COLS + 1) + c) * 2;
      out[n] = x - ty * off + tx * along;
      out[n + 1] = y + tx * off + ty * along;
    }
  }
  const lift = height(f);
  if (!lift) return;
  const mid = at(f, 0.5), grow = 1 + lift * 0.35;
  for (let i = 0; i < out.length; i += 2) {
    out[i] = mid.x + (out[i] - mid.x) * grow;
    out[i + 1] = mid.y + (out[i + 1] - mid.y) * grow;
  }
}
