import { SHADOW } from "./layout.js";

// Every leaf and its blurred shadow is painted once into its own small canvas,
// then only moved and turned, so frames stay cheap.

// Paint something once, and make its blurred shadow from the same shape.
export function sprite(w, h, dpr, paint) {
  const sheet = (res) => {
    const c = document.createElement("canvas");
    c.width = Math.ceil(w * res); c.height = Math.ceil(h * res);
    return c;
  };
  // a blurred shadow needs very few pixels
  const low = 0.35;
  const art = sheet(dpr), shadow = sheet(low);
  const actx = art.getContext("2d");
  actx.scale(dpr, dpr);
  paint(actx);
  // Draw the art off-canvas and keep only its canvas shadow (works in every browser).
  const sctx = shadow.getContext("2d");
  sctx.shadowColor = SHADOW.color;
  sctx.shadowBlur = SHADOW.blur * low;
  sctx.shadowOffsetX = shadow.width;
  sctx.drawImage(art, -shadow.width, 0, w * low, h * low);
  return { art, shadow, w, h };
}
