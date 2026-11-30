import { initFloor } from "./background/floor.js";
import { initLight } from "./background/light.js";
import { createPond } from "./pond/pond.js";
import { sound } from "./audio/sound.js";
import { initSoundButton, initFullscreenButton } from "./ui/controls.js";
import { createLoader } from "./ui/loader.js";
import { initInput } from "./ui/input.js";
import { initInstall } from "./ui/install.js";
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
initInput({ element: $("pond"), hint: $("hint"), sound, getPond: () => pond });

createPond({
  fishCanvas: $("fish-canvas"),
  shadowCanvas: $("shadow-canvas"),
  surfaceCanvas: $("surface-canvas"),
  gardenCanvas: $("garden-canvas"),
  sprites: KOI,
  onEat: () => sound.sip(),
  onBump: (strength) => sound.bump(strength),
  onProgress: (share) => loader.progress(share * 0.9), // the last 10% is building the scene
}).then((ready) => {
  pond = ready;
  requestAnimationFrame(() => requestAnimationFrame(loader.reveal));
}).catch((err) => {
  console.error("Pond failed to start:", err);
  loader.reveal();
});
