// Everything the lessons teach and say, in English (en) and Bangla (bn).
// To change a word, or add a colour or animal, edit this file only.

// What each age gets: how many answers to choose from, and how high to count.
export const LEVELS = {
  2: { choices: 2, countTo: 3 },
  3: { choices: 3, countTo: 5 },
  4: { choices: 3, countTo: 7 },
  5: { choices: 4, countTo: 10 },
};

// `from` is the youngest age that meets the colour.
export const COLOURS = [
  { id: "red", hex: "#E5322D", from: 2, en: "red", bn: "লাল" },
  { id: "yellow", hex: "#FFD21F", from: 2, en: "yellow", bn: "হলুদ" },
  { id: "blue", hex: "#2368E8", from: 2, en: "blue", bn: "নীল" },
  { id: "green", hex: "#2FA84F", from: 2, en: "green", bn: "সবুজ" },
  { id: "orange", hex: "#FF8A1F", from: 3, en: "orange", bn: "কমলা" },
  { id: "pink", hex: "#FF7EB3", from: 4, en: "pink", bn: "গোলাপি" },
  { id: "purple", hex: "#8E4EC6", from: 4, en: "purple", bn: "বেগুনি" },
  { id: "white", hex: "#FFFFFF", from: 5, en: "white", bn: "সাদা" },
  { id: "black", hex: "#1E1E24", from: 5, en: "black", bn: "কালো" },
  { id: "brown", hex: "#8B5A2B", from: 5, en: "brown", bn: "বাদামি" },
];

// Things to count.
export const THINGS = [
  { id: "flower", en: ["flower", "flowers"], bn: "ফুল" },
  { id: "fish", en: ["fish", "fish"], bn: "মাছ" },
  { id: "leaf", en: ["leaf", "leaves"], bn: "পাতা" },
];

// `sound` is what the animal says; it is added to the praise when there is one.
export const ANIMALS = [
  { id: "dog", picture: "🐶", from: 2, en: "dog", bn: "কুকুর", sound: { en: "Woof woof!", bn: "ঘেউ ঘেউ!" } },
  { id: "cat", picture: "🐱", from: 2, en: "cat", bn: "বিড়াল", sound: { en: "Meow!", bn: "মিউ মিউ!" } },
  { id: "cow", picture: "🐮", from: 2, en: "cow", bn: "গরু", sound: { en: "Moo!", bn: "হাম্বা!" } },
  { id: "duck", picture: "🦆", from: 2, en: "duck", bn: "হাঁস", sound: { en: "Quack quack!", bn: "প্যাঁক প্যাঁক!" } },
  { id: "fish", picture: "🐟", from: 3, en: "fish", bn: "মাছ" },
  { id: "bird", picture: "🐦", from: 3, en: "bird", bn: "পাখি", sound: { en: "Tweet tweet!", bn: "কিচিরমিচির!" } },
  { id: "rabbit", picture: "🐰", from: 3, en: "rabbit", bn: "খরগোশ" },
  { id: "elephant", picture: "🐘", from: 3, en: "elephant", bn: "হাতি" },
  { id: "lion", picture: "🦁", from: 4, en: "lion", bn: "সিংহ", sound: { en: "Roar!", bn: "গরররর!" } },
  { id: "monkey", picture: "🐵", from: 4, en: "monkey", bn: "বানর" },
  { id: "frog", picture: "🐸", from: 4, en: "frog", bn: "ব্যাঙ", sound: { en: "Ribbit!", bn: "ঘ্যাঙর ঘ্যাঙ!" } },
  { id: "horse", picture: "🐴", from: 4, en: "horse", bn: "ঘোড়া" },
  { id: "tiger", picture: "🐯", from: 5, en: "tiger", bn: "বাঘ", sound: { en: "Grr!", bn: "হালুম!" } },
  { id: "goat", picture: "🐐", from: 5, en: "goat", bn: "ছাগল", sound: { en: "Baa!", bn: "ম্যা ম্যা!" } },
  { id: "turtle", picture: "🐢", from: 5, en: "turtle", bn: "কচ্ছপ" },
  { id: "butterfly", picture: "🦋", from: 5, en: "butterfly", bn: "প্রজাপতি" },
];

