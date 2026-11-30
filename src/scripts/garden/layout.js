// What grows in the pond and where.

// Lily pad groups: centre (fraction of the screen), number of pads, number of flowers.
export const GROUPS = [
  { x: 0.17, y: 0.44, pads: 5, flowers: 2 },
  { x: 0.83, y: 0.62, pads: 4, flowers: 1 },
  { x: 0.52, y: 0.13, pads: 3, flowers: 1 },
];
export const SIZES = [64, 52, 43, 35, 28]; // pad radius within a group, largest first

// Branches, bunched into one group in the bottom left corner: where each one starts
// (fraction of the screen), the way it points, and its size. Later ones lie on top.
export const BRANCHES = [
  { x: 0.01, y: 1, angle: -76, k: 0.8 },   // standing up
  { x: 0, y: 0.97, angle: -12, k: 0.95 },  // along the bottom
  { x: 0, y: 1, angle: -42, k: 1.2 },      // longest, through the middle
];

// Water hyacinths drift freely around the pond.
export const HYACINTHS = 5;
export const BLOOMS = 2; // how many of them are flowering

// Shadows match the fish: deep blue-black, soft edged, cast down and to the right.
export const SHADOW = { color: "rgba(0,10,12,.5)", blur: 14, x: 16, y: 24 };
export const MARGIN = 28; // empty border around each painting so the blur isn't clipped
