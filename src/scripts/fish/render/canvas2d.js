import { TAU } from "../../utils/math.js";
import { smoothClosed } from "../../utils/canvas.js";
import { N, BODY } from "../constants.js";
import { at } from "../spine.js";

// Koi drawn in code, used when there are no images or no WebGL.
function bodyPath(ctx, f) {
  const L = [], R = [];
  for (let i = 0; i < N; i++) {
    const s = at(f, i / (N - 1));
    L.push({ x: s.x + s.nx * s.w, y: s.y + s.ny * s.w });
    R.push({ x: s.x - s.nx * s.w, y: s.y - s.ny * s.w });
  }
  const h = at(f, 0), fx = Math.cos(h.ang), fy = Math.sin(h.ang);
  const nose = { x: h.x + fx * f.width * 0.55, y: h.y + fy * f.width * 0.55 };
  ctx.beginPath();
  smoothClosed(ctx, [nose, ...L, ...R.reverse()]);
}

function petal(ctx, bx, by, ang, length, breadth) {
  const dx = Math.cos(ang), dy = Math.sin(ang), nx = -dy, ny = dx;
  const tx = bx + dx * length, ty = by + dy * length;
  ctx.moveTo(bx, by);
  ctx.bezierCurveTo(
    bx + dx * length * 0.25 + nx * breadth * 1.1, by + dy * length * 0.25 + ny * breadth * 1.1,
    tx + nx * breadth * 0.9 - dx * length * 0.15, ty + ny * breadth * 0.9 - dy * length * 0.15,
    tx, ty);
  ctx.bezierCurveTo(
    tx - nx * breadth * 0.15, ty - ny * breadth * 0.15,
    bx + dx * length * 0.35 - nx * breadth * 0.2, by + dy * length * 0.35 - ny * breadth * 0.2,
    bx, by);
}

function fins(f) {
  const out = [];
  const flap = Math.sin(f.phase * 0.6) * 0.16;
  for (const s of [1, -1]) {
    const p = at(f, 0.2);
    out.push({ x: p.x + p.nx * s * p.w * 0.75, y: p.y + p.ny * s * p.w * 0.75,
      ang: p.ang + s * (Math.PI / 2 + 0.6 + flap * s - f.turnVel * 0.12 * s), L: f.len * 0.17, B: f.len * 0.055 * s });
    const q = at(f, 0.56);
    out.push({ x: q.x + q.nx * s * q.w * 0.7, y: q.y + q.ny * s * q.w * 0.7,
      ang: q.ang + s * (Math.PI / 2 + 0.85 - flap * 0.5 * s), L: f.len * 0.085, B: f.len * 0.03 * s });
  }
  return out;
}

function tailPath(ctx, f) {
  const b = at(f, 1);
  const swing = Math.sin(f.phase - TAU * 0.85 - 0.7) * 0.32;
  const back = b.ang + Math.PI + swing;
  const L = f.len * (1 - BODY) * 1.15;
  const pt = (a, r) => ({ x: b.x + Math.cos(back + a) * r, y: b.y + Math.sin(back + a) * r });
  const tipA = pt(0.48, L), tipB = pt(-0.48, L), notch = pt(0, L * 0.5);
  const cA1 = pt(0.75, L * 0.45), cA2 = pt(0.22, L * 0.95);
  const cB1 = pt(-0.22, L * 0.95), cB2 = pt(-0.75, L * 0.45);
  ctx.moveTo(b.x, b.y);
  ctx.quadraticCurveTo(cA1.x, cA1.y, tipA.x, tipA.y);
  ctx.quadraticCurveTo(cA2.x, cA2.y, notch.x, notch.y);
  ctx.quadraticCurveTo(cB1.x, cB1.y, tipB.x, tipB.y);
  ctx.quadraticCurveTo(cB2.x, cB2.y, b.x, b.y);
  return { b, back, L };
}

export function drawShadow(ctx, f) {
  ctx.beginPath();
  for (const fn of fins(f)) petal(ctx, fn.x, fn.y, fn.ang, fn.L, fn.B);
  tailPath(ctx, f);
  ctx.fill();
  bodyPath(ctx, f);
  ctx.fill();
}

