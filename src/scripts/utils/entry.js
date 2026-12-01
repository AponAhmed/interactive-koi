// Where a newcomer swims in from: a point on one edge of the pond, and the way to face.
import { rand, TAU } from "./math.js";

// `out` is how far beyond the edge to start
export function entry(W, H, out = 0) {
  const side = Math.floor(rand(0, 4));
  const x = side === 0 ? -out : side === 1 ? W + out : rand(W * 0.25, W * 0.75);
  const y = side === 2 ? -out : side === 3 ? H + out : rand(H * 0.25, H * 0.75);
  return { x, y, heading: [0, TAU / 2, TAU / 4, -TAU / 4][side] };
}
