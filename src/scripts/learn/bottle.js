import { store } from "../utils/store.js";

// The food bottle: a glass bottle in the corner, where the food level can be seen falling.
const PER_TAP = 3;

// pellets piled from the bottom up, rows shifted so they nestle together
const SPOTS = [6, 5, 6, 5, 6, 5, 4].flatMap((n, row) =>
  Array.from({ length: n }, (_, i) => [50 - (n - 1) * 5.8 + i * 11.6, 127 - row * 10.2]));

// capacity() is how many pellets a full bottle holds
export function createBottle(button, capacity) {
  const food = button.querySelector(".bottle-food");
  const count = button.querySelector(".bottle-count");
  const saved = store.read("food", capacity());
  let left = Number.isInteger(saved) && saved >= 0 ? Math.min(saved, capacity()) : capacity();

  // uneven sizes and places look like real food; the same each time, so it doesn't jump about
  food.innerHTML = SPOTS.map(([x, y], i) => {
    const wobble = (k) => Math.sin(i * k) * 1.1;
    return `<circle cx="${(x + wobble(12.9)).toFixed(1)}" cy="${(y + wobble(7.3)).toFixed(1)}" r="${(6.1 + wobble(4.7) * 0.5).toFixed(1)}" style="--n: ${i}"/>`;
  }).join("");

  function show() {
    // the level shows what share is left; the number says how many
    const drawn = Math.ceil((left / capacity()) * SPOTS.length);
    [...food.children].forEach((dot, i) => dot.toggleAttribute("hidden", i >= drawn));
    count.textContent = left;
    button.classList.toggle("is-empty", left === 0);
    button.setAttribute("aria-label", left ? `Food bottle, ${left} left` : "Food bottle is empty. Answer a question to fill it");
  }
  function change(value) {
    left = value;
    store.write("food", left);
    show();
  }
  // runs a one-off animation again from the start
  function play(name) {
    button.classList.remove("is-pouring", "is-filled");
    void button.offsetWidth;
    button.classList.add(name);
  }
  show();

  return {
    get left() { return left; },
    // takes a handful; returns how many pellets came out (0 when empty)
    take() {
      const n = Math.min(PER_TAP, left);
      if (n) { change(left - n); play("is-pouring"); }
      return n;
    },
    // after the capacity changes
    resize() { change(Math.min(left, capacity())); },
    fill() {
      change(capacity());
      play("is-filled");
    },
  };
}
