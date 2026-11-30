import { rand } from "../utils/math.js";

// Colourings for koi that are drawn in code
const RED = "#E4402B";
function blobs(color, count, tMin, tMax, spread) {
  const out = [];
  for (let i = 0; i < count; i++) {
    const t = rand(tMin, tMax), s = rand(-spread, spread), r = rand(0.55, 0.95);
    for (let k = 0; k < 4; k++) {
      out.push({ t: t + rand(-0.05, 0.05), s: s + rand(-0.3, 0.3), r: r * rand(0.6, 1), color });
    }
  }
  return out;
}
export const VARIETIES = [
  { // kohaku: white with red patches
    base: "#F5EFE7", dorsal: "rgba(255,255,255,.55)",
    fin: "rgba(246,238,230,.62)", ray: "rgba(255,255,255,.4)",
    patches: () => blobs(RED, 3, 0.04, 0.7, 0.45),
  },
  { // tancho: white with a single red crown
    base: "#F4F0EA", dorsal: "rgba(255,255,255,.55)",
    fin: "rgba(240,236,232,.6)", ray: "rgba(255,255,255,.4)",
    patches: () => [{ t: 0.08, s: 0, r: 0.62, color: RED }],
  },
  { // showa: black with red and white
    base: "#1D1F26", dorsal: "rgba(60,64,78,.8)",
    fin: "rgba(40,42,52,.55)", ray: "rgba(230,230,240,.25)",
    patches: () => [...blobs(RED, 2, 0.05, 0.55, 0.4), ...blobs("#F1ECE4", 2, 0.1, 0.7, 0.7)],
  },
  { // ogon: metallic gold
    base: "#E7AE45", dorsal: "rgba(255,226,150,.7)",
    fin: "rgba(240,190,90,.55)", ray: "rgba(255,236,180,.45)",
    patches: () => [],
    sheen: true,
  },
  { // asagi: blue-grey back with orange flanks
    base: "#8FA4BC", dorsal: "rgba(200,214,230,.6)",
    fin: "rgba(232,120,70,.55)", ray: "rgba(255,200,160,.4)",
    patches: () => [
      { t: 0.03, s: 0, r: 0.7, color: "#E9ECEF" },
      ...blobs("#E2703A", 2, 0.15, 0.65, 0).map((p, i) => ({ ...p, s: i % 2 ? 1 : -1 })),
    ],
  },
];
