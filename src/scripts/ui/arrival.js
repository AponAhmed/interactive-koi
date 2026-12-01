// Shows a banner naming something new in the pond. (Its sound is played by main.js.)
import { ELEMENTS } from "../pond/elements.js";

const SHOWN_FOR = 3500; // ms

export function createArrival({ banner, settings }) {
  let timer = 0;
  return {
    show(id) {
      const { title } = ELEMENTS.find((e) => e.id === id);
      banner.innerHTML = settings.languages.map((l) => `<span lang="${l}">${title[l]}</span>`).join("");
      banner.hidden = false;
      clearTimeout(timer);
      timer = setTimeout(() => { banner.hidden = true; }, SHOWN_FOR);
    },
  };
}
