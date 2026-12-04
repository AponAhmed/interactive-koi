// One entry per topic: which items a child of a given age works on, and how to ask about one.
import { LEVELS, COLOURS, THINGS, ANIMALS, BODY_PARTS, SHAPES, FRUITS, BIRDS, FLOWERS, VEHICLES, WORDS, SIZES, NUMBERS, SAY } from "./content.js";
import { ENGLISH, BANGLA, LETTERS_BY_AGE } from "./alphabets.js";
import * as pictures from "./pictures.js";
import { figure } from "./figure.js";
import { rand, pick } from "../utils/math.js";

// A new random order (the list itself is left alone).
export function shuffle(list) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// picks one item; those with more weight come up more often
export function weighted(items, weight) {
  let left = rand(0, items.reduce((sum, item) => sum + weight(item), 0));
  return items.find((item) => (left -= weight(item)) < 0) ?? items[items.length - 1];
}

const upTo = (n) => Array.from({ length: n }, (_, i) => i + 1);
// the items of a list that this age has reached
const reached = (list, age, topic) => list.filter((x) => x.from <= age).map((x) => ({ key: `${topic}:${x.id}`, name: x.en, data: x }));
const numbered = (age, topic) => upTo(LEVELS[age].countTo).map((n) => ({ key: `${topic}:${n}`, name: String(n), data: n }));

// The common kind of question: the right item among a few others, shown as pictures.
function pickOne({ right, items, level, prompt, reward, card }) {
  const others = shuffle(items.filter((i) => i.key !== right.key)).slice(0, level.choices - 1);
  return {
    prompt,
    picture: [],
    reward,
    choices: shuffle([right, ...others]).map((i) => ({ correct: i.key === right.key, ...card(i.data) })),
  };
}

// "Where is the …?": a topic that is a list of things with photographs
const things = (id, name, list, reward = SAY.gotThing) => ({
  id, name,
  items: (age) => reached(list, age, id),
  ask: ({ right, items, level }) => pickOne({
    right, items, level, prompt: SAY.findThing(right.data), reward: reward(right.data),
    card: (x) => ({ html: pictures.emoji(x.picture), label: { en: x.en, bn: x.bn }, miss: SAY.notThing(x) }),
  }),
});

// English words: find the picture; from age 5, sometimes read the word that goes with a picture
const find = things("word", "English words", WORDS, SAY.gotWord);
const words = {
  ...find,
  ask: (about) => {
    const { right, items, level, age, languages } = about, x = right.data;
    const question = age >= 5 && Math.random() < 0.5
      ? {
        ...pickOne({
          right, items, level, prompt: SAY.readWord(), reward: SAY.gotWord(x),
          card: (w) => ({ html: pictures.word(w.en), label: { en: "word", bn: "শব্দ" }, miss: SAY.notWord(w) }),
        }),
        picture: [pictures.emoji(x.picture)],
      }
      : find.ask(about);
    // always in English, whatever the setting; Bangla follows if it is one of the languages
    return { ...question, languages: languages.includes("bn") ? ["en", "bn"] : ["en"] };
  },
};

