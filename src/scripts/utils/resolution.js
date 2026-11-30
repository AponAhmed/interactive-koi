// How many canvas pixels to draw per CSS pixel.
// Phones have small, dense screens, so they can be drawn sharply without costing much;
// large screens are held back to keep the number of pixels reasonable.
const BUDGET = 3.2e6; // canvas pixels per layer that run comfortably
const MOST = 2.5;     // beyond this the difference is hard to see
const LEAST = 1.5;    // large screens still get this much, if their display has it

// low: true once the machine has shown it can't keep up
export function pixelRatio(W, H, low = false) {
  const device = window.devicePixelRatio || 1;
  const full = Math.min(device, MOST, Math.max(LEAST, Math.sqrt(BUDGET / (W * H))));
  return low ? Math.max(Math.min(device, 0.8), full * 0.65) : full;
}
