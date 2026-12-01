// Decides what is in the pond: the parent's choice, or in auto mode as much of it as the
// child's answers have brought so far.
import { arrivals, grownCounts, wantedCounts, wantedSizes } from "./elements.js";
import { store } from "../utils/store.js";

export function createGrowth(settings) {
  const saved = store.read("pond", {})?.answers;
  let answers = Number.isInteger(saved) && saved > 0 ? saved : 0;
  const save = () => store.write("pond", { answers });

  const wanted = () => wantedCounts(settings.counts);
  const unlocked = () => Math.min(arrivals(wanted()).length, Math.floor(answers / settings.every));
  const auto = () => settings.pondMode === "auto";

  return {
    // what to show now: { counts, sizes }
    current: () => ({
      counts: auto() ? grownCounts(wanted(), unlocked()) : wanted(),
      sizes: wantedSizes(settings.sizes),
    }),
    // call for each question answered; returns the kind of thing that now arrives, if one does
    answered() {
      if (!auto()) return null;
      const before = unlocked();
      // once everything is here there is nothing more to count
      if (before >= arrivals(wanted()).length) return null;
      answers++;
      save();
      return unlocked() > before ? arrivals(wanted())[before] : null;
    },
    // how far auto mode has come
    status() {
      const list = arrivals(wanted()), here = unlocked();
      return {
        here, total: list.length, next: list[here] ?? null,
        after: settings.every - (answers % settings.every),
      };
    },
    restart() { answers = 0; save(); },
  };
}