const TOPIC_LIST = [
  { // "Tap the red fish"
    id: "colour", name: "Colours",
    items: (age) => reached(COLOURS, age, "colour"),
    ask: ({ right, items, level }) => pickOne({
      right, items, level, prompt: SAY.findColour(right.data), reward: SAY.gotColour(right.data),
      card: (c) => ({ html: pictures.fish(c.hex), label: { en: c.en + " fish", bn: c.bn + " মাছ" }, miss: SAY.notColour(c) }),
    }),
  },
  { // "How many flowers?"
    id: "count", name: "Counting",
    items: (age) => numbered(age, "count"),
    ask: ({ right, items, level }) => {
      const n = right.data, thing = pick(THINGS);
      // wrong answers close to the right one make the child really count
      const others = shuffle(items.map((i) => i.data).filter((m) => m !== n))
        .sort((a, b) => (Math.abs(a - n) > 2) - (Math.abs(b - n) > 2))
        .slice(0, level.choices - 1);
      return {
        prompt: SAY.howMany(thing),
        picture: upTo(n).map(() => pictures.thing(thing.id)),
        reward: SAY.gotCount(n, thing),
        choices: [n, ...others].sort((a, b) => a - b).map((m) => ({
          correct: m === n, number: m, label: { en: NUMBERS.en[m], bn: NUMBERS.bn[m] }, miss: SAY.notCount(),
        })),
      };
    },
  },
  { // "Where is the duck?"
    id: "animal", name: "Animals",
    items: (age) => reached(ANIMALS, age, "animal"),
    ask: ({ right, items, level }) => pickOne({
      right, items, level, prompt: SAY.findThing(right.data), reward: SAY.gotAnimal(right.data),
      card: (x) => ({ html: pictures.emoji(x.picture), label: { en: x.en, bn: x.bn }, miss: SAY.notThing(x) }),
    }),
  },
  things("bird", "Birds", BIRDS, SAY.gotAnimal),
  words,
  { // "A is for apple. Find A": letters of one alphabet
    id: "letter", name: "Letters",
    items: (age, scripts) => scripts.flatMap((script) =>
      (script === "en" ? ENGLISH : BANGLA).slice(0, LETTERS_BY_AGE[script][age])
        .map(([letter, word, picture, sound, inside]) => ({
          key: `letter:${script}:${letter}`, name: letter, data: { script, letter, word, picture, sound, inside },
        }))),
    ask: ({ right, items, level, age }) => {
      const l = right.data;
      const question = pickOne({
        right, level, items: items.filter((i) => i.data.script === l.script),
        prompt: SAY.findLetter(l), reward: SAY.gotLetter(l),
        card: (x) => ({
          html: pictures.letter(x.letter, x.script),
          label: { en: x.script === "en" ? x.letter : x.sound, bn: x.letter },
          miss: SAY.notLetter(x),
        }),
      });
      return {
        ...question,
        languages: [l.script],
        // from age 4 the letter isn't written in the question, so it must be heard
        shown: age >= 4 ? SAY.listenLetter(l) : question.prompt,
        picture: [pictures.emoji(l.picture)],
      };
    },
  },
  { // "Find the circle"
    id: "shape", name: "Shapes",
    items: (age) => reached(SHAPES, age, "shape"),
    ask: ({ right, items, level }) => {
      const colour = pick(["#2368E8", "#E5322D", "#2FA84F", "#8E4EC6"]); // one colour: only the shape differs
      return pickOne({
        right, items, level, prompt: SAY.findShape(right.data), reward: SAY.gotThing(right.data),
        card: (x) => ({ html: pictures.shape(x.id, colour), label: { en: x.en, bn: x.bn }, miss: SAY.notThing(x) }),
      });
    },
  },
  { // "Find number five"
    id: "number", name: "Numbers",
    items: (age) => numbered(age, "number"),
    ask: ({ right, items, level, age }) => {
      const n = right.data, prompt = SAY.findNumber(n);
      const others = shuffle(items.map((i) => i.data).filter((m) => m !== n)).slice(0, level.choices - 1);
      return {
        prompt,
        shown: age >= 4 ? SAY.listenNumber() : prompt,
        // younger children get that many dots to look at
        picture: age < 4 ? upTo(n).map(pictures.bead) : [],
        reward: SAY.gotNumber(n),
        choices: [n, ...others].sort((a, b) => a - b).map((m) => ({
          correct: m === n, number: m, plain: true,
          label: { en: NUMBERS.en[m], bn: NUMBERS.bnName[m] }, miss: SAY.notNumber(m),
        })),
      };
    },
  },
  { // "Where is the mango?"
    id: "fruit", name: "Fruits",
    items: (age) => reached(FRUITS, age, "fruit"),
    ask: ({ right, items, level }) => pickOne({
      right, items, level, prompt: SAY.findThing(right.data), reward: SAY.gotThing(right.data),
      card: (x) => ({ html: pictures.emoji(x.picture), label: { en: x.en, bn: x.bn }, miss: SAY.notThing(x) }),
    }),
  },
  things("flower", "Flowers", FLOWERS),
  things("vehicle", "Vehicles", VEHICLES, SAY.gotAnimal), // gotAnimal adds the noise it makes
  { // "Touch the nose": places on a drawing of a child
    id: "body", name: "Body parts",
    items: (age) => reached(BODY_PARTS, age, "body"),
    ask: ({ right }) => {
      const part = right.data;
      return {
        prompt: SAY.touch(part),
        picture: [],
        figure: figure(part.view),
        reward: SAY.gotPart(part),
        choices: BODY_PARTS.filter((p) => p.view === part.view).map((p) => ({
          correct: p === part, part: p.id, label: { en: p.en, bn: p.bn }, miss: SAY.notPart(p),
        })),
      };
    },
  },
  { // "Which one is big?": the same picture in different sizes
    id: "size", name: "Big and small",
    items: () => ["big", "small"].map((id) => ({ key: "size:" + id, name: id, data: id })),
    ask: ({ right, level, age }) => {
      const three = age >= 4 && level.choices > 2; // with three sizes, ask for "the biggest"
      const sizes = three ? ["big", "middle", "small"] : ["big", "small"];
      const { picture } = pick([...ANIMALS, ...FRUITS]);
      return {
        prompt: SAY.whichSize(right.data, three),
        picture: [],
        reward: SAY.gotSize(right.data, three),
        choices: shuffle(sizes).map((size) => ({
          correct: size === right.data,
          html: pictures.sized(picture, SIZES[size].scale),
          label: { en: SIZES[size].en, bn: SIZES[size].bn },
          miss: SAY.notSize(size),
        })),
      };
    },
  },
  { // "Feed the koi three times": done in the pond, counting each handful aloud
    id: "feed", name: "Feeding and counting",
    items: (age) => numbered(age, "feed"),
    ask: ({ right }) => ({
      task: { times: right.data },
      prompt: SAY.feedTimes(right.data),
      picture: upTo(right.data).map(pictures.pellet),
      choices: [{ start: true, html: pictures.play(), label: { en: "Start", bn: "শুরু" } }],
    }),
  },
];

