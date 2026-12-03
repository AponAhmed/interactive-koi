// How hard the pond works. A phone drawing a full screen 60 times a second gets hot, so there it
// draws less often, less still when nobody has touched it for a while, and hardly at all while a
// question or the settings cover it.
const RESTING_AFTER = 60000; // ms without a touch

const handheld = window.matchMedia("(pointer: coarse)");
let choice = () => "auto";
let touched = performance.now();

for (const type of ["pointerdown", "pointermove", "keydown"]) {
  window.addEventListener(type, () => { touched = performance.now(); }, { capture: true, passive: true });
}

export const pace = {
  // `setting` returns the parent's choice: "auto", "smooth" or "saver"
  follow(setting) { choice = setting; },
  // true when battery and warmth matter more than the last bit of smoothness
  get saving() { return choice() === "saver" || (choice() === "auto" && handheld.matches); },
  get covered() { return !!document.querySelector(".overlay:not([hidden])"); },
  get resting() { return performance.now() - touched > RESTING_AFTER; },
  // frames to draw each second, just now
  get rate() {
    if (this.covered) return this.saving ? 12 : 20;
    if (!this.saving) return 60;
    return this.resting ? 20 : 30;
  },
};
