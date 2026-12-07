// Spoken words. Recorded voices (public/voice/) are used unless a parent picks one of the device's own
// (the free Web Speech API), which also steps in for anything that has no recording.
import { VOICES, clipUrl } from "./clips.js";

const TAGS = { en: ["en-US", "en-GB", "en-IN"], bn: ["bn-BD", "bn-IN"] };
const SILENCE = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=";

// options() gives the speeds and the chosen voices: { rate, clipRate, voices: { en, bn } }. A choice is
// "" (the first recorded voice), "clip:<id>", "device" (the best the device has) or a device voice's name.
// onTalking(true or false) is told when speaking starts and when it is all over.
export function createSpeech({ enabled, options = () => ({}), onTalking = () => {} }) {
  const synth = window.speechSynthesis;
  const player = new Audio();
  const loaded = new Map(); // clip address -> its sound, ready to play
  let voices = [], primed = false, turn = 0, finish = null;
  const listeners = [];
  const load = () => {
    voices = synth.getVoices();
    for (const tell of listeners) tell();
  };
  if (synth) {
    load();
    synth.addEventListener?.("voiceschanged", load);
  }

  const normal = (tag) => tag.replace("_", "-").toLowerCase();
  const inLanguage = (lang) => voices.filter((v) => normal(v.lang).startsWith(lang));
  // the chosen device voice, or else the best installed one: preferred accents first
  function voiceFor(lang) {
    const chosen = inLanguage(lang).find((v) => v.name === options().voices?.[lang]);
    if (chosen) return chosen;
    for (const tag of TAGS[lang]) {
      const found = voices.find((v) => normal(v.lang) === tag.toLowerCase());
      if (found) return found;
    }
    return inLanguage(lang)[0];
  }
  // the recorded voice for a language, or null if a device voice was chosen
  function recorded(lang) {
    const choice = options().voices?.[lang] ?? "";
    const own = VOICES.filter((v) => v.lang === lang);
    if (!choice) return own[0];
    return own.find((v) => "clip:" + v.id === choice) ?? null;
  }
  const deviceHas = (lang) => !!synth && (!voices.length || !!voiceFor(lang));
  const has = (lang) => !!recorded(lang) || deviceHas(lang);

  // fetched whole, so that the saved copy works without a connection too
  async function sound(url) {
    if (!loaded.has(url)) {
      const answer = await fetch(url);
      if (!answer.ok || !answer.headers.get("content-type")?.startsWith("audio")) throw new Error("no recording");
      loaded.set(url, URL.createObjectURL(await answer.blob()));
    }
    return loaded.get(url);
  }

  async function playClip(url, mine) {
    const source = await sound(url);
    if (mine !== turn) return;
    player.src = source;
    player.playbackRate = options().clipRate ?? 1;
    await new Promise((resolve, reject) => {
      finish = resolve;
      player.onended = resolve;
      player.onerror = reject;
      player.play().catch(reject);
    });
  }

  function speakOnDevice(text, lang) {
    if (!synth) return Promise.resolve();
    return new Promise((resolve) => {
      const line = new SpeechSynthesisUtterance(text);
      const voice = voiceFor(lang);
      if (voice) line.voice = voice;
      line.lang = voice?.lang ?? TAGS[lang][0];
      line.rate = options().rate ?? 0.85; // a little slow and bright, for small ears
      line.pitch = 1.15;
      line.onend = line.onerror = resolve;
      finish = resolve;
      synth.speak(line);
    });
  }

  function hushAll() {
    turn++;
    player.pause();
    synth?.cancel();
    finish?.();
    onTalking(false);
  }

  return {
    has,
    voices: inLanguage,
    onVoices(listener) { listeners.push(listener); },
    // true when words in this language will actually be heard
    hears: (lang) => enabled() && has(lang),
    stop: hushAll,
    // iPhones only allow sound that was first started by a tap
    unlock() {
      if (primed) return;
      primed = true;
      synth?.speak(new SpeechSynthesisUtterance(""));
      if (!player.src) { player.src = SILENCE; player.play().catch(() => {}); }
    },
    // words: { en, bn }; languages: which of them to say, in order
    async say(words, languages) {
      if (!enabled()) return;
      hushAll();
      const mine = turn;
      // skip a language with no voice (another voice would only garble it), but never stay
      // silent: a small child can't read the question
      const speakable = languages.filter(has);
      onTalking(true);
      for (const lang of speakable.length ? speakable : ["en"]) {
        const voice = recorded(lang);
        try {
          if (!voice) throw new Error("device voice chosen");
          await playClip(clipUrl(voice.id, words[lang]), mine);
        } catch {
          if (mine === turn) await speakOnDevice(words[lang], lang);
        }
        if (mine !== turn) return; // something else is being said now
      }
      onTalking(false);
    },
    // saves the chosen recorded voices for use without a connection, a few at a time. Only for the
    // installed app: it is over a thousand files, too much to fetch for someone just looking.
    async keep() {
      const installed = navigator.standalone || window.matchMedia("(display-mode: standalone), (display-mode: fullscreen)").matches;
      if (!installed || !navigator.serviceWorker?.controller || navigator.connection?.saveData) return;
      for (const voice of ["en", "bn"].map(recorded).filter(Boolean)) {
        try {
          const names = await (await fetch(`voice/${voice.id}/list.json`)).json();
          for (let i = 0; i < names.length; i += 4) {
            await Promise.all(names.slice(i, i + 4).map((n) => fetch(`voice/${voice.id}/${n}.mp3`).then((r) => r.blob())));
          }
        } catch { return; } // no connection: try again next time
      }
    },
  };
}
