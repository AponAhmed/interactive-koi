import { store } from "../utils/store.js";

const KNOWN_AFTER = 2; // right at the first try this many times running counts as learned
const empty = () => ({ items: {}, stats: {}, solved: 0, last: null });

// How well each item is known. A miss makes it come back sooner; getting it first time, later.
export function createProgress() {
  let data = { ...empty(), ...store.read("progress", {}) };
  if (!data.items || typeof data.items !== "object") data = empty();
  const save = () => store.write("progress", data);
  const weightOf = (key) => data.items[key] ?? 1;

  return {
    weightOf,
    get last() { return data.last; },
    get solved() { return data.solved; },
    // "new", "seen", "practise" (missed last time) or "learned"
    status(key) {
      const s = data.stats[key];
      if (!s) return "new";
      if (!s.streak) return "practise";
      return s.streak >= KNOWN_AFTER ? "learned" : "seen";
    },
    asked(key) { data.last = key; save(); },
    // misses: wrong answers before the right one
    answered(key, misses) {
      const next = misses ? weightOf(key) + 2 : weightOf(key) * 0.6;
      data.items[key] = Math.max(0.3, Math.min(6, next));
      const s = data.stats[key] ?? { streak: 0, missed: 0 };
      data.stats[key] = misses ? { streak: 0, missed: s.missed + 1 } : { streak: s.streak + 1, missed: s.missed };
      data.solved++;
      save();
    },
    reset() { data = empty(); save(); },
  };
}