export function drawFish(ctx, f) {
  const v = f.variety;
  // fins and tail sit under the body
  ctx.fillStyle = v.fin;
  ctx.strokeStyle = v.ray;
  ctx.lineWidth = 1;
  for (const fn of fins(f)) {
    ctx.beginPath(); petal(ctx, fn.x, fn.y, fn.ang, fn.L, fn.B); ctx.fill();
    ctx.beginPath();
    for (let k = -1; k <= 1; k++) {
      const a = fn.ang + k * 0.12 + (fn.B > 0 ? 0.1 : -0.1);
      ctx.moveTo(fn.x, fn.y);
      ctx.lineTo(fn.x + Math.cos(a) * fn.L * 0.85, fn.y + Math.sin(a) * fn.L * 0.85);
    }
    ctx.stroke();
  }
  ctx.beginPath();
  const tail = tailPath(ctx, f);
  ctx.fill();
  ctx.beginPath();
  for (let k = -3; k <= 3; k++) {
    const a = tail.back + k * 0.13;
    const r = tail.L * (0.75 - Math.abs(k) * 0.02);
    ctx.moveTo(tail.b.x, tail.b.y);
    ctx.lineTo(tail.b.x + Math.cos(a) * r, tail.b.y + Math.sin(a) * r);
  }
  ctx.stroke();

  // body
  bodyPath(ctx, f);
  ctx.fillStyle = v.base;
  ctx.fill();
  ctx.save();
  ctx.clip();
  for (const p of f.patches) {
    const s = at(f, p.t);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(s.x + s.nx * p.s * s.w, s.y + s.ny * p.s * s.w, p.r * s.w, 0, TAU);
    ctx.fill();
  }
  // scale texture
  ctx.strokeStyle = "rgba(10,20,40,.1)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let t = 0.12; t < 0.95; t += 0.055) {
    const s = at(f, t), r = Math.max(2, f.width * 0.16);
    for (let k = -2; k <= 2; k++) {
      const o = (k * 0.35 + ((Math.round(t / 0.055) % 2) * 0.17)) * s.w;
      const cx = s.x + s.nx * o, cy = s.y + s.ny * o;
      const back = s.ang + Math.PI;
      ctx.moveTo(cx + Math.cos(back - 1) * r, cy + Math.sin(back - 1) * r);
      ctx.arc(cx, cy, r, back - 1, back + 1, false);
    }
  }
  ctx.stroke();
  // rounded volume: dark rim, light ridge
  bodyPath(ctx, f);
  ctx.lineWidth = f.width * 0.5;
  ctx.strokeStyle = "rgba(8,18,40,.22)";
  ctx.stroke();
  ctx.beginPath();
  for (let t = 0.04; t <= 0.85; t += 0.05) {
    const s = at(f, t);
    t === 0.04 ? ctx.moveTo(s.x, s.y) : ctx.lineTo(s.x, s.y);
  }
  ctx.lineCap = "round";
  ctx.lineWidth = f.width * (v.sheen ? 0.7 : 0.45);
  ctx.strokeStyle = v.sheen ? "rgba(255,240,200,.35)" : "rgba(255,255,255,.16)";
  ctx.stroke();
  ctx.restore();

  // dorsal fin
  ctx.beginPath();
  for (let t = 0.3; t <= 0.64; t += 0.04) {
    const s = at(f, t);
    t === 0.3 ? ctx.moveTo(s.x, s.y) : ctx.lineTo(s.x, s.y);
  }
  ctx.lineCap = "round";
  ctx.lineWidth = f.width * 0.16;
  ctx.strokeStyle = v.dorsal;
  ctx.stroke();

  // eyes
  const e = at(f, 0.05);
  for (const s of [1, -1]) {
    const ex = e.x + e.nx * s * e.w * 0.62, ey = e.y + e.ny * s * e.w * 0.62;
    ctx.fillStyle = "#14161c";
    ctx.beginPath(); ctx.arc(ex, ey, Math.max(1.6, f.width * 0.1), 0, TAU); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,.7)";
    ctx.beginPath(); ctx.arc(ex - 0.6, ey - 0.6, Math.max(0.6, f.width * 0.035), 0, TAU); ctx.fill();
  }
}
