import { store } from "../utils/store.js";

// The food basket: how many pellets are left, shown as a pile in the corner.
const PILE = 12; // pellets drawn when full, whatever the basket holds
const PER_TAP = 3;

// capacity() is how many pellets a full basket holds
export function createBasket(button, capacity) {
  const pile = button.querySelector(".basket-food");
  const count = button.querySelector(".basket-count");
  const saved = store.read("food", capacity());
  let left = Number.isInteger(saved) && saved >= 0 ? Math.min(saved, capacity()) : capacity();

  // pellets stacked in rows, widest at the bottom
  const spots = [5, 4, 3].flatMap((n, row) => Array.from({ length: n }, (_, i) => [60 - (n - 1) * 8 + i * 16, 50 - row * 11]));
  pile.innerHTML = spots.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="8"/>`).join("");

  function show() {
    const drawn = Math.ceil((left / capacity()) * PILE);
    [...pile.children].forEach((dot, i) => dot.toggleAttribute("hidden", i >= drawn));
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
    // after the capacity changes
    resize() { change(Math.min(left, capacity())); },
    fill() {
      change(capacity());
      button.classList.remove("is-filled");
      void button.offsetWidth; // restart the bounce
      button.classList.add("is-filled");
    },
  };
}