// `many` marks words that take "those are".
export const FRUITS = [
  { id: "apple", picture: "🍎", from: 2, en: "apple", bn: "আপেল" },
  { id: "banana", picture: "🍌", from: 2, en: "banana", bn: "কলা" },
  { id: "mango", picture: "🥭", from: 2, en: "mango", bn: "আম" },
  { id: "orange", picture: "🍊", from: 2, en: "orange", bn: "কমলা" },
  { id: "grapes", picture: "🍇", from: 3, en: "grapes", bn: "আঙুর", many: true },
  { id: "watermelon", picture: "🍉", from: 3, en: "watermelon", bn: "তরমুজ" },
  { id: "pineapple", picture: "🍍", from: 4, en: "pineapple", bn: "আনারস" },
  { id: "strawberry", picture: "🍓", from: 4, en: "strawberry", bn: "স্ট্রবেরি" },
  { id: "coconut", picture: "🥥", from: 5, en: "coconut", bn: "নারকেল" },
  { id: "pear", picture: "🍐", from: 5, en: "pear", bn: "নাশপাতি" },
  { id: "lemon", picture: "🍋", from: 5, en: "lemon", bn: "লেবু" },
  { id: "cherries", picture: "🍒", from: 5, en: "cherries", bn: "চেরি", many: true },
];

// drawn by pictures.js
export const SHAPES = [
  { id: "circle", from: 2, en: "circle", bn: "গোল" },
  { id: "square", from: 2, en: "square", bn: "চারকোনা" },
  { id: "triangle", from: 2, en: "triangle", bn: "তিনকোনা" },
  { id: "star", from: 3, en: "star", bn: "তারা" },
  { id: "heart", from: 3, en: "heart", bn: "হৃদয়" },
  { id: "rectangle", from: 4, en: "rectangle", bn: "আয়তক্ষেত্র" },
  { id: "oval", from: 4, en: "oval", bn: "ডিম্বাকার" },
  { id: "diamond", from: 5, en: "diamond", bn: "রুইতন" },
  { id: "pentagon", from: 5, en: "pentagon", bn: "পঞ্চভুজ" },
];

// `scale`: how large the picture is drawn
export const SIZES = {
  big: { scale: 1, en: "big", bn: "বড়", most: "biggest" },
  middle: { scale: 0.66, en: "middle", bn: "মাঝারি" },
  small: { scale: 0.38, en: "small", bn: "ছোট", most: "smallest" },
};

// Body parts, touched on a drawing of a child. `view` says whether the face or the whole
// body is shown; every part in that view can be touched, whatever the age.
export const BODY_PARTS = [
  { id: "eyes", view: "face", from: 2, en: "eyes", bn: "চোখ", many: true },
  { id: "nose", view: "face", from: 2, en: "nose", bn: "নাক" },
  { id: "mouth", view: "face", from: 2, en: "mouth", bn: "মুখ" },
  { id: "ears", view: "face", from: 3, en: "ears", bn: "কান", many: true },
  { id: "hair", view: "face", from: 3, en: "hair", bn: "চুল" },
  { id: "hands", view: "body", from: 2, en: "hands", bn: "হাত", many: true },
  { id: "feet", view: "body", from: 2, en: "feet", bn: "পায়ের পাতা", many: true },
  { id: "head", view: "body", from: 3, en: "head", bn: "মাথা" },
  { id: "tummy", view: "body", from: 3, en: "tummy", bn: "পেট" },
  { id: "arms", view: "body", from: 4, en: "arms", bn: "বাহু", many: true },
  { id: "legs", view: "body", from: 4, en: "legs", bn: "পা", many: true },
  { id: "knees", view: "body", from: 5, en: "knees", bn: "হাঁটু", many: true },
];

