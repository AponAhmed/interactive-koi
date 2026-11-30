import { LEVELS, COLOURS, THINGS, ANIMALS, BODY_PARTS, NUMBERS, SAY } from "./content.js";
import { figure } from "./figure.js";
import { ENGLISH, BANGLA, LETTERS_BY_AGE } from "./alphabets.js";
import * as pictures from "./pictures.js";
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

// "Tap the red fish": the answers are fish of different colours.
function colourQuestion(level, age, choose) {
  const known = COLOURS.filter((c) => c.from <= age);
  const right = choose(known.map((c) => ({ key: "colour:" + c.id, colour: c })));
  const others = shuffle(known.filter((c) => c !== right.colour)).slice(0, level.choices - 1);
  return {
    key: right.key,
    topic: "colour",
    prompt: SAY.findColour(right.colour),
    picture: [],
    reward: SAY.gotColour(right.colour),
    choices: shuffle([right.colour, ...others]).map((c) => ({
      correct: c === right.colour,
      html: pictures.fish(c.hex),
      label: { en: c.en + " fish", bn: c.bn + " মাছ" },
      miss: SAY.notColour(c),
    })),
  };
}

// "How many flowers?": the answers are number cards.
function countQuestion(level, age, choose) {
  const counts = Array.from({ length: level.countTo }, (_, i) => i + 1);
  const right = choose(counts.map((n) => ({ key: "count:" + n, n })));
  const item = pick(THINGS);
  // wrong answers close to the right one make the child really count
  const others = shuffle(counts.filter((n) => n !== right.n))
    .sort((a, b) => (Math.abs(a - right.n) > 2) - (Math.abs(b - right.n) > 2))
    .slice(0, level.choices - 1);
  return {
    key: right.key,
    topic: "count",
    prompt: SAY.howMany(item),
    picture: Array.from({ length: right.n }, () => pictures.thing(item.id)),
    reward: SAY.gotCount(right.n, item),
    choices: [right.n, ...others].sort((a, b) => a - b).map((n) => ({
      correct: n === right.n,
      number: n,
      label: { en: NUMBERS.en[n], bn: NUMBERS.bn[n] },
      miss: SAY.notCount(),
    })),
  };
}

// "Where is the duck?": the answers are animals.
function animalQuestion(level, age, choose) {
  const known = ANIMALS.filter((x) => x.from <= age);
  const right = choose(known.map((x) => ({ key: "animal:" + x.id, animal: x })));
  const others = shuffle(known.filter((x) => x !== right.animal)).slice(0, level.choices - 1);
  return {
    key: right.key,
    topic: "animal",
    prompt: SAY.findAnimal(right.animal),
    picture: [],
    reward: SAY.gotAnimal(right.animal),
    choices: shuffle([right.animal, ...others]).map((x) => ({
      correct: x === right.animal,
      html: pictures.emoji(x.picture),
      label: { en: x.en, bn: x.bn },
      miss: SAY.notAnimal(x),
    })),
  };
}

// "Touch the nose": the answers are places on a drawing of a child.
function bodyQuestion(level, age, choose) {
  const right = choose(BODY_PARTS.filter((p) => p.from <= age).map((p) => ({ key: "body:" + p.id, part: p })));
  const view = right.part.view;
  return {
    key: right.key,
    topic: "body",
    prompt: SAY.touch(right.part),
    picture: [],
    figure: figure(view),
    reward: SAY.gotPart(right.part),
    choices: BODY_PARTS.filter((p) => p.view === view).map((p) => ({
      correct: p === right.part,
      part: p.id,
      label: { en: p.en, bn: p.bn },
      miss: SAY.notPart(p),
    })),
  };
}

// "A is for apple. Find A": the answers are letters of one alphabet.
function letterQuestion(level, age, choose, languages) {
  const script = pick(languages); // with both languages on, either alphabet
  const known = (script === "en" ? ENGLISH : BANGLA).slice(0, LETTERS_BY_AGE[script][age])
    .map(([letter, word, picture, sound, inside]) => ({ script, letter, word, picture, sound, inside }));
  const right = choose(known.map((l) => ({ key: `letter:${script}:${l.letter}`, entry: l })));
  const others = shuffle(known.filter((l) => l !== right.entry)).slice(0, level.choices - 1);
  const prompt = SAY.findLetter(right.entry);
  return {
    key: right.key,
    topic: "letter",
    languages: [script],
    prompt,
    // from age 4 the letter isn't written in the question, so it must be heard
    shown: age >= 4 ? SAY.listenLetter(right.entry) : prompt,
    picture: [pictures.emoji(right.entry.picture)],
    reward: SAY.gotLetter(right.entry),
    choices: shuffle([right.entry, ...others]).map((l) => ({
      correct: l === right.entry,
      html: pictures.letter(l.letter, script),
      label: { en: script === "en" ? l.letter : l.sound, bn: l.letter },
      miss: SAY.notLetter(l),
    })),
  };
}

// "Find number five": the answers are numerals, without dots to count.
function numberQuestion(level, age, choose) {
  const numbers = Array.from({ length: level.countTo }, (_, i) => i + 1);
  const right = choose(numbers.map((n) => ({ key: "number:" + n, n })));
  const others = shuffle(numbers.filter((n) => n !== right.n)).slice(0, level.choices - 1);
  const prompt = SAY.findNumber(right.n);
  return {
    key: right.key,
    topic: "number",
    prompt,
    shown: age >= 4 ? SAY.listenNumber() : prompt,
    // younger children get that many dots to look at
    picture: age < 4 ? Array.from({ length: right.n }, () => pictures.emoji("🔴")) : [],
    reward: SAY.gotNumber(right.n),
    choices: [right.n, ...others].sort((a, b) => a - b).map((n) => ({
      correct: n === right.n,
      number: n,
      plain: true,
      label: { en: NUMBERS.en[n], bn: NUMBERS.bnName[n] },
      miss: SAY.notNumber(n),
    })),
  };
}

// "Feed the koi three times": done in the pond, counting each handful aloud.
function feedQuestion(level, age, choose) {
  const numbers = Array.from({ length: level.countTo }, (_, i) => i + 1);
  const right = choose(numbers.map((n) => ({ key: "feed:" + n, n })));
  return {
    key: right.key,
    topic: "feed",
    task: { times: right.n },
    prompt: SAY.feedTimes(right.n),
    picture: Array.from({ length: right.n }, () => pictures.emoji("🟤")),
    choices: [{ start: true, html: pictures.emoji("👉"), label: { en: "Start", bn: "শুরু" } }],
  };
}

const TOPICS = {
  colour: colourQuestion, count: countQuestion, animal: animalQuestion, body: bodyQuestion,
  letter: letterQuestion, number: numberQuestion, feed: feedQuestion,
};
const ORDER = Object.keys(TOPICS);

// Topics take turns. Items that were missed come up more often, and the last one isn't repeated.
export function makeQuestion({ age, last, weightOf, languages = ["en", "bn"] }) {
  const level = LEVELS[age];
  const before = ORDER.indexOf(last?.split(":")[0]);
  const topic = before < 0 ? pick(ORDER) : ORDER[(before + 1) % ORDER.length];
  const choose = (items) => weighted(items.filter((i) => i.key !== last), (i) => weightOf(i.key));
  return TOPICS[topic](level, age, choose, languages);
}
