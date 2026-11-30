import { clamp, wrap } from "../utils/math.js";
import { N, LEAP_TIME } from "./constants.js";

// how high a leaping fish is: 0 in the water, 1 at the top of the jump
export const height = (f) => (f.leap > 0 ? Math.sin((Math.PI * f.leap) / LEAP_TIME) : 0);

export function widthAt(f, t) {
  const s = Math.sin(Math.PI * clamp((t + 0.12) / 1.16, 0, 1));
  return f.width * Math.max(0.17, Math.pow(s, 0.65) * (1 - 0.52 * t));
}

// Sample the rendered spine at fractional t (0 = head, 1 = tail root).
export function at(f, t) {
  const u = clamp(t, 0, 1) * (N - 1), i = Math.min(N - 2, Math.floor(u)), k = u - i;
  const a = f.rp[i], b = f.rp[i + 1];
  const ang = f.ang[i] + wrap(f.ang[i + 1] - f.ang[i]) * k;
  return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, ang, nx: -Math.sin(ang), ny: Math.cos(ang), w: widthAt(f, t) };
}

// tip of the snout, and the way it points
export function mouthOf(f) {
  const h = at(f, 0), reach = f.sprite ? 0 : f.width * 0.55;
  return { x: h.x + Math.cos(h.ang) * reach, y: h.y + Math.sin(h.ang) * reach, ang: h.ang };
}
