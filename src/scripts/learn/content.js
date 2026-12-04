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
  { id: "white", hex: "#ECEFF2", from: 5, en: "white", bn: "সাদা" },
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

export const BIRDS = [
  { id: "duck", picture: "🦆", from: 2, en: "duck", bn: "হাঁস", sound: { en: "Quack quack!", bn: "প্যাঁক প্যাঁক!" } },
  { id: "hen", picture: "🐔", from: 2, en: "hen", bn: "মুরগি", sound: { en: "Cluck cluck!", bn: "কক কক!" } },
  { id: "parrot", picture: "🦜", from: 2, en: "parrot", bn: "টিয়া" },
  { id: "crow", picture: "🐦‍⬛", from: 2, en: "crow", bn: "কাক", sound: { en: "Caw caw!", bn: "কা কা!" } },
  { id: "pigeon", picture: "🕊️", from: 3, en: "pigeon", bn: "কবুতর", sound: { en: "Coo coo!", bn: "বাকবাকুম!" } },
  { id: "peacock", picture: "🦚", from: 3, en: "peacock", bn: "ময়ূর" },
  { id: "owl", picture: "🦉", from: 3, en: "owl", bn: "পেঁচা", sound: { en: "Hoot hoot!", bn: "হুতুম হুতুম!" } },
  { id: "sparrow", picture: "sparrow", from: 4, en: "sparrow", bn: "চড়ুই", sound: { en: "Chirp chirp!", bn: "কিচিরমিচির!" } },
  { id: "swan", picture: "🦢", from: 4, en: "swan", bn: "রাজহাঁস" },
  { id: "eagle", picture: "🦅", from: 4, en: "eagle", bn: "ঈগল" },
  { id: "magpie-robin", picture: "magpie-robin", from: 4, en: "magpie robin", bn: "দোয়েল" },
  { id: "kingfisher", picture: "kingfisher", from: 5, en: "kingfisher", bn: "মাছরাঙা" },
  { id: "penguin", picture: "🐧", from: 5, en: "penguin", bn: "পেঙ্গুইন" },
];

export const FLOWERS = [
  { id: "rose", picture: "🌹", from: 2, en: "rose", bn: "গোলাপ" },
  { id: "sunflower", picture: "🌻", from: 2, en: "sunflower", bn: "সূর্যমুখী" },
  { id: "lotus", picture: "🪷", from: 2, en: "lotus", bn: "পদ্ম" },
  { id: "water-lily", picture: "water-lily", from: 3, en: "water lily", bn: "শাপলা" },
  { id: "marigold", picture: "🏵️", from: 3, en: "marigold", bn: "গাঁদা" },
  { id: "hibiscus", picture: "🌺", from: 3, en: "hibiscus", bn: "জবা" },
  { id: "tulip", picture: "🌷", from: 4, en: "tulip", bn: "টিউলিপ" },
  { id: "daisy", picture: "🌼", from: 4, en: "daisy", bn: "ডেইজি" },
  { id: "jasmine", picture: "jasmine", from: 4, en: "jasmine", bn: "বেলি" },
  { id: "tuberose", picture: "tuberose", from: 5, en: "tuberose", bn: "রজনীগন্ধা" },
  { id: "kadam", picture: "kadam", from: 5, en: "kadam flower", bn: "কদম" },
  { id: "krishnachura", picture: "krishnachura", from: 5, en: "flame tree", bn: "কৃষ্ণচূড়া" },
];

