// Announces something new in the pond: a banner, and its name spoken.
import { ELEMENTS } from "../pond/elements.js";

const SHOWN_FOR = 3500; // ms

export function createArrival({ banner, settings, speech }) {
  let timer = 0;
  return {
    show(id) {
      const { says } = ELEMENTS.find((e) => e.id === id);
      banner.innerHTML = settings.languages.map((l) => `<span lang="${l}">${says[l]}</span>`).join("");
      banner.hidden = false;
      speech.say(says, settings.languages);
      clearTimeout(timer);
      timer = setTimeout(() => { banner.hidden = true; }, SHOWN_FOR);
    },
  };
}
