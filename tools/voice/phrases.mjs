// Lists every sentence the app can say, as [{ lang, name, text }]. Used by generate.py.
import { COLOURS, THINGS, ANIMALS, FRUITS, BIRDS, FLOWERS, VEHICLES, WORDS, SHAPES, BODY_PARTS, SIZES, SAY } from "../../src/scripts/learn/content.js";
import { ENGLISH, BANGLA } from "../../src/scripts/learn/alphabets.js";
import { clipName } from "../../src/scripts/audio/clips.js";

const MOST_FOOD = 18, MOST_COUNT = 10;
const all = new Map(); // "lang name" -> sentence
function add(words, languages = ["en", "bn"]) {
  for (const lang of languages) {
    const text = words[lang], key = `${lang} ${clipName(text)}`;
    if (all.has(key) && all.get(key).text !== text) throw new Error("two sentences share a name: " + text);
    all.set(key, { lang, name: clipName(text), text });
  }
}
const each = (list, ...says) => { for (const x of list) for (const say of says) add(say(x)); };
const upTo = (n) => Array.from({ length: n }, (_, i) => i + 1);

each(COLOURS, SAY.findColour, SAY.gotColour, SAY.notColour);
each(THINGS, SAY.howMany);
for (const t of THINGS) for (const n of upTo(MOST_COUNT)) add(SAY.gotCount(n, t));
add(SAY.notCount());
each([...ANIMALS, ...BIRDS, ...VEHICLES], SAY.findThing, SAY.notThing, SAY.gotAnimal);
each([...FRUITS, ...FLOWERS], SAY.findThing, SAY.notThing, SAY.gotThing);
each(WORDS, SAY.findThing, SAY.notThing, SAY.gotWord, SAY.notWord);
add(SAY.readWord());
each(SHAPES, SAY.findShape, SAY.notThing, SAY.gotThing);
for (const id of Object.keys(SIZES)) {
  add(SAY.notSize(id));
  for (const most of SIZES[id].most ? [false, true] : []) { add(SAY.whichSize(id, most)); add(SAY.gotSize(id, most)); }
}
each(BODY_PARTS, SAY.touch, SAY.gotPart, SAY.notPart);
for (const [script, letters] of [["en", ENGLISH], ["bn", BANGLA]]) {
  for (const [letter, word, , sound, inside] of letters) {
    const l = { script, letter, word, sound, inside };
    // a letter is only ever spoken in its own language
    for (const say of [SAY.findLetter, SAY.listenLetter, SAY.gotLetter, SAY.notLetter]) add(say(l), [script]);
  }
}
for (const n of upTo(MOST_COUNT)) for (const say of [SAY.findNumber, SAY.gotNumber, SAY.notNumber, SAY.feedTimes, SAY.counted, SAY.fedAll]) add(say(n));
add(SAY.listenNumber());
for (const n of upTo(MOST_FOOD)) add(SAY.foodLeft(n));
add(SAY.hello());

process.stdout.write(JSON.stringify([...all.values()]));
