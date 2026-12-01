import { rand } from "../utils/math.js";

// Sounds, played with Web Audio. Most are made in the browser; the background loop and the
// tap on a koi are recordings in public/audio.
const FILES = { background: "audio/backg.mp3", fish: "audio/tap-on-fish.mp3" };
const MUSIC = 2;    // loudness of the background (the recording itself is very quiet)
const QUIET = 0.5;  // and while words are being spoken

let ctx = null, out = null, hiss = null, bed = null, on = true, talking = false;
const clips = {};   // the recordings, once decoded
const last = {}; // when each repeating sound last played

// Browsers allow audio only after a tap or key press, so call this from one.
function unlock() {
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!on || !Audio) return;
  if (!ctx) {
    ctx = new Audio();
    out = ctx.createGain();
    out.gain.value = 0.6;
    out.connect(ctx.destination);
    hiss = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); // 1 s of white noise
    const data = hiss.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    bed = ctx.createGain(); // the background has a loudness of its own
    bed.gain.value = talking ? QUIET : MUSIC;
    bed.connect(ctx.destination);
    load("background").then(loop);
    load("fish");
  }
  if (ctx.state === "suspended" && !document.hidden) ctx.resume();
}

// fetches and decodes a recording; a missing one is only warned about
async function load(name) {
  try {
    const response = await fetch(FILES[name]);
    if (!response.ok) throw new Error(response.status);
    const data = await response.arrayBuffer();
    clips[name] = await new Promise((done, fail) => ctx.decodeAudioData(data, done, fail));
  } catch (err) {
    console.warn("Sound failed to load:", FILES[name], err);
  }
}

// MP3 files carry a moment of silence at each end, which would be heard as a gap in a loop
function audible(buffer) {
  const data = buffer.getChannelData(0), faint = 0.002;
  let from = 0, to = data.length - 1;
  while (from < to && Math.abs(data[from]) < faint) from++;
  while (to > from && Math.abs(data[to]) < faint) to--;
  return [from / buffer.sampleRate, (to + 1) / buffer.sampleRate];
}

// plays the background over and over
function loop() {
  if (!clips.background) return;
  const source = ctx.createBufferSource();
  source.buffer = clips.background;
  source.loop = true;
  [source.loopStart, source.loopEnd] = audible(clips.background);
  source.connect(bed);
  source.start(0, source.loopStart);
}

// silent while the pond is out of sight
if (typeof document !== "undefined") {
  document.addEventListener("visibilitychange", () => {
    if (!ctx) return;
    if (document.hidden) ctx.suspend();
    else if (on) ctx.resume();
  });
}

