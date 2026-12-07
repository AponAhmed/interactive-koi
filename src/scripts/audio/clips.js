// The recorded voices in public/voice/. Each sentence is one file, named after a number made from its
// text, so a changed sentence is simply not found and the device's own voice says it instead.
// After changing words, run tools/voice/generate.py (see there).
export const VOICES = [
  { id: "en-child", lang: "en", name: "Child", speaker: "en-US-AnaNeural", pitch: "+0Hz" },
  { id: "en-woman", lang: "en", name: "Woman", speaker: "en-US-JennyNeural", pitch: "+8Hz" },
  { id: "en-man", lang: "en", name: "Man", speaker: "en-US-GuyNeural", pitch: "+8Hz" },
  { id: "bn-woman", lang: "bn", name: "Woman", speaker: "bn-BD-NabanitaNeural", pitch: "+8Hz" },
  { id: "bn-man", lang: "bn", name: "Man", speaker: "bn-BD-PradeepNeural", pitch: "+8Hz" },
  { id: "bn-india", lang: "bn", name: "Woman (Indian accent)", speaker: "bn-IN-TanishaaNeural", pitch: "+8Hz" },
];

// FNV-1a, as eight letters and digits
export function clipName(text) {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193) >>> 0;
  return h.toString(16).padStart(8, "0");
}

export const clipUrl = (voice, text) => `voice/${voice}/${clipName(text)}.mp3`;
