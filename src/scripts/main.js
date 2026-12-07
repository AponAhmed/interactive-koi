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
import { createSettings, RATES, CLIP_RATES } from "./learn/settings.js";
import { createLessons } from "./learn/lessons.js";
import { createGrowth } from "./pond/growth.js";
import { pace } from "./pond/pace.js";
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
pace.follow(() => settings.power);
settings.onChange((key) => { if (key === "power") pond?.refresh(); });
const speech = createSpeech({
  enabled: () => sound.on,
  onTalking: (talking) => sound.hush(talking),
  options: () => ({ rate: RATES[settings.rate], clipRate: CLIP_RATES[settings.rate], voices: { en: settings.voiceEn, bn: settings.voiceBn } }),
});
// once the pond is up, save the chosen voices for use without a connection
setTimeout(() => speech.keep(), 15000);
settings.onChange((key) => { if (key === "voiceEn" || key === "voiceBn") speech.keep(); });
$("sound").addEventListener("click", () => { if (!sound.on) speech.stop(); });
window.addEventListener("pointerup", () => speech.unlock(), { once: true });
// any first touch or key starts the sound, the background included
for (const type of ["pointerup", "keydown"]) window.addEventListener(type, () => sound.unlock());

const growth = createGrowth(settings);
const POND_SETTINGS = ["pondMode", "every", "counts", "sizes"];
settings.onChange((key) => { if (POND_SETTINGS.includes(key)) pond?.arrange(growth.current()); });

// a right answer: the koi leap, and in auto mode something new may arrive
function solved() {
  pond?.celebrate();
  const newcomer = growth.answered();
  if (!newcomer) return;
  setTimeout(() => {
    pond?.arrange(growth.current(), newcomer);
    sound.magic();
  }, 900);
}

const lessons = createLessons({
  bottleButton: $("bottle"), quizRoot: $("quiz"), taskBanner: $("task"), settings, speech, sound,
  onSolved: solved,
});
initParentPanel({
  button: $("parent"), tip: $("parent-tip"), panel: $("parent-panel"),
  settings, speech, progress: lessons.progress, growth,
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
  bedLayer: $("bed"),
  minnowCanvas: $("minnow-canvas"),
  sprites: KOI,
  onEat: () => sound.sip(),
  onBump: (strength) => sound.bump(strength),
  isHungry: () => lessons.hungry,
  arrangement: growth.current(),
  onProgress: (share) => loader.progress(share * 0.9), // the last 10% is building the scene
}).then((ready) => {
  pond = ready;
  pond.arrange(growth.current()); // in case settings changed while loading
  requestAnimationFrame(() => requestAnimationFrame(loader.reveal));
}).catch((err) => {
  console.error("Pond failed to start:", err);
  loader.reveal();
});
