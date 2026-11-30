import { rand } from "../utils/math.js";

// Water sounds made in the browser with Web Audio, so there are no audio files to load.
let ctx = null, out = null, hiss = null, on = true;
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
  }
  if (ctx.state === "suspended") ctx.resume();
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
    return on;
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
  // a startled koi thrashing away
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