// index = number
export const NUMBERS = {
  en: ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"],
  bn: ["শূন্য", "একটা", "দুটো", "তিনটা", "চারটা", "পাঁচটা", "ছয়টা", "সাতটা", "আটটা", "নয়টা", "দশটা"],
  bnDigits: ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯", "১০"],
  bnName: ["শূন্য", "এক", "দুই", "তিন", "চার", "পাঁচ", "ছয়", "সাত", "আট", "নয়", "দশ"],
  bnTimes: ["", "একবার", "দুইবার", "তিনবার", "চারবার", "পাঁচবার", "ছয়বার", "সাতবার", "আটবার", "নয়বার", "দশবার"],
};

// "three times" / "one time"
const times = (n) => `${NUMBERS.en[n]} ${n === 1 ? "time" : "times"}`;
// how a Bangla letter and its word are introduced
const banglaWord = (l) => (l.inside ? `${l.word} শব্দে ${l.letter}` : `${l.letter}-তে ${l.word}`);

const capital = (word) => word[0].toUpperCase() + word.slice(1);
const a = (word) => (/^[aeiou]/.test(word) ? "an " : "a ") + word;
// "Those are the ears." / "That is the nose."
const these = (p) => (p.many ? "Those are the " : "That is the ") + p.en + ".";

