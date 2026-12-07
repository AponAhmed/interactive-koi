import { store } from "../utils/store.js";
import { MODES, EVERY } from "../pond/elements.js";

// What a parent can choose. Saved on this device only.
export const AGES = [2, 3, 4, 5];
export const LANGUAGES = ["en", "bn", "both"];
export const BOTTLES = [6, 12, 18]; // pellets in a full food bottle
export const CHOICES = [0, 2, 3, 4]; // 0: by age
export const RATES = { slow: 0.7, normal: 0.9 };        // device voices
export const CLIP_RATES = { slow: 0.92, normal: 1.06 }; // recorded voices

const DEFAULTS = { learning: true, age: 3, lang: "both", bottle: 12, choices: 0, rate: "slow", off: [], voiceEn: "", voiceBn: "", pondMode: "manual", every: 3, counts: {}, sizes: {}, power: "auto" };

// saved values are checked, so old or damaged data can't break the game
const VALID = {
  learning: (v) => typeof v === "boolean",
  age: (v) => AGES.includes(v),
  lang: (v) => LANGUAGES.includes(v),
  bottle: (v) => BOTTLES.includes(v),
  choices: (v) => CHOICES.includes(v),
  rate: (v) => v in RATES,
  off: (v) => Array.isArray(v),
  voiceEn: (v) => typeof v === "string",
  voiceBn: (v) => typeof v === "string",
  pondMode: (v) => MODES.includes(v),
  power: (v) => ["auto", "smooth", "saver"].includes(v),
  every: (v) => EVERY.includes(v),
  counts: (v) => !!v && typeof v === "object",
  sizes: (v) => !!v && typeof v === "object",
};

export function createSettings() {
  const saved = store.read("settings", {}) ?? {};
  saved.bottle ??= saved.basket; // its name in earlier versions
  const values = Object.fromEntries(Object.entries(DEFAULTS)
    .map(([key, fallback]) => [key, VALID[key](saved[key]) ? saved[key] : fallback]));
  const listeners = [];
  return {
    get learning() { return values.learning; },
    get age() { return values.age; },
    get lang() { return values.lang; },
    get bottle() { return values.bottle; },
    get choices() { return values.choices; },
    get rate() { return values.rate; },
    get off() { return values.off; },
    get voiceEn() { return values.voiceEn; },
    get voiceBn() { return values.voiceBn; },
    get pondMode() { return values.pondMode; },
    get every() { return values.every; },
    get counts() { return values.counts; },
    get sizes() { return values.sizes; },
    get power() { return values.power; },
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
