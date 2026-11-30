import { rand, pick, TAU } from "../../utils/math.js";
import { MARGIN } from "../layout.js";
import { sprite } from "../sprite.js";
import { paintFlower, paintDrop, paintVein } from "./parts.js";

export function paintPad(r, flower, dpr) {
  const size = Math.ceil((r + MARGIN) * 2);
  return sprite(size, size, dpr, (ctx) => {
    const c = size / 2;
    const gap = rand(0.1, 0.26); // half-angle of the slit, which lies along angle 0
    const p1 = rand(0, TAU), p2 = rand(0, TAU), p3 = rand(0, TAU);
    // wavy, slightly uneven outline; the two lobes round off beside the slit
    const edge = (a) => {
      const near = Math.min(a - gap, TAU - gap - a);
      const lobe = 1 - 0.09 * Math.exp(-near / 0.12);
      return r * lobe * (0.965 + 0.025 * Math.sin(2 * a + p1) + 0.012 * Math.sin(7 * a + p2) + 0.006 * Math.sin(17 * a + p3));
    };
    const outline = new Path2D();
    outline.moveTo(c, c);
    for (let i = 0; i <= 140; i++) {
      const a = gap + (i / 140) * (TAU - gap * 2);
      const x = c + Math.cos(a) * edge(a), y = c + Math.sin(a) * edge(a);
      if (i === 0) outline.quadraticCurveTo(c + r * 0.45, c + r * 0.015, x, y);
      else outline.lineTo(x, y);
    }
    outline.quadraticCurveTo(c + r * 0.45, c - r * 0.015, c, c);
    outline.closePath();

    const [heart, body, rim] = pick([
      ["#8CA63A", "#4E7A24", "#2C4F17"],
      ["#79982F", "#3F6B1F", "#223F14"],
      ["#A0A83C", "#5F8128", "#38541A"],
    ]);
    const g = ctx.createRadialGradient(c, c, 0, c, c, r);
    g.addColorStop(0, heart);
    g.addColorStop(0.55, body);
    g.addColorStop(1, rim);
    ctx.fillStyle = g;
    ctx.fill(outline);

    ctx.save();
    ctx.clip(outline);
    // mottled skin
    for (let i = 0; i < r * 14; i++) {
      const a = rand(0, TAU), d = Math.sqrt(Math.random()) * r;
      ctx.fillStyle = pick(["rgba(190,200,70,.13)", "rgba(20,50,8,.15)", "rgba(120,160,45,.14)"]);
      ctx.beginPath(); ctx.arc(c + Math.cos(a) * d, c + Math.sin(a) * d, rand(0.5, r * 0.045), 0, TAU); ctx.fill();
    }
    // yellowed and browned patches, mostly toward the rim
    for (let i = 0; i < 7; i++) {
      const a = rand(0, TAU), d = r * rand(0.55, 1), s = r * rand(0.08, 0.26);
      const x = c + Math.cos(a) * d, y = c + Math.sin(a) * d;
      const tone = pick(["170,150,40", "130,90,25", "95,60,20"]);
      const spot = ctx.createRadialGradient(x, y, 0, x, y, s);
      spot.addColorStop(0, `rgba(${tone},.55)`);
      spot.addColorStop(1, `rgba(${tone},0)`);
      ctx.fillStyle = spot;
      ctx.beginPath(); ctx.arc(x, y, s, 0, TAU); ctx.fill();
    }
    // forked veins, each with a shaded furrow beside it
    const veins = 15;
    for (let i = 0; i < veins; i++) {
      const a = gap + ((i + 0.5) / veins) * (TAU - gap * 2) + rand(-0.07, 0.07);
      const len = edge(a) * rand(0.86, 0.97), w = r * 0.018;
      paintVein(ctx, c + 1, c + 1.5, a, len, w, "rgba(15,40,5,.22)");
      const mid = paintVein(ctx, c, c, a, len, w, "rgba(196,214,112,.5)");
      for (const side of [-1, 1]) {
        paintVein(ctx, mid.x, mid.y, a + side * rand(0.2, 0.34), len * rand(0.3, 0.46), w * 0.45, "rgba(190,212,110,.32)");
      }
    }
    // waxy shine across the upper left
    const shine = ctx.createLinearGradient(c - r, c - r, c + r, c + r);
    shine.addColorStop(0, "rgba(235,250,210,.2)");
    shine.addColorStop(0.45, "rgba(235,250,210,0)");
    shine.addColorStop(1, "rgba(5,20,0,.3)");
    ctx.fillStyle = shine;
    ctx.fillRect(c - r * 1.2, c - r * 1.2, r * 2.4, r * 2.4);
    // dry brown margin
    ctx.strokeStyle = "rgba(105,75,20,.4)";
    ctx.lineWidth = r * 0.07;
    ctx.stroke(outline);
    ctx.restore();

    // thin curled edge catching the light
    ctx.strokeStyle = "rgba(185,200,95,.55)";
    ctx.lineWidth = 1;
    ctx.stroke(outline);
    ctx.fillStyle = "rgba(190,205,100,.8)";
    ctx.beginPath(); ctx.arc(c, c, r * 0.035, 0, TAU); ctx.fill();

    for (let i = 0; i < 4; i++) {
      const a = rand(0.6, TAU - 0.6), d = r * rand(0.3, 0.75);
      paintDrop(ctx, c + Math.cos(a) * d, c + Math.sin(a) * d, rand(1.2, Math.max(1.6, r * 0.06)));
    }
    if (flower) paintFlower(ctx, c - r * 0.28, c, r * 0.62);
  });
}