// the picture that stands for each topic
const ICONS = {
  colour: "🌈", count: "🌸", animal: "🐘", letter: "📚", shape: "🪁",
  number: "🥁", fruit: "🥭", body: "👄", size: "🐻", feed: "🐟",
  bird: "🦜", word: "⚽", flower: "🌹", vehicle: "🚗",
};

// in the order they take turns
export const TOPICS = TOPIC_LIST.map(({ id, name }) => ({ id, name, icon: ICONS[id] }));
const byId = Object.fromEntries(TOPIC_LIST.map((t) => [t.id, t]));

// the items of a topic at this age; `scripts` says which alphabets, for letters
export const itemsFor = (topic, age, scripts = ["en", "bn"]) => byId[topic].items(age, scripts);

// Topics take turns. Items that were missed come up more often, and the last one isn't repeated.
//   off:     topics switched off ("letter:en" and "letter:bn" switch off one alphabet)
//   choices: how many answers to offer, or 0 to go by age
export function makeQuestion({ age, last, weightOf, languages = ["en", "bn"], off = [], choices = 0 }) {
  const level = { ...LEVELS[age], choices: choices || LEVELS[age].choices };
  const scripts = languages.filter((l) => !off.includes("letter:" + l));
  let on = TOPIC_LIST.filter((t) => !off.includes(t.id) && (t.id !== "letter" || scripts.length));
  if (!on.length) on = [byId.colour]; // something must be asked

  // the next topic after the last one, in list order
  const order = TOPIC_LIST.map((t) => t.id), before = order.indexOf(last?.split(":")[0]);
  const topic = before < 0 ? pick(on) : on.find((t) => order.indexOf(t.id) > before) ?? on[0];

  const items = topic.items(age, scripts);
  let pool = items.filter((i) => i.key !== last);
  // with both alphabets on, give each an equal turn, though one has far more letters
  if (topic.id === "letter") {
    const script = pick(scripts);
    pool = pool.filter((i) => i.data.script === script);
  }
  const right = weighted(pool, (i) => weightOf(i.key));

  return { key: right.key, topic: topic.id, ...topic.ask({ right, items, level, age, languages }) };
}
