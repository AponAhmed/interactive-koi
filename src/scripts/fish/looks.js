// Looks applied when one painted image is reused for several fish.
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
export const LOOKS = [
  { patch: null, tint: [1, 1, 1] },                         // original
  { patch: hex("#F2A23A"), tint: [1.0, 0.97, 0.9] },        // gold patches, warm cream body
  { patch: hex("#24252B"), tint: [0.96, 0.98, 1.0] },       // sumi: black patches, cool pearl body
  { patch: hex("#B81E2C"), tint: [1.0, 0.95, 0.9] },        // deep crimson
  { patch: hex("#F3D7C2"), tint: [1.0, 0.99, 0.97] },       // platinum: patches fade to pale peach
];
