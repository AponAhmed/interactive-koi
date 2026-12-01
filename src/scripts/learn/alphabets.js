// The English and Bangla alphabets. Each letter has a word to remember it by, and a picture,
// named by an emoji (art.js gives the photograph for it). Letters are listed in teaching order; older children meet more of them.

// how many letters, from the start of the list, each age works on
export const LETTERS_BY_AGE = {
  en: { 2: 5, 3: 10, 4: 17, 5: 26 }, // A–E, A–J, A–Q, A–Z
  bn: { 2: 5, 3: 11, 4: 21, 5: 43 }, // অ–উ, all vowels, vowels and ক–ঞ, everything
};

// [letter, word, picture]
export const ENGLISH = [
  ["A", "apple", "🍎"], ["B", "ball", "⚽"], ["C", "cat", "🐱"], ["D", "dog", "🐶"], ["E", "elephant", "🐘"],
  ["F", "fish", "🐟"], ["G", "grapes", "🍇"], ["H", "hat", "🎩"], ["I", "ice cream", "🍨"], ["J", "juice", "🧃"],
  ["K", "kite", "🪁"], ["L", "lion", "🦁"], ["M", "mango", "🥭"], ["N", "nose", "👃"], ["O", "orange", "🍊"],
  ["P", "parrot", "🦜"], ["Q", "queen", "👸"], ["R", "rabbit", "🐰"], ["S", "sun", "🌞"], ["T", "tiger", "🐯"],
  ["U", "umbrella", "☂️"], ["V", "violin", "🎻"], ["W", "watch", "⌚"], ["X", "xylophone", "🎼"], ["Y", "yo-yo", "🪀"],
  ["Z", "zebra", "🦓"],
];

// [letter, word, picture, how to say the letter in English, true if it comes inside the word]
export const BANGLA = [
  // স্বরবর্ণ (vowels)
  ["অ", "অজগর", "🐍", "aw"], ["আ", "আম", "🥭", "aa"], ["ই", "ইঁদুর", "🐭", "short i"], ["ঈ", "ঈগল", "🦅", "long ee"],
  ["উ", "উট", "🐫", "short u"], ["ঊ", "ঊষা", "🌅", "long oo"], ["ঋ", "ঋষি", "🧘", "ri"], ["এ", "একতারা", "🪕", "e"],
  ["ঐ", "ঐরাবত", "🐘", "oi"], ["ও", "ওজন", "⚖️", "o"], ["ঔ", "ঔষধ", "💊", "ou"],
  // ব্যঞ্জনবর্ণ (consonants)
  ["ক", "কলা", "🍌", "ko"], ["খ", "খরগোশ", "🐰", "kho"], ["গ", "গরু", "🐮", "go"], ["ঘ", "ঘোড়া", "🐴", "gho"],
  ["ঙ", "ব্যাঙ", "🐸", "ungo", true], ["চ", "চাঁদ", "🌙", "cho"], ["ছ", "ছাতা", "☂️", "chho"], ["জ", "জাহাজ", "🚢", "jo"],
  ["ঝ", "ঝুড়ি", "🧺", "jho"], ["ঞ", "মিঞা", "👨", "neeyo", true], ["ট", "টমেটো", "🍅", "hard to"], ["ঠ", "ঠোঁট", "👄", "hard tho"],
  ["ড", "ডিম", "🥚", "hard do"], ["ঢ", "ঢোল", "🥁", "hard dho"], ["ণ", "হরিণ", "🦌", "hard no", true], ["ত", "তরমুজ", "🍉", "to"],
  ["থ", "থালা", "🍽️", "tho"], ["দ", "দাঁত", "🦷", "do"], ["ধ", "ধান", "🌾", "dho"], ["ন", "নৌকা", "⛵", "no"],
  ["প", "পাখি", "🐦", "po"], ["ফ", "ফুল", "🌸", "pho"], ["ব", "বই", "📚", "bo"], ["ভ", "ভালুক", "🐻", "bho"],
  ["ম", "মাছ", "🐟", "mo"], ["য", "যাত্রী", "🧳", "jo, called ontostho"], ["র", "রংধনু", "🌈", "ro"], ["ল", "লেবু", "🍋", "lo"],
  ["শ", "শিয়াল", "🦊", "sho"], ["ষ", "ষাঁড়", "🐂", "hard sho"], ["স", "সিংহ", "🦁", "so"], ["হ", "হাতি", "🐘", "ho"],
];
