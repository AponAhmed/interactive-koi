import { store } from "../utils/store.js";

// How well each item is known. A miss makes it come back sooner; getting it first time, later.
export function createProgress() {
  let data = store.read("progress", { items: {}, solved: 0, last: null });
  if (!data || typeof data.items !== "object") data = { items: {}, solved: 0, last: null };
  const save = () => store.write("progress", data);
  const weightOf = (key) => data.items[key] ?? 1;

  return {
    weightOf,
    get last() { return data.last; },
    get solved() { return data.solved; },
    asked(key) { data.last = key; save(); },
    // misses: wrong answers before the right one
    answered(key, misses) {
      const next = misses ? weightOf(key) + 2 : weightOf(key) * 0.6;
      data.items[key] = Math.max(0.3, Math.min(6, next));
      data.solved++;
      save();
    },
    reset() { data = { items: {}, solved: 0, last: null }; save(); },
  };
}
