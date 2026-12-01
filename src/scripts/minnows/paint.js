// A tiny fish seen from above. Each colour is painted once as a sheet of tail-beat frames, a row
// for each strength of beat, so swimming only means copying a frame.
import { TAU } from "../utils/math.js";

export const FRAMES = 12;
export const BOX = 1.5; // side of a frame, in body lengths: room for the bend and the shadow
export const BEATS = [0.15, 0.55, 1]; // how far the tail swings: gliding, cruising, darting

export const COLOURS = [
  { back: "#ff9d2e", side: "#ffc45c", fin: "rgba(255,180,90,.75)" },   // golden fry
  { back: "#c4dcdc", side: "#eef8f6", fin: "rgba(220,240,238,.6)" },   // silver minnow
  { back: "#ee5a2c", side: "#ffe3d2", fin: "rgba(255,205,180,.65)" },  // red and white
];

// the body's middle line: `u` runs from nose (0) to tail tip (1), swinging more toward the tail
function spine(u, phase, length, beat) {
  return { x: length * (0.5 - u), y: Math.sin(phase - u * 4.2) * length * 0.12 * beat * u * u };
}

function body(ctx, colour, phase, length, beat) {
  const at = (u) => spine(u, phase, length, beat);
  // tail fin
  const root = at(0.76), tip = at(1), mid = at(0.9);
  ctx.fillStyle = colour.fin;
  ctx.beginPath();
  ctx.moveTo(root.x, root.y);
  ctx.quadraticCurveTo(mid.x, mid.y - length * 0.08, tip.x, tip.y - length * 0.15);
  ctx.quadraticCurveTo(tip.x + length * 0.1, tip.y, tip.x, tip.y + length * 0.15);
  ctx.quadraticCurveTo(mid.x, mid.y + length * 0.08, root.x, root.y);
  ctx.fill();
  // side fins
  const chest = at(0.32);
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(chest.x - length * 0.04, chest.y + side * length * 0.13, length * 0.11, length * 0.035, -side * 0.6, 0, TAU);
    ctx.fill();
  }
  // body: wide behind the head, narrowing to the tail
  const outline = (side) => {
    const points = [];
    for (let u = 0; u <= 0.8001; u += 0.08) {
      const p = at(u), w = length * 0.125 * Math.pow(Math.sin(Math.PI * Math.min(1, 0.14 + u * 0.98)), 0.8);
      points.push([p.x, p.y + side * w]);
    }
    return points;
  };
  const edge = [...outline(-1), ...outline(1).reverse()];
  const g = ctx.createLinearGradient(0, -length * 0.13, 0, length * 0.13);
  g.addColorStop(0, colour.side); g.addColorStop(0.5, colour.back); g.addColorStop(1, colour.side);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(length * 0.52, 0);
  for (const [x, y] of edge) ctx.lineTo(x, y);
  ctx.closePath();
  ctx.fill();
  // a darker stripe down the back, and eyes
  ctx.strokeStyle = "rgba(60,30,0,.3)";
  ctx.lineWidth = length * 0.03;
  ctx.lineCap = "round";
  ctx.beginPath();
  for (let u = 0.2; u <= 0.72; u += 0.08) { const p = at(u); ctx[u === 0.2 ? "moveTo" : "lineTo"](p.x, p.y); }
  ctx.stroke();
  ctx.fillStyle = "#10150f";
  const eye = at(0.1);
  for (const side of [-1, 1]) {
    ctx.beginPath(); ctx.arc(eye.x, eye.y + side * length * 0.075, length * 0.033, 0, TAU); ctx.fill();
  }
}

// One sheet per colour, `size` canvas pixels square for each frame.
export function paintStrips(size) {
  const length = size / BOX;
  return COLOURS.map((colour) => {
    const sheet = document.createElement("canvas");
    sheet.width = size * FRAMES; sheet.height = size * BEATS.length;
    const ctx = sheet.getContext("2d");
    BEATS.forEach((beat, row) => {
      for (let i = 0; i < FRAMES; i++) {
        const frame = document.createElement("canvas");
        frame.width = frame.height = size;
        const f = frame.getContext("2d");
        f.translate(size / 2, size / 2);
        body(f, colour, (i / FRAMES) * TAU, length, beat);
        ctx.drawImage(frame, i * size, row * size);
      }
    });
    return sheet;
  });
}

// the sheets' blurred shadows, in the same layout
export function paintShadows(strips, size) {
  return strips.map((strip) => {
    const c = document.createElement("canvas");
    c.width = strip.width; c.height = strip.height;
    const ctx = c.getContext("2d");
    // draw off to the side and keep only the canvas shadow
    ctx.shadowColor = "rgba(0,12,14,.4)";
    ctx.shadowBlur = size * 0.1;
    ctx.shadowOffsetX = strip.width;
    ctx.drawImage(strip, -strip.width, 0);
    return c;
  });
}