// quick swell, then a smooth fade to silence
function envelope(t, dur, volume, attack) {
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(volume, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  g.connect(out);
  return g;
}

// A tone sliding in pitch. Sliding upward sounds like a drop or bubble in water.
function tone(from, to, dur, volume, delay = 0) {
  const t = ctx.currentTime + delay, o = ctx.createOscillator();
  o.frequency.setValueAtTime(from, t);
  o.frequency.exponentialRampToValueAtTime(to, t + dur);
  o.connect(envelope(t, dur, volume, 0.008));
  o.start(t);
  o.stop(t + dur + 0.02);
}

// Filtered noise: splashes and swishes.
function wash(type, from, to, dur, volume, attack = 0.01) {
  const t = ctx.currentTime, src = ctx.createBufferSource(), f = ctx.createBiquadFilter();
  src.buffer = hiss;
  f.type = type;
  f.frequency.setValueAtTime(from, t);
  f.frequency.exponentialRampToValueAtTime(to, t + dur);
  src.connect(f).connect(envelope(t, dur, volume, attack));
  src.start(t, rand(0, Math.max(0, 1 - dur)));
  src.stop(t + dur + 0.02);
}

const ready = () => on && ctx;
// true if this sound hasn't played for `gap` seconds
function spaced(name, gap) {
  if (ctx.currentTime - (last[name] ?? -1) < gap) return false;
  last[name] = ctx.currentTime;
  return true;
}

export const sound = {
  unlock,
  get on() { return on; },
  toggle() {
    on = !on;
    if (on) { unlock(); this.pick(); }
    else ctx?.suspend(); // stops the background too
    return on;
  },
  // lowers the background while words are being spoken
  hush(quiet) {
    talking = quiet;
    bed?.gain.setTargetAtTime(quiet ? QUIET : MUSIC, ctx.currentTime, 0.15);
  },
  // a koi touched
  fishTap() {
    if (!ready() || !spaced("fishTap", 0.15)) return;
    if (!clips.fish) { this.flee(); return; } // not loaded yet
    const source = ctx.createBufferSource();
    source.buffer = clips.fish;
    const soft = ctx.createGain(); // the recording is louder than the other sounds
    soft.gain.value = 0.7;
    soft.connect(out);
    source.connect(soft);
    source.start();
  },
  // food scattering on the water
  drop() {
    if (!ready()) return;
    wash("bandpass", 2400, 700, 0.22, 0.22);
    for (let i = 0; i < 5; i++) {
      const f = rand(450, 1100);
      tone(f, f * rand(1.6, 2.2), rand(0.05, 0.1), rand(0.08, 0.18), i * rand(0.025, 0.065));
    }
  },
  // a koi swallowing a pellet
  sip() {
    if (!ready() || !spaced("sip", 0.07)) return;
    tone(rand(180, 240), rand(480, 600), 0.1, 0.3);
    wash("lowpass", 1400, 400, 0.07, 0.12);
  },
  // something startled thrashing away
  flee() {
    if (!ready() || !spaced("flee", 0.15)) return;
    wash("lowpass", 3200, 250, 0.55, 0.5, 0.02);
    tone(190, 65, 0.25, 0.3);
    for (let i = 0; i < 3; i++) tone(rand(500, 800), rand(1000, 1500), 0.06, 0.07, 0.15 + i * 0.08);
  },
  // a right answer: a rising chime
  cheer() {
    if (!ready()) return;
    [523, 659, 784, 1047].forEach((f, i) => tone(f, f * 1.01, 0.3, 0.18, i * 0.11));
  },
  // not that one: a gentle low note
  oops() {
    if (!ready()) return;
    tone(300, 240, 0.22, 0.14);
  },
  // something new arrives: a wobbling magic swoop, then a sprinkle of high chimes
  magic() {
    if (!ready()) return;
    const t = ctx.currentTime, swoop = ctx.createOscillator(), wobble = ctx.createOscillator(), depth = ctx.createGain();
    swoop.type = "triangle";
    swoop.frequency.setValueAtTime(280, t);
    swoop.frequency.exponentialRampToValueAtTime(1100, t + 0.75);
    wobble.frequency.setValueAtTime(9, t); // the wobble quickens as it rises
    wobble.frequency.linearRampToValueAtTime(18, t + 0.75);
    depth.gain.value = 70;
    wobble.connect(depth).connect(swoop.frequency);
    swoop.connect(envelope(t, 0.85, 0.17, 0.08));
    for (const o of [swoop, wobble]) { o.start(t); o.stop(t + 0.9); }
    [1568, 2093, 1760, 2637, 3136].forEach((f, i) => tone(f, f * 1.03, 0.32, 0.055, 0.5 + i * 0.09));
  },
  // lifting a plant
  pick() {
    if (!ready()) return;
    tone(300, 700, 0.12, 0.22);
  },
  // letting a plant go
  place() {
    if (!ready()) return;
    tone(420, 200, 0.14, 0.2);
    wash("bandpass", 1500, 500, 0.18, 0.15);
  },
  // water dragged along by a moving plant; speed in pixels per second
  swish(speed) {
    if (!ready() || speed < 80 || !spaced("swish", 0.13)) return;
    const k = Math.min(1, speed / 900);
    wash("bandpass", rand(450, 650) + k * 600, 300, 0.26, 0.05 + 0.2 * k, 0.07);
  },
  // two things bumping on the water; strength 0 to 1
  bump(strength) {
    if (!ready() || !spaced("bump", 0.18)) return;
    tone(rand(150, 180), 80, 0.13, 0.08 + 0.25 * strength);
    wash("lowpass", 700, 200, 0.1, 0.06 + 0.12 * strength);
  },
};
