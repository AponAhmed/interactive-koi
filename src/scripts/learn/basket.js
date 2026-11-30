import { store } from "../utils/store.js";

// The food basket: how many pellets are left, shown as a pile in the corner.
export const FULL = 12;
const PER_TAP = 3;

export function createBasket(button) {
  const pile = button.querySelector(".basket-food");
  const count = button.querySelector(".basket-count");
  const saved = store.read("food", FULL);
  let left = Number.isInteger(saved) && saved >= 0 && saved <= FULL ? saved : FULL;

  // pellets stacked in rows, widest at the bottom
  const spots = [5, 4, 3].flatMap((n, row) => Array.from({ length: n }, (_, i) => [60 - (n - 1) * 8 + i * 16, 50 - row * 11]));
  pile.innerHTML = spots.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="8"/>`).join("");

  function show() {
    [...pile.children].forEach((dot, i) => dot.toggleAttribute("hidden", i >= left));
    count.textContent = left;
    button.classList.toggle("is-empty", left === 0);
    button.setAttribute("aria-label", left ? `Food basket, ${left} left` : "Food basket is empty. Answer a question to fill it");
  }
  function change(value) {
    left = value;
    store.write("food", left);
    show();
  }
  show();

  return {
    get left() { return left; },
    // takes a handful; returns how many pellets came out (0 when empty)
    take() {
      const n = Math.min(PER_TAP, left);
      if (n) change(left - n);
      return n;
    },
    fill() {
      change(FULL);
      button.classList.remove("is-filled");
      void button.offsetWidth; // restart the bounce
      button.classList.add("is-filled");
    },
  };
}
