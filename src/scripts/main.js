import { initFloor } from "./background/floor.js";
import { initLight } from "./background/light.js";
import { createPond } from "./pond/pond.js";
import { sound } from "./audio/sound.js";
import { initSoundButton, initFullscreenButton } from "./ui/controls.js";
import { createLoader } from "./ui/loader.js";
import { initInput } from "./ui/input.js";
import { initInstall } from "./ui/install.js";
import { initParentPanel } from "./ui/parent.js";
import { createSpeech } from "./audio/speech.js";
import { createSettings, RATES } from "./learn/settings.js";
import { createLessons } from "./learn/lessons.js";
import { KOI } from "./koi.js";

const $ = (id) => document.getElementById(id);

initFloor($("floor-canvas"));
initLight($("light-canvas"));
initSoundButton($("sound"), sound);
initFullscreenButton($("fullscreen"));
initInstall({
  button: $("install"), card: $("install-card"), text: $("install-text"),
  accept: $("install-yes"), dismiss: $("install-no"),
});

const loader = createLoader({ loader: $("loader"), bar: $("loader-bar"), percent: $("loader-percent") });

let pond = null; // ready once the koi images have loaded

const settings = createSettings();
const speech = createSpeech({
  enabled: () => sound.on,
  options: () => ({ rate: RATES[settings.rate], voices: { en: settings.voiceEn, bn: settings.voiceBn } }),
});
$("sound").addEventListener("click", () => { if (!sound.on) speech.stop(); });
window.addEventListener("pointerup", () => speech.unlock(), { once: true });

const lessons = createLessons({
  bottleButton: $("bottle"), quizRoot: $("quiz"), taskBanner: $("task"), settings, speech, sound,
  onSolved: () => pond?.celebrate(),
});
initParentPanel({
  button: $("parent"), tip: $("parent-tip"), panel: $("parent-panel"),
  settings, speech, progress: lessons.progress,
});

// a tap on open water feeds the koi, as long as the bottle has food
function onWater(x, y) {
  const pellets = lessons.takeFood();
  if (pellets === 0) return;
  pond.feed(x, y, pellets);
  sound.drop();
}
initInput({ element: $("pond"), hint: $("hint"), sound, getPond: () => pond, onWater });

createPond({
  fishCanvas: $("fish-canvas"),
  shadowCanvas: $("shadow-canvas"),
  surfaceCanvas: $("surface-canvas"),
  gardenCanvas: $("garden-canvas"),
  turtleLayer: $("turtles"),
  sprites: KOI,
  onEat: () => sound.sip(),
  onBump: (strength) => sound.bump(strength),
  isHungry: () => lessons.hungry,
  onProgress: (share) => loader.progress(share * 0.9), // the last 10% is building the scene
}).then((ready) => {
  pond = ready;
  requestAnimationFrame(() => requestAnimationFrame(loader.reveal));
}).catch((err) => {
  console.error("Pond failed to start:", err);
  loader.reveal();
});
