// A soft-edged copy of the shape, blurred once so the shadow stays smooth at any size.
// The shape sits slightly inside the picture to leave room for the blur.
const SHADOW_W = 512, SHADOW_H = 256, SHADOW_BLUR = 18, INSET = 0.05;

function paintShadow(source) {
  const c = document.createElement("canvas");
  c.width = SHADOW_W; c.height = SHADOW_H;
  const ctx = c.getContext("2d");
  // draw off to the side and keep only the canvas shadow (works in every browser)
  ctx.shadowColor = "#000";
  ctx.shadowBlur = SHADOW_BLUR;
  ctx.shadowOffsetX = SHADOW_W;
  ctx.drawImage(source, SHADOW_W * (INSET - 1), SHADOW_H * INSET, SHADOW_W * (1 - 2 * INSET), SHADOW_H * (1 - 2 * INSET));
  return c;
}

// Load sprite images and copy each into a power-of-two canvas so mipmaps work everywhere.
// A picture listed more than once is loaded once; its entries share it.
export async function loadSprites(list, onProgress) {
  const sources = [...new Set(list.map((item) => item.src))];
  let done = 0;
  const tick = () => onProgress && onProgress(++done / sources.length);
  const load = (src) => new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      tick();
      const w = img.naturalWidth >= 1500 ? 2048 : 1024;
      const c = document.createElement("canvas");
      c.width = w; c.height = w / 2;
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      resolve({ src, canvas: c, shadow: paintShadow(c), aspect: img.naturalHeight / img.naturalWidth });
    };
    img.onerror = () => { tick(); console.warn("Koi sprite failed to load:", src); resolve(null); };
    img.src = src;
  });
  const loaded = (await Promise.all(sources.map(load))).filter(Boolean);
  loaded.forEach((sprite, index) => { sprite.index = index; });
  return list.map((item) => loaded.find((s) => s.src === item.src)).filter(Boolean);
}
