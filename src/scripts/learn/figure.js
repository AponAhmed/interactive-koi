// A drawing of a child for the body-part questions. The art is drawn first; on top of it
// each part has an invisible "spot" to touch, which the styles light up when answered.
const SKIN = "#F2B98F", HAIR = "#4A2C1A", SHIRT = "#2FA3C9", SHORTS = "#3C5A99", SHOE = "#E5322D";
const LINE = 'stroke="#6B3E26" stroke-width="2" stroke-linejoin="round"';

// both sides of a pair: the shape on the left, and its mirror image
const both = (shape) => `${shape}<g transform="matrix(-1 0 0 1 200 0)">${shape}</g>`;

const ART =
  // legs, shoes
  both(`<rect ${LINE} x="76" y="196" width="19" height="76" rx="9" fill="${SKIN}"/>`) +
  both(`<ellipse ${LINE} cx="81" cy="278" rx="18" ry="11" fill="${SHOE}"/>`) +
  // arms, hands
  both(`<path d="M72 118 44 170" fill="none" stroke="${SKIN}" stroke-width="17" stroke-linecap="round"/>`) +
  both(`<circle ${LINE} cx="40" cy="179" r="12" fill="${SKIN}"/>`) +
  // body
  `<path ${LINE} fill="${SHORTS}" d="M70 176h60l4 42h-27l-7-18-7 18H66Z"/>` +
  `<path ${LINE} fill="${SHIRT}" d="M76 106q24-10 48 0l16 22-14 10-2-8v52H76v-52l-2 8-14-10Z"/>` +
  `<circle cx="100" cy="166" r="2.5" fill="#145F78"/>` + // tummy button
  // head: ears, face, hair
  both(`<ellipse ${LINE} cx="56" cy="62" rx="9" ry="13" fill="${SKIN}"/>`) +
  `<ellipse ${LINE} cx="100" cy="60" rx="44" ry="46" fill="${SKIN}"/>` +
  `<path fill="${HAIR}" d="M55 56C50 18 76 6 100 6s52 12 45 50c-8-6-12-14-14-22-18 12-48 14-66 6-2 7-5 12-10 16Z"/>` +
  both(`<path d="M74 46q8-5 16 0" fill="none" stroke="${HAIR}" stroke-width="2.5" stroke-linecap="round"/>`) +
  both(`<ellipse cx="82" cy="59" rx="8" ry="9" fill="#fff" stroke="#6B3E26" stroke-width="1.5"/><circle cx="83" cy="60" r="4.5" fill="#2B1B10"/><circle cx="81.5" cy="58" r="1.5" fill="#fff"/>`) +
  `<path d="M100 66q-7 12 0 13 4 0 5-2" fill="none" stroke="#B4704A" stroke-width="2.5" stroke-linecap="round"/>` +
  `<path d="M85 87q15 15 30 0Z" fill="#B9343B" stroke="#6B3E26" stroke-width="1.5" stroke-linejoin="round"/>` +
  both(`<circle cx="68" cy="78" r="6" fill="#EF8F83" opacity=".5"/>`);

const oval = (cx, cy, rx, ry, turn = 0) =>
  `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"${turn ? ` transform="rotate(${turn} ${cx} ${cy})"` : ""}/>`;

// Where each part can be touched. Later ones lie on top where two overlap.
const SPOTS = {
  face: {
    hair: `<path d="M55 50C52 18 76 5 100 5s50 13 45 45q-8-8-13-17-30 14-64 4-5 9-13 13Z"/>`,
    ears: both(oval(54, 63, 11, 15)),
    eyes: both(oval(82, 58, 12, 12)),
    nose: oval(101, 73, 10, 9),
    mouth: oval(100, 91, 20, 10),
  },
  body: {
    head: oval(100, 56, 52, 52),
    tummy: oval(100, 155, 25, 28),
    arms: both(oval(60, 140, 11, 31, 28)),
    hands: both(oval(39, 180, 20, 20)),
    legs: both(oval(85, 232, 14, 38)),
    knees: both(oval(85, 238, 15, 16)),
    feet: both(oval(81, 278, 24, 19)),
  },
};
// the face view shows only the head, so its parts are big enough for small fingers
const VIEWS = { face: "38 0 124 112", body: "10 0 180 296" };

export function figure(view) {
  const spots = Object.entries(SPOTS[view])
    .map(([part, shape]) => `<g class="spot" data-part="${part}" role="button" tabindex="0">${shape}</g>`).join("");
  return `<svg class="figure" viewBox="${VIEWS[view]}" preserveAspectRatio="xMidYMid meet">${ART}${spots}</svg>`;
}