export const VEHICLES = [
  { id: "car", picture: "🚗", from: 2, en: "car", bn: "গাড়ি", sound: { en: "Beep beep!", bn: "পিপ পিপ!" } },
  { id: "bus", picture: "🚌", from: 2, en: "bus", bn: "বাস", sound: { en: "Honk honk!", bn: "ভোঁ ভোঁ!" } },
  { id: "airplane", picture: "✈️", from: 2, en: "airplane", bn: "উড়োজাহাজ", sound: { en: "Zoom!", bn: "শোঁ শোঁ!" } },
  { id: "boat", picture: "⛵", from: 2, en: "boat", bn: "নৌকা" },
  { id: "train", picture: "🚆", from: 3, en: "train", bn: "রেলগাড়ি", sound: { en: "Choo choo!", bn: "ঝিক ঝিক!" } },
  { id: "bicycle", picture: "🚲", from: 3, en: "bicycle", bn: "সাইকেল", sound: { en: "Ring ring!", bn: "ক্রিং ক্রিং!" } },
  { id: "rickshaw", picture: "🛺", from: 3, en: "rickshaw", bn: "রিকশা", sound: { en: "Ting ting!", bn: "টুং টাং!" } },
  { id: "truck", picture: "🚚", from: 4, en: "truck", bn: "ট্রাক" },
  { id: "motorcycle", picture: "🏍️", from: 4, en: "motorcycle", bn: "মোটরসাইকেল", sound: { en: "Vroom!", bn: "ভুম ভুম!" } },
  { id: "ship", picture: "🚢", from: 4, en: "ship", bn: "জাহাজ" },
  { id: "helicopter", picture: "🚁", from: 5, en: "helicopter", bn: "হেলিকপ্টার" },
  { id: "ambulance", picture: "🚑", from: 5, en: "ambulance", bn: "অ্যাম্বুলেন্স", sound: { en: "Nee naw!", bn: "প্যাঁ পোঁ!" } },
];

// everyday English words. `many` marks words that take "those are".
export const WORDS = [
  { id: "ball", picture: "⚽", from: 2, en: "ball", bn: "বল" },
  { id: "book", picture: "📚", from: 2, en: "book", bn: "বই" },
  { id: "cup", picture: "☕", from: 2, en: "cup", bn: "কাপ" },
  { id: "shoe", picture: "👟", from: 2, en: "shoe", bn: "জুতা" },
  { id: "bed", picture: "🛏️", from: 2, en: "bed", bn: "বিছানা" },
  { id: "egg", picture: "🥚", from: 2, en: "egg", bn: "ডিম" },
  { id: "chair", picture: "🪑", from: 3, en: "chair", bn: "চেয়ার" },
  { id: "spoon", picture: "🥄", from: 3, en: "spoon", bn: "চামচ" },
  { id: "house", picture: "🏠", from: 3, en: "house", bn: "বাড়ি" },
  { id: "tree", picture: "🌳", from: 3, en: "tree", bn: "গাছ" },
  { id: "hat", picture: "🎩", from: 3, en: "hat", bn: "টুপি" },
  { id: "door", picture: "🚪", from: 3, en: "door", bn: "দরজা" },
  { id: "table", picture: "table", from: 4, en: "table", bn: "টেবিল" },
  { id: "clock", picture: "🕰️", from: 4, en: "clock", bn: "ঘড়ি" },
  { id: "pencil", picture: "✏️", from: 4, en: "pencil", bn: "পেন্সিল" },
  { id: "key", picture: "🔑", from: 4, en: "key", bn: "চাবি" },
  { id: "umbrella", picture: "☂️", from: 4, en: "umbrella", bn: "ছাতা" },
  { id: "plate", picture: "🍽️", from: 4, en: "plate", bn: "থালা" },
  { id: "window", picture: "🪟", from: 5, en: "window", bn: "জানালা" },
  { id: "bag", picture: "🎒", from: 5, en: "bag", bn: "ব্যাগ" },
  { id: "scissors", picture: "✂️", from: 5, en: "scissors", bn: "কাঁচি", many: true },
  { id: "toothbrush", picture: "🪥", from: 5, en: "toothbrush", bn: "টুথব্রাশ" },
  { id: "candle", picture: "🕯️", from: 5, en: "candle", bn: "মোমবাতি" },
  { id: "lamp", picture: "lamp", from: 5, en: "lamp", bn: "বাতি" },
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

  // English words: the English is said first, then what it means
  gotWord: (x) => ({
    en: `Great job! ${x.many ? "Those are " + x.en : "That is " + a(x.en)}.`,
    bn: `${x.en} মানে ${x.bn}।`,
  }),
  readWord: () => ({ en: "What is this? Tap the word.", bn: "এটা কী? ইংরেজি শব্দটা ছোঁও।" }),
  notWord: (x) => ({ en: `That word is ${x.en}. Try again.`, bn: "আবার চেষ্টা করো।" }),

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
