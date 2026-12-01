// Spoken words using the device's own voices (the free Web Speech API).
// Which voices exist, Bangla especially, depends on the device.
const TAGS = { en: ["en-US", "en-GB", "en-IN"], bn: ["bn-BD", "bn-IN"] };

// options() gives the chosen speed and voice names: { rate, voices: { en, bn } }
// onTalking(true or false) is told when speaking starts and when it is all over.
export function createSpeech({ enabled, options = () => ({}), onTalking = () => {} }) {
  const synth = window.speechSynthesis;
  let voices = [], primed = false;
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
  // the chosen voice, or else the best installed one: preferred accents first
  function voiceFor(lang) {
    const chosen = inLanguage(lang).find((v) => v.name === options().voices?.[lang]);
    if (chosen) return chosen;
    for (const tag of TAGS[lang]) {
      const found = voices.find((v) => normal(v.lang) === tag.toLowerCase());
      if (found) return found;
    }
    return inLanguage(lang)[0];
  }
  // false only when the device has listed its voices and none fits
  const has = (lang) => !!synth && (!voices.length || !!voiceFor(lang));

  return {
    has,
    voices: inLanguage,
    onVoices(listener) { listeners.push(listener); },
    // true when words in this language will actually be heard
    hears: (lang) => enabled() && has(lang),
    stop() { synth?.cancel(); onTalking(false); },
    // iPhones only allow speech that was first started by a tap
    unlock() {
      if (!synth || primed) return;
      primed = true;
      synth.speak(new SpeechSynthesisUtterance(""));
    },
    // words: { en, bn }; languages: which of them to say, in order
    say(words, languages) {
      if (!synth || !enabled()) return;
      synth.cancel();
      onTalking(false);
      let latest = null; // the last line: when it ends, the speaking is over
      // skip a language with no voice (another voice would only garble it), but never stay
      // silent: a small child can't read the question
      const speakable = languages.filter(has);
      for (const lang of speakable.length ? speakable : ["en"]) {
        const line = new SpeechSynthesisUtterance(words[lang]);
        const voice = voiceFor(lang);
        if (voice) line.voice = voice;
        line.lang = voice?.lang ?? TAGS[lang][0];
        line.rate = options().rate ?? 0.85; // a little slow and bright, for small ears
        line.pitch = 1.15;
        line.onstart = () => onTalking(true);
        latest = line;
        synth.speak(line);
      }
      if (latest) latest.onend = latest.onerror = () => onTalking(false);
    },
  };
}
