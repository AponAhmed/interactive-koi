import { store } from "../utils/store.js";

// What a parent can choose. Saved on this device only.
export const AGES = [2, 3, 4, 5];
export const LANGUAGES = ["en", "bn", "both"];
const DEFAULTS = { learning: true, age: 3, lang: "both" };

export function createSettings() {
  const saved = { ...DEFAULTS, ...store.read("settings", {}) };
  const values = {
    learning: saved.learning !== false,
    age: AGES.includes(saved.age) ? saved.age : DEFAULTS.age,
    lang: LANGUAGES.includes(saved.lang) ? saved.lang : DEFAULTS.lang,
  };
  const listeners = [];
  return {
    get learning() { return values.learning; },
    get age() { return values.age; },
    get lang() { return values.lang; },
    // the languages to show and speak, in order
    get languages() { return values.lang === "both" ? ["en", "bn"] : [values.lang]; },
    set(key, value) {
      values[key] = value;
      store.write("settings", values);
      for (const tell of listeners) tell(key);
    },
    onChange(listener) { listeners.push(listener); },
  };
}
