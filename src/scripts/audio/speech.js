// Spoken words using the device's own voices (the free Web Speech API).
// Which voices exist, Bangla especially, depends on the device.
const TAGS = { en: ["en-US", "en-GB", "en-IN"], bn: ["bn-BD", "bn-IN"] };

export function createSpeech({ enabled }) {
  const synth = window.speechSynthesis;
  let voices = [], primed = false;
  const load = () => { voices = synth.getVoices(); };
  if (synth) {
    load();
    synth.addEventListener?.("voiceschanged", load);
  }

  const normal = (tag) => tag.replace("_", "-").toLowerCase();
  // the best installed voice: preferred accents first, then any voice in the language
  function voiceFor(lang) {
    for (const tag of TAGS[lang]) {
      const found = voices.find((v) => normal(v.lang) === tag.toLowerCase());
      if (found) return found;
    }
    return voices.find((v) => normal(v.lang).startsWith(lang));
  }
  // false only when the device has listed its voices and none fits
  const has = (lang) => !!synth && (!voices.length || !!voiceFor(lang));

  return {
    has,
    // true when words in this language will actually be heard
    hears: (lang) => enabled() && has(lang),
    stop() { synth?.cancel(); },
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
      // skip a language with no voice (another voice would only garble it), but never stay
      // silent: a small child can't read the question
      const speakable = languages.filter(has);
      for (const lang of speakable.length ? speakable : ["en"]) {
        const line = new SpeechSynthesisUtterance(words[lang]);
        const voice = voiceFor(lang);
        if (voice) line.voice = voice;
        line.lang = voice?.lang ?? TAGS[lang][0];
        line.rate = 0.85; // a little slow and bright, for small ears
        line.pitch = 1.15;
        synth.speak(line);
      }
    },
  };
}
