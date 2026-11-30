import { smooth } from "../../utils/math.js";
import { COLS, ROWS } from "../constants.js";
import { at, height } from "../spine.js";

// Painted sprites are a texture bent along the spine. Image rules: head pointing right,
// transparent background, body centreline at the vertical middle, cropped from tail tip to nose.
export function meshPositions(f) {
  // girth makes a fish slimmer or plumper; a negative sign mirrors its pattern
  const out = f.mesh, H = f.len * f.sprite.aspect * f.girth * (f.mirror ? -1 : 1);
  for (let c = 0; c <= COLS; c++) {
    const u = c / COLS, s = at(f, 1 - u);
    // the gill covers flare as the fish swallows
    const flare = 1 + f.open * 0.13 * smooth(0.66, 0.8, u) * (1 - smooth(0.83, 0.97, u));
    const tx = Math.cos(s.ang), ty = Math.sin(s.ang);
    for (let r = 0; r <= ROWS; r++) {
      const d = r / ROWS - 0.5;
      const fin = smooth(0.17, 0.46, Math.abs(d)); // 0 on the body, 1 at fin tips
      // fins ripple and sweep back a little when the fish turns
      const off = d * H * flare + Math.sin(f.phase * 1.4 + u * 7 + d * 6) * f.len * 0.012 * fin;
      const along = Math.sin(f.phase * 1.1 + u * 5) * f.len * 0.006 * fin - Math.abs(f.turnVel) * f.len * 0.02 * fin;
      const i = (r * (COLS + 1) + c) * 2;
      out[i] = s.x + s.nx * off + tx * along;
      out[i + 1] = s.y + s.ny * off + ty * along;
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
