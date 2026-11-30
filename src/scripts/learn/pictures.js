// Simple, bright pictures drawn as SVG (animals use the device's emoji), so there are no image files.
const svg = (body) => `<svg viewBox="0 0 100 100" aria-hidden="true">${body}</svg>`;
const OUTLINE = 'stroke="#123C41" stroke-width="3" stroke-linejoin="round"';

export const fish = (colour = "#FF8A1F") => svg(
  `<path ${OUTLINE} fill="${colour}" d="M68 50 94 28c-3 14-3 30 0 44Z"/>` +
  `<path ${OUTLINE} fill="${colour}" d="M6 50c10-22 28-30 44-24 10 4 18 14 22 24-4 10-12 20-22 24-16 6-34-2-44-24Z"/>` +
  `<circle cx="26" cy="42" r="8" fill="#fff" stroke="#123C41" stroke-width="2"/><circle cx="24" cy="43" r="4" fill="#123C41"/>` +
  `<path d="M13 60q7 6 15 1" fill="none" stroke="#123C41" stroke-width="3" stroke-linecap="round"/>`,
);

const flower = () => svg(
  Array.from({ length: 6 }, (_, i) =>
    `<ellipse ${OUTLINE} fill="#FF7EB3" cx="50" cy="24" rx="15" ry="22" transform="rotate(${i * 60} 50 50)"/>`).join("") +
  `<circle ${OUTLINE} fill="#FFD21F" cx="50" cy="50" r="15"/>`,
);

const leaf = () => svg(
  `<path ${OUTLINE} fill="#4FB04A" d="M10 90C6 40 36 8 92 8c2 52-30 86-82 82Z"/>` +
  `<path d="M16 84Q48 56 78 24" fill="none" stroke="#123C41" stroke-width="3" stroke-linecap="round"/>`,
);

const THINGS = { flower, leaf, fish: () => fish() };
export const thing = (id) => THINGS[id]();

// the device's own emoji: colourful and familiar, with nothing to download
export const emoji = (character) => `<span class="emoji" aria-hidden="true">${character}</span>`;

// a letter card
export const letter = (character, lang) => `<span class="letter" lang="${lang}">${character}</span>`;

// a number card: the numeral, usually with that many dots for a child who can't read it yet
export function number(n, digits, withDots = true) {
  const dots = withDots ? `<span class="dots" aria-hidden="true">${"<i></i>".repeat(n)}</span>` : "";
  return `<span class="numeral">${digits}</span>${dots}`;
}