export const SAY = {
  findColour: (c) => ({ en: `Tap the ${c.en} fish.`, bn: `${c.bn} মাছটা ছোঁও।` }),
  gotColour: (c) => ({ en: `Great job! That is ${c.en}.`, bn: `খুব ভালো! এটা ${c.bn}।` }),
  notColour: (c) => ({ en: `That is ${c.en}. Try again.`, bn: `এটা ${c.bn}। আবার চেষ্টা করো।` }),

  howMany: (t) => ({ en: `How many ${t.en[1]}?`, bn: `কয়টা ${t.bn}?` }),
  gotCount: (n, t) => ({
    en: `Great job! ${capital(NUMBERS.en[n])} ${t.en[n === 1 ? 0 : 1]}.`,
    bn: `খুব ভালো! ${NUMBERS.bn[n]} ${t.bn}।`,
  }),
  notCount: () => ({ en: "Count again.", bn: "আবার গুনে দেখো।" }),

  // animals and fruits
  findThing: (x) => ({ en: `Where ${x.many ? "are" : "is"} the ${x.en}?`, bn: `${x.bn} কোথায়?` }),
  gotThing: (x) => ({
    en: `Great job! ${x.many ? "Those are " + x.en : "That is " + a(x.en)}.`,
    bn: `খুব ভালো! এটা ${x.bn}।`,
  }),
  notThing: (x) => ({
    en: `${x.many ? "Those are" : "That is"} the ${x.en}. Try again.`,
    bn: `এটা ${x.bn}। আবার চেষ্টা করো।`,
  }),
  gotAnimal: (x) => ({
    en: `Great job! That is ${a(x.en)}. ${x.sound?.en ?? ""}`.trim(),
    bn: `খুব ভালো! এটা ${x.bn}। ${x.sound?.bn ?? ""}`.trim(),
  }),

  findShape: (x) => ({ en: `Find the ${x.en}.`, bn: `${x.bn} খুঁজে বের করো।` }),

  // `most`: there are three sizes, so it is the biggest or smallest
  whichSize: (id, most) => ({
    en: most ? `Which one is the ${SIZES[id].most}?` : `Which one is ${SIZES[id].en}?`,
    bn: most ? `কোনটা সবচেয়ে ${SIZES[id].bn}?` : `কোনটা ${SIZES[id].bn}?`,
  }),
  gotSize: (id, most) => ({
    en: `Great job! That is the ${most ? SIZES[id].most : SIZES[id].en + " one"}.`,
    bn: `খুব ভালো! এটা ${most ? "সবচেয়ে " : ""}${SIZES[id].bn}।`,
  }),
  notSize: (id) => ({ en: `That is the ${SIZES[id].en} one. Try again.`, bn: `এটা ${SIZES[id].bn}। আবার চেষ্টা করো।` }),

  touch: (p) => ({ en: `Touch the ${p.en}.`, bn: `${p.bn} ছোঁও।` }),
  gotPart: (p) => ({ en: `Great job! ${these(p)}`, bn: `খুব ভালো! এটা ${p.bn}।` }),
  notPart: (p) => ({ en: `${these(p)} Try again.`, bn: `এটা ${p.bn}। আবার চেষ্টা করো।` }),

  // English letters are spoken in English, Bangla letters in Bangla. The English text of a
  // Bangla question is only used when the device has no Bangla voice.
  findLetter: (l) => (l.script === "en"
    ? { en: `${l.letter} is for ${l.word}. Find ${l.letter}.`, bn: `${l.letter} খুঁজে বের করো।` }
    : { en: `Find the Bangla letter "${l.sound}".`, bn: `${banglaWord(l)}। ${l.letter} খুঁজে বের করো।` }),
  listenLetter: (l) => (l.script === "en"
    ? { en: "Listen, and find the letter.", bn: "শোনো, অক্ষরটা খুঁজে বের করো।" }
    : { en: "Listen, and find the letter.", bn: "শোনো, বর্ণটা খুঁজে বের করো।" }),
  gotLetter: (l) => (l.script === "en"
    ? { en: `Great job! ${l.letter} is for ${l.word}.`, bn: `খুব ভালো! এটা ${l.letter}।` }
    : { en: `Great job! That is "${l.sound}".`, bn: `খুব ভালো! ${banglaWord(l)}।` }),
  notLetter: (l) => (l.script === "en"
    ? { en: `That is ${l.letter}. Try again.`, bn: `এটা ${l.letter}। আবার চেষ্টা করো।` }
    : { en: `That is "${l.sound}". Try again.`, bn: `এটা ${l.letter}। আবার চেষ্টা করো।` }),

  findNumber: (n) => ({ en: `Find number ${NUMBERS.en[n]}.`, bn: `${NUMBERS.bnName[n]} সংখ্যাটা খুঁজে বের করো।` }),
  listenNumber: () => ({ en: "Listen, and find the number.", bn: "শোনো, সংখ্যাটা খুঁজে বের করো।" }),
  gotNumber: (n) => ({ en: `Great job! That is ${NUMBERS.en[n]}.`, bn: `খুব ভালো! এটা ${NUMBERS.bnName[n]}।` }),
  notNumber: (n) => ({ en: `That is ${NUMBERS.en[n]}. Try again.`, bn: `এটা ${NUMBERS.bnName[n]}। আবার চেষ্টা করো।` }),

  feedTimes: (n) => ({ en: `Feed the koi ${times(n)}.`, bn: `মাছকে ${NUMBERS.bnTimes[n]} খাবার দাও।` }),
  counted: (n) => ({ en: `${capital(NUMBERS.en[n])}!`, bn: `${NUMBERS.bnName[n]}!` }),
  fedAll: (n) => ({
    en: `${capital(NUMBERS.en[n])}! Great job! You fed them ${times(n)}.`,
    bn: `${NUMBERS.bnName[n]}! খুব ভালো! তুমি ${NUMBERS.bnTimes[n]} খাবার দিয়েছ।`,
  }),

  foodLeft: (n) => ({ en: `${n} food left.`, bn: `আর ${NUMBERS.bnDigits[n] ?? n}টা খাবার আছে।` }),
  hello: () => ({ en: "Hello! Let us learn.", bn: "হ্যালো! চলো শিখি।" }),
};
