// The things in the pond that a parent can change, and the order they arrive in auto mode.
import { MOST_FISH } from "../fish/constants.js";

// `normal` is how many there are unless a parent chooses; `title` is shown when one arrives
export const ELEMENTS = [
  { id: "koi", name: "Koi", min: 1, max: MOST_FISH, normal: MOST_FISH, title: { en: "A new fish!", bn: "নতুন একটা মাছ!" } },
  { id: "turtles", name: "Turtles", min: 0, max: 4, normal: 2, title: { en: "A turtle!", bn: "একটা কচ্ছপ!" } },
  { id: "minnows", name: "Tiny fish (shoals)", min: 0, max: 3, normal: 3, title: { en: "Little fish!", bn: "ছোট ছোট মাছ!" } },
  { id: "pads", name: "Lily pad groups", min: 0, max: 3, normal: 3, title: { en: "Water lilies!", bn: "শাপলা!" } },
  { id: "hyacinths", name: "Water hyacinths", min: 0, max: 5, normal: 5, title: { en: "A water hyacinth!", bn: "কচুরিপানা!" } },
  { id: "branches", name: "Leafy branches", min: 0, max: 1, normal: 1, title: { en: "A leafy branch!", bn: "পাতার ডাল!" } },
];
export const SIZES = { small: 0.75, normal: 1, large: 1.3 };
export const MODES = ["manual", "auto"];
export const EVERY = [1, 2, 3, 5]; // right answers for each new thing, in auto mode

const START = { koi: 2, pads: 1 };  // what auto mode begins with
const ORDER = ["minnows", "hyacinths", "turtles", "koi", "pads", "branches"]; // then these in turn

// saved choices are checked, so old or damaged data can't break the pond
export const wantedCounts = (saved = {}) => Object.fromEntries(ELEMENTS.map(({ id, min, max, normal }) =>
  [id, Number.isInteger(saved[id]) ? Math.max(min, Math.min(max, saved[id])) : normal]));
export const wantedSizes = (saved = {}) => Object.fromEntries(ELEMENTS.map(({ id }) =>
  [id, Object.hasOwn(SIZES, saved[id]) ? saved[id] : "normal"]));

const starting = (wanted) => Object.fromEntries(Object.entries(wanted).map(([id, n]) => [id, Math.min(n, START[id] ?? 0)]));

// one entry for each thing still to arrive, going round the kinds until the pond is as chosen
export function arrivals(wanted) {
  const have = starting(wanted), list = [];
  for (let added = true; added;) {
    added = false;
    for (const id of ORDER) {
      if (have[id] >= wanted[id]) continue;
      have[id]++;
      list.push(id);
      added = true;
    }
  }
  return list;
}

// how many of each to show once `unlocked` things have arrived
export function grownCounts(wanted, unlocked) {
  const have = starting(wanted);
  for (const id of arrivals(wanted).slice(0, unlocked)) have[id]++;
  return have;
}
