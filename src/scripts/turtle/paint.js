// A pond turtle seen from above, painted in parts so the legs, head and tail can move.
// Everything is drawn in "turtle units": about 200 from nose to tail, facing right.
import { smoothClosed } from "../utils/canvas.js";
import { TAU } from "../utils/math.js";

export const LENGTH = 200;
export const BOX = 270; // a square this big holds the turtle in any pose
// where the moving parts join the body (the left side mirrors the right)
export const JOINTS = { neck: [50, 0], front: [32, 34], hind: [-42, 32], tail: [-60, 0] };

export const KINDS = [
  { // red-eared slider
    skin: ["#3f5424", "#6f8438", "#222f14"], stripe: "#d9d36a", ear: "#c8442a",
    shell: ["#7d8c3c", "#46572a", "#1d2812"], seam: "#151d0c", mark: "rgba(214,200,92,.55)",
  },
  { // brown pond turtle
    skin: ["#57482b", "#8a7442", "#2c2315"], stripe: "#d8b565", ear: "#e0a83a",
    shell: ["#a07c3e", "#664a24", "#2b1e0e"], seam: "#211607", mark: "rgba(236,190,96,.5)",
  },
];

// small repeatable random numbers, so a repainted turtle keeps its markings
function seeded(seed) {
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647;
}

function path(ctx, points) {
  ctx.beginPath();
  smoothClosed(ctx, points.map(([x, y]) => ({ x, y })));
}

