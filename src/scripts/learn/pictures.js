// The pictures in questions and answers, as HTML text. Three kinds:
//   - photographs of animals, fruit and things (see art.js)
//   - canvases painted with the pond's own art (see painted.js)
//   - glossy shapes drawn as SVG
import { ART } from "./art.js";

const painted = (name, more = "") => `<canvas class="art art-${name}" data-art="${name}" aria-hidden="true"${more}></canvas>`;

// a koi of one colour
export const fish = (colour) => painted("fish", ` data-colour="${colour}"`);

const THINGS = {
  flower: () => painted("flower"),
  leaf: () => painted("leaf"),
  fish: () => `<img class="art art-koi" src="images/koi-1.png" alt="">`,
};
// something to count
export const thing = (id) => THINGS[id]();

export const pellet = () => painted("pellet");
export const bead = () => `<i class="bead" aria-hidden="true"></i>`;
export const play = () => `<span class="play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z"/></svg></span>`;

// the picture for an emoji: a photograph where there is one
export const emoji = (character) => (ART[character]
  ? `<img class="art emoji photo" src="photos/${ART[character]}.webp" alt="" draggable="false">`
  : `<span class="art emoji" aria-hidden="true">${character}</span>`);

// the same picture, drawn larger or smaller
export const sized = (character, scale) => `<span class="sized" style="--size: ${scale}">${emoji(character)}</span>`;

const SHAPES = {
  circle: `<circle cx="50" cy="50" r="43"/>`,
  square: `<rect x="11" y="11" width="78" height="78" rx="10"/>`,
  triangle: `<path d="M44 12q6-9 12 0l38 66q5 10-6 10H12q-11 0-6-10Z"/>`,
  star: `<polygon points="50,5 62,36 95,38 69,59 78,91 50,73 22,91 31,59 5,38 38,36"/>`,
  heart: `<path d="M50 90C18 68 6 51 6 33c0-14 11-24 24-24 9 0 16 5 20 13 4-8 11-13 20-13 13 0 24 10 24 24 0 18-12 35-44 57Z"/>`,
  rectangle: `<rect x="4" y="24" width="92" height="52" rx="9"/>`,
  oval: `<ellipse cx="50" cy="50" rx="46" ry="30"/>`,
  diamond: `<polygon points="50,4 86,50 50,96 14,50"/>`,
  pentagon: `<polygon points="50,6 95,39 78,92 22,92 5,39"/>`,
};
// mixes a colour with white (t > 0) or black (t < 0)
const tone = (hex, t) => "#" + [1, 3, 5].map((i) => {
  const v = parseInt(hex.slice(i, i + 2), 16);
  return Math.round(v + ((t > 0 ? 255 : 0) - v) * Math.abs(t)).toString(16).padStart(2, "0");
}).join("");

export function shape(id, colour) {
  const fill = "glossy-" + colour.slice(1);
  return `<svg class="art art-shape" viewBox="0 0 100 100" aria-hidden="true">
    <defs><radialGradient id="${fill}" cx="35%" cy="28%" r="80%">
      <stop offset="0" stop-color="${tone(colour, 0.55)}"/><stop offset=".45" stop-color="${colour}"/><stop offset="1" stop-color="${tone(colour, -0.35)}"/>
    </radialGradient></defs>
    <g fill="url(#${fill})" stroke="${tone(colour, -0.45)}" stroke-width="2.5" stroke-linejoin="round">${SHAPES[id]}</g>
  </svg>`;
}

// a letter card
export const letter = (character, lang) => `<span class="letter" lang="${lang}">${character}</span>`;

// a written English word
export const word = (text) => `<span class="word" lang="en">${text}</span>`;

// a number card: the numeral, usually with that many beads for a child who can't read it yet
export function number(n, digits, withBeads = true) {
  const beads = withBeads ? `<span class="beads">${bead().repeat(n)}</span>` : "";
  return `<span class="numeral">${digits}</span>${beads}`;
}
