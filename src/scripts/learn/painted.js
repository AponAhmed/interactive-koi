// Pictures painted in the browser with the pond's own art: koi in any colour, lotus flowers,
// leaves and food pellets. pictures.js leaves an empty <canvas data-art="…"> for each.
import { paintFlower } from "../garden/paint/parts.js";
import { paintLeaf } from "../garden/paint/branch.js";
import { paintPellets } from "../effects/pellets.js";

const KOI = "images/koi-4.png"; // one colour all over, so it recolours cleanly
const BASE = 0.54;               // its usual brightness (0 to 1)
let koi = null; // loads once
const koiImage = () => (koi ??= new Promise((resolve, reject) => {
  const img = new Image();
  img.onload = () => resolve(img);
  img.onerror = () => { koi = null; reject(new Error("koi picture failed to load")); };
  img.src = KOI;
}));

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

// The koi painted one colour all over, keeping its scales, fins and shading.
async function paintKoi(canvas, colour) {
  const img = await koiImage();
  canvas.width = 480; canvas.height = Math.round(480 * (img.height / img.width));
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  const frame = ctx.getImageData(0, 0, canvas.width, canvas.height), d = frame.data, c = rgb(colour);
  for (let i = 0; i < d.length; i += 4) {
    const light = (0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]) / 255;
    if (light < 0.2) continue; // the eyes stay dark
    // darker than usual shades the colour down; brighter lifts it towards white
    const shade = Math.min(1, light / BASE);
    const shine = Math.max(0, (light - BASE) / (1 - BASE)) * 0.8;
    for (let k = 0; k < 3; k++) d[i + k] = c[k] * shade + (255 - c[k] * shade) * shine;
  }
  ctx.putImageData(frame, 0, 0);
}

function square(canvas, size = 200) {
  canvas.width = canvas.height = size;
  return canvas.getContext("2d");
}

const PAINTERS = {
  fish: (canvas) => paintKoi(canvas, canvas.dataset.colour),
  flower: (canvas) => paintFlower(square(canvas), 100, 100, 94),
  leaf: (canvas) => paintLeaf(square(canvas), 22, 178, -Math.PI / 4, 196),
  pellet: (canvas) => square(canvas, 96).drawImage(paintPellets()[0], 0, 0, 96, 96),
};

// paints every picture waiting inside `root`
export function paintArt(root) {
  for (const canvas of root.querySelectorAll("canvas[data-art]")) {
    Promise.resolve(PAINTERS[canvas.dataset.art](canvas)).catch((err) => console.warn(err.message));
  }
}
