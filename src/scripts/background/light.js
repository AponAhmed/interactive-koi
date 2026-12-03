import { reducedMotion } from "../utils/motion.js";
import { pace } from "../pond/pace.js";

// The six drifting patches of light from koi-pond.html. They are soft, so a canvas an eighth
// of the screen size, stretched, looks the same and costs little.
const SHRINK = 8;

export function initLight(light) {
  const lctx = light.getContext("2d");
  let drawn = -Infinity;

  function shine(t) {
    const W = Math.ceil(light.clientWidth / SHRINK), H = Math.ceil(light.clientHeight / SHRINK);
    if (light.width !== W || light.height !== H) { light.width = W; light.height = H; }
    lctx.clearRect(0, 0, W, H);
    lctx.globalCompositeOperation = "lighter";
    for (let i = 0; i < 6; i++) {
      const x = W * (0.5 + 0.42 * Math.sin(t * 0.00007 * (i + 1) + i * 1.7));
      const y = H * (0.5 + 0.42 * Math.cos(t * 0.00005 * (i + 2) + i * 2.3));
      const r = Math.max(W, H) * (0.18 + 0.05 * Math.sin(t * 0.0003 + i));
      const g = lctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, "rgba(120,200,190,0.09)");
      g.addColorStop(1, "rgba(120,200,190,0)");
      lctx.fillStyle = g;
      lctx.fillRect(x - r, y - r, r * 2, r * 2);
    }
  }

  function glimmer(now) {
    requestAnimationFrame(glimmer);
    // 30 redraws a second, half that on a slow machine, and 8 when saving; none while covered
    const slow = light.parentElement.classList.contains("is-low");
    if (now - drawn < (pace.saving ? 125 : slow ? 62 : 29) || (pace.covered && drawn > 0)) return;
    drawn = now;
    shine(reducedMotion.matches ? 0 : now);
  }
  requestAnimationFrame(glimmer);
}
