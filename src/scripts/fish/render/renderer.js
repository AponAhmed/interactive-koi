import { createGL } from "./webgl.js";
import { meshPositions } from "./mesh.js";
import { drawFish, drawShadow } from "./canvas2d.js";

export const SHADOW_RES = 0.2; // shadows are drawn small and stretched, which also softens them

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
  // if WebGL already claimed the shadow canvas but the fish canvas failed, skip shadows
  const sctx = useGL || glShadow ? null : shadowCanvas.getContext("2d");

  function resize(W, H, dpr) {
    fishCanvas.width = Math.round(W * dpr); fishCanvas.height = Math.round(H * dpr);
    shadowCanvas.width = Math.round(W * SHADOW_RES); shadowCanvas.height = Math.round(H * SHADOW_RES);
    if (sctx) sctx.setTransform(SHADOW_RES, 0, 0, SHADOW_RES, 0, 0);
  }

  // the WebGL layers; `order` is the school from smallest to biggest
  function draw(school, order, W, H) {
    if (useGL) {
      for (const f of school) meshPositions(f);
      glShadow.begin(W, H);
      for (const f of school) glShadow.draw(f, f.len * 0.05, f.len * 0.08, true);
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
