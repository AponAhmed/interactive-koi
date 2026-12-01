import { createGL } from "./webgl.js";
import { meshPositions } from "./mesh.js";
import { drawFish, drawShadow } from "./canvas2d.js";
import { height } from "../spine.js";

const DRAWN_SHADOW_RES = 0.2; // drawn koi: a tiny canvas, stretched, is what softens their shadows

// With sprites + WebGL the koi and their shadows are painted textures;
// otherwise they are drawn in 2D, the koi themselves on the surface layer.
export function createFishRenderer({ fishCanvas, shadowCanvas, surface, sprites }) {
  let painted = sprites;
  let glShadow = null, glFish = null;
  if (painted.length) {
    try {
      glShadow = createGL(shadowCanvas, painted);
      glFish = glShadow && createGL(fishCanvas, painted);
    } catch (err) {
      // e.g. page opened from file:// — the browser blocks image pixels; serve over http instead
      console.warn("Painted koi unavailable, using drawn koi:", err);
    }
    if (!glShadow || !glFish) painted = [];
  }
  const useGL = painted.length > 0;
  // the graphics card has its own copy of the pictures now, so these can be let go
  if (useGL) for (const s of painted) s.canvas.width = s.shadow.width = 0;
  // if WebGL already claimed the shadow canvas but the fish canvas failed, skip shadows
  const sctx = useGL || glShadow ? null : shadowCanvas.getContext("2d");

  function resize(W, H, dpr) {
    fishCanvas.width = Math.round(W * dpr); fishCanvas.height = Math.round(H * dpr);
    // painted shadows are blurred already, so they only need enough pixels to look smooth
    const res = useGL ? Math.max(0.35, Math.min(0.75, dpr * 0.35)) : DRAWN_SHADOW_RES;
    shadowCanvas.width = Math.round(W * res); shadowCanvas.height = Math.round(H * res);
    if (sctx) sctx.setTransform(res, 0, 0, res, 0, 0);
  }

  // the WebGL layers; `order` is the school from smallest to biggest
  function draw(school, order, W, H) {
    if (useGL) {
      for (const f of school) meshPositions(f);
      glShadow.begin(W, H);
      for (const f of school) {
        const far = 1 + height(f) * 2.5;
        glShadow.draw(f, f.len * 0.05 * far, f.len * 0.08 * far, true);
      }
      glFish.begin(W, H);
      for (const f of order) glFish.draw(f, 0, 0, false);
    } else if (sctx) {
      // shadows on the pond floor
      sctx.clearRect(0, 0, W, H);
      sctx.fillStyle = "rgba(0,10,12,.5)";
      for (const f of school) {
        sctx.save();
        sctx.translate(f.len * 0.07, f.len * 0.11);
        drawShadow(sctx, f);
        sctx.restore();
      }
    }
  }

  // drawn koi go on the surface layer
  const drawOnSurface = (order) => { if (!useGL) for (const f of order) drawFish(surface, f); };

  return { painted, useGL, resize, draw, drawOnSurface };
}