// fills the current outline with skin, lit from one side, and scatters scales on it
function skin(ctx, kind, random, x, y, w, h, scales) {
  const [base, light, dark] = kind.skin;
  const g = ctx.createLinearGradient(x, y, x + w * 0.35, y + h);
  g.addColorStop(0, light); g.addColorStop(0.5, base); g.addColorStop(1, dark);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.save();
  ctx.clip();
  for (let i = 0; i < scales; i++) {
    ctx.fillStyle = random() < 0.35 ? "rgba(225,215,130,.22)" : "rgba(10,18,5,.28)";
    ctx.beginPath();
    ctx.ellipse(x + random() * w, y + random() * h, 0.8 + random() * 2, 0.7 + random() * 1.4, random() * TAU, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

function stripes(ctx, colour, lines, width) {
  ctx.save();
  ctx.clip();
  ctx.strokeStyle = colour;
  ctx.lineCap = "round";
  for (const [x0, y0, cx, cy, x1, y1, w = width] of lines) {
    ctx.lineWidth = w;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(cx, cy, x1, y1); ctx.stroke();
  }
  ctx.restore();
}

// a webbed leg with claws, pointing right from its joint; `reach` is its length
function leg(ctx, kind, random, reach, wide) {
  const outline = [[-6, -9], [reach * 0.35, -wide * 0.55], [reach * 0.7, -wide * 0.9], [reach * 0.98, -wide * 0.45],
    [reach, wide * 0.15], [reach * 0.82, wide * 0.75], [reach * 0.5, wide * 0.62], [reach * 0.25, wide * 0.5], [-6, 10]];
  ctx.strokeStyle = "#b3a67c";
  ctx.lineWidth = 1.9;
  ctx.lineCap = "round";
  for (const [i, y] of [-0.62, -0.28, 0.08, 0.42].entries()) { // claws
    const tip = reach * (0.99 - Math.abs(i - 1.4) * 0.05);
    ctx.beginPath(); ctx.moveTo(tip - 5, wide * y); ctx.quadraticCurveTo(tip + 4, wide * y, tip + 6, wide * y + 1.6); ctx.stroke();
  }
  path(ctx, outline);
  skin(ctx, kind, random, -8, -wide, reach + 10, wide * 2, 70);
  stripes(ctx, kind.stripe, [[0, -4, reach * 0.5, -wide * 0.4, reach * 0.88, -wide * 0.5], [0, 3, reach * 0.5, wide * 0.1, reach * 0.9, 0]], 1.8);
  path(ctx, outline);
  ctx.strokeStyle = "rgba(8,14,4,.55)"; ctx.lineWidth = 1.4; ctx.stroke();
}

function head(ctx, kind, random) {
  const outline = [[-18, -15], [8, -11], [24, -17], [42, -14], [53, -6], [55, 0], [53, 6], [42, 14], [24, 17], [8, 11], [-18, 15]];
  path(ctx, outline);
  skin(ctx, kind, random, -20, -18, 76, 36, 60);
  stripes(ctx, kind.stripe, [
    [-18, -8, 8, -4, 26, -12], [-18, 8, 8, 4, 26, 12], [-14, 0, 14, -3, 38, -2, 1.4], [-14, 3, 14, 5, 38, 3, 1.4],
    [36, -13, 46, -8, 54, -3, 1.4], [36, 13, 46, 8, 54, 3, 1.4],
  ], 2.2);
  stripes(ctx, kind.ear, [[8, -11, 19, -15, 30, -11], [8, 11, 19, 15, 30, 11]], 5.5);
  path(ctx, outline);
  ctx.strokeStyle = "rgba(8,14,4,.55)"; ctx.lineWidth = 1.4; ctx.stroke();
  for (const side of [-1, 1]) { // eyes
    ctx.fillStyle = "#c9c45a";
    ctx.beginPath(); ctx.ellipse(37, side * 10, 4.4, 3.5, side * 0.35, 0, TAU); ctx.fill();
    ctx.fillStyle = "#0b0d05";
    ctx.beginPath(); ctx.ellipse(37.6, side * 10.3, 2.6, 2.4, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,.85)";
    ctx.beginPath(); ctx.arc(39, side * 10.4 - 1.2, 1, 0, TAU); ctx.fill();
    ctx.fillStyle = "rgba(10,15,5,.8)"; // nostril
    ctx.beginPath(); ctx.arc(51, side * 2.6, 1, 0, TAU); ctx.fill();
  }
}

function tail(ctx, kind, random) {
  path(ctx, [[6, -9], [-14, -6], [-34, 0], [-14, 6], [6, 9]]);
  skin(ctx, kind, random, -36, -10, 44, 20, 20);
}

// the shell's edge: a little wider behind, with a notched rear rim
const RIM = [[68, 0], [64, -22], [48, -40], [22, -49], [-8, -52], [-38, -48], [-58, -34], [-68, -20], [-66, -9], [-71, 0],
  [-66, 9], [-68, 20], [-58, 34], [-38, 48], [-8, 52], [22, 49], [48, 40], [64, 22]];

function shell(ctx, kind, random) {
  const [light, base, dark] = kind.shell;
  const dome = ctx.createRadialGradient(16, -18, 4, 0, 0, 80);
  dome.addColorStop(0, light); dome.addColorStop(0.55, base); dome.addColorStop(1, dark);
  path(ctx, RIM);
  ctx.fillStyle = dome;
  ctx.fill();
  ctx.save();
  ctx.clip();

  // five plates down the middle, four each side, then a ring of small ones round the edge
  const middle = [[58, 11], [38, 17], [12, 19], [-16, 18], [-42, 14], [-58, 7]];
  const inner = 0.8; // how far in the edge plates begin
  const plates = [];
  for (let i = 0; i < middle.length - 1; i++) {
    const [x0, w0] = middle[i], [x1, w1] = middle[i + 1], mid = (x0 + x1) / 2, bulge = (w0 + w1) / 2 + 6;
    plates.push([[x0, -w0], [mid, -bulge], [x1, -w1], [x1, w1], [mid, bulge], [x0, w0]]);
    if (i < 4) {
      const out = (x) => 48 * inner * Math.sqrt(Math.max(0.15, 1 - (x / (68 * inner)) ** 2));
      for (const side of [-1, 1]) {
        const far = i === 3 ? middle[5] : middle[i + 1];
        plates.push([[x0, side * w0], [mid, side * bulge], [far[0], side * far[1]], [far[0] - 2, side * out(far[0])], [(x0 + far[0]) / 2, side * (out((x0 + far[0]) / 2) + 2)], [x0 + 2, side * out(x0)]]);
      }
    }
  }
  for (const plate of plates) {
    const cx = plate.reduce((s, p) => s + p[0], 0) / plate.length, cy = plate.reduce((s, p) => s + p[1], 0) / plate.length;
    const trace = (k, dx = 0, dy = 0) => {
      ctx.beginPath();
      plate.forEach(([x, y], i) => ctx[i ? "lineTo" : "moveTo"](cx + (x - cx) * k + dx, cy + (y - cy) * k + dy));
      ctx.closePath();
    };
    ctx.lineJoin = "round";
    trace(0.96); // each plate rises a little in the middle
    const g = ctx.createRadialGradient(cx + 3, cy - 4, 1, cx, cy, 24);
    g.addColorStop(0, "rgba(235,225,140,.2)"); g.addColorStop(1, "rgba(0,0,0,.18)");
    ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = kind.mark; // yellowish markings and growth rings
    for (const k of [0.68, 0.4]) { trace(k, random() * 3 - 1.5, random() * 3 - 1.5); ctx.lineWidth = k > 0.5 ? 1.5 : 0.8; ctx.stroke(); }
    trace(1, 0.9, 1.1); ctx.strokeStyle = "rgba(230,230,170,.28)"; ctx.lineWidth = 1.4; ctx.stroke();
    trace(1); ctx.strokeStyle = kind.seam; ctx.lineWidth = 1.7; ctx.stroke();
  }
  // edge plates
  for (let i = 0; i < 24; i++) {
    const a = ((i + 0.5) / 24) * TAU, c = Math.cos(a), s = Math.sin(a);
    ctx.strokeStyle = kind.seam; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(c * 68 * inner, s * 51 * inner); ctx.lineTo(c * 78, s * 60); ctx.stroke();
    const b = (i / 24) * TAU;
    ctx.strokeStyle = kind.mark; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(Math.cos(b) * 59, Math.sin(b) * 44); ctx.lineTo(Math.cos(b) * 67, Math.sin(b) * 50); ctx.stroke();
  }
  // speckles of algae and wear
  for (let i = 0; i < 420; i++) {
    ctx.fillStyle = random() < 0.4 ? "rgba(220,215,150,.16)" : "rgba(5,10,0,.22)";
    ctx.beginPath(); ctx.arc(random() * 140 - 70, random() * 104 - 52, 0.4 + random() * 1.3, 0, TAU); ctx.fill();
  }
  // wet shine
  const shine = ctx.createRadialGradient(20, -22, 0, 20, -22, 34);
  shine.addColorStop(0, "rgba(220,250,240,.3)"); shine.addColorStop(1, "rgba(220,250,240,0)");
  ctx.fillStyle = shine;
  ctx.fillRect(-72, -56, 144, 112);
  ctx.restore();
  path(ctx, RIM);
  ctx.strokeStyle = "rgba(6,10,2,.7)"; ctx.lineWidth = 2; ctx.stroke();
}

// Paints the parts of one turtle, `scale` canvas pixels to a turtle unit. Each part is a canvas
// with the rectangle it covers, measured from its joint.
export function paintParts(kind, scale) {
  const random = seeded(7 + KINDS.indexOf(kind) * 101);
  const part = (x, y, w, h, paint) => {
    const c = document.createElement("canvas");
    c.width = Math.ceil(w * scale); c.height = Math.ceil(h * scale);
    const ctx = c.getContext("2d");
    ctx.scale(c.width / w, c.height / h);
    ctx.translate(-x, -y);
    paint(ctx);
    // a little water between the turtle and the eye
    ctx.globalCompositeOperation = "source-atop";
    ctx.fillStyle = "rgba(16,86,90,.17)";
    ctx.fillRect(x, y, w, h);
    return { c, x, y, w, h };
  };
  return {
    front: part(-12, -30, 88, 60, (ctx) => leg(ctx, kind, random, 64, 22)),
    hind: part(-12, -28, 68, 56, (ctx) => leg(ctx, kind, random, 44, 21)),
    head: part(-22, -22, 82, 44, (ctx) => head(ctx, kind, random)),
    tail: part(-38, -14, 48, 28, (ctx) => tail(ctx, kind, random)),
    shell: part(-74, -56, 148, 112, (ctx) => shell(ctx, kind, random)),
  };
}

const put = (ctx, p) => ctx.drawImage(p.c, p.x, p.y, p.w, p.h);

// Draws the whole turtle, centred on the origin. `pose` holds the angles of the moving parts:
// legs[0..3] are front right, front left, hind right, hind left, each {angle, spread}.
export function drawTurtle(ctx, parts, pose) {
  pose.legs.forEach(({ angle, spread }, i) => {
    const front = i < 2, side = i % 2 ? -1 : 1, [x, y] = front ? JOINTS.front : JOINTS.hind;
    ctx.save();
    ctx.translate(x, y * side);
    ctx.scale(1, side);
    ctx.rotate(angle);
    ctx.scale(1, spread); // a foot turns edge-on as it comes forward again
    put(ctx, front ? parts.front : parts.hind);
    ctx.restore();
  });
  for (const [part, joint, angle, out] of [[parts.tail, JOINTS.tail, pose.tail, 0], [parts.head, JOINTS.neck, pose.head, pose.neck]]) {
    ctx.save();
    ctx.translate(joint[0], joint[1]);
    ctx.rotate(angle);
    ctx.translate(out, 0);
    put(ctx, part);
    ctx.restore();
  }
  put(ctx, parts.shell);
}
