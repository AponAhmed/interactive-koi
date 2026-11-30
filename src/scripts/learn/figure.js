// A drawing of a child for the body-part questions. The art is drawn first; on top of it
// each part has an invisible "spot" to touch, which the styles light up when answered.
// Gradients give it a soft, rounded look.
const LINE = 'stroke="#8A5236" stroke-width="1.2" stroke-linejoin="round"';

const radial = (id, light, mid, dark) =>
  `<radialGradient id="${id}" cx="38%" cy="30%" r="78%"><stop offset="0" stop-color="${light}"/><stop offset=".55" stop-color="${mid}"/><stop offset="1" stop-color="${dark}"/></radialGradient>`;

const DEFS = `<defs>
  ${radial("kid-skin", "#FFDCC0", "#F4B98D", "#D98F66")}
  ${radial("kid-hair", "#8A5530", "#53301A", "#2B170B")}
  ${radial("kid-shirt", "#7FE0F2", "#2FA3C9", "#17678A")}
  ${radial("kid-shorts", "#7C9BE0", "#3C5A99", "#23376A")}
  ${radial("kid-shoe", "#FF8A7A", "#E5322D", "#9C1612")}
  ${radial("kid-cheek", "#F47F78", "#F47F78", "#F47F78").replace('stop offset="1" stop-color="#F47F78"', 'stop offset="1" stop-color="#F47F78" stop-opacity="0"')}
  <radialGradient id="kid-floor"><stop offset="0" stop-color="#7A5A3A" stop-opacity=".35"/><stop offset="1" stop-color="#7A5A3A" stop-opacity="0"/></radialGradient>
</defs>`;

// both sides of a pair: the shape on the left, and its mirror image
const both = (shape) => `${shape}<g transform="matrix(-1 0 0 1 200 0)">${shape}</g>`;

const ART = DEFS +
  `<ellipse cx="100" cy="287" rx="64" ry="9" fill="url(#kid-floor)"/>` +
  // legs, socks, shoes
  both(`<rect ${LINE} x="76" y="196" width="19" height="76" rx="9" fill="url(#kid-skin)"/>`) +
  both(`<rect x="76.6" y="256" width="17.8" height="17" rx="5" fill="#FFF" stroke="#C9CED6"/>`) +
  both(`<path ${LINE} fill="url(#kid-shoe)" d="M63 281c0-8 8-13 18-13s17 5 17 11c0 5-3 9-8 9H72c-6 0-9-3-9-7Z"/><path d="M66 284h29" stroke="#FFF" stroke-width="2.5" stroke-linecap="round" fill="none"/><path d="M76 273l10 3" stroke="#FFF" stroke-width="1.8" stroke-linecap="round"/>`) +
  // arms, hands with fingers
  both(`<path d="M72 118 44 170" fill="none" stroke="#8A5236" stroke-width="18.5" stroke-linecap="round"/><path d="M72 118 44 170" fill="none" stroke="url(#kid-skin)" stroke-width="16" stroke-linecap="round"/>`) +
  both(`<circle ${LINE} cx="40" cy="179" r="12" fill="url(#kid-skin)"/><path d="M33 186l-3 4M39 189l-1 5M46 188l1 4" stroke="#8A5236" stroke-width="1.2" stroke-linecap="round"/>`) +
  // neck, shorts, shirt
  `<rect x="89" y="94" width="22" height="20" rx="7" fill="#DD9A70"/>` +
  `<path ${LINE} fill="url(#kid-shorts)" d="M70 176h60l4 42h-27l-7-18-7 18H66Z"/>` +
  `<path ${LINE} fill="url(#kid-shirt)" d="M76 106q24-10 48 0l16 22-14 10-2-8v52q-24 6-48 0v-52l-2 8-14-10Z"/>` +
  `<path d="M87 103q13 13 26 0" fill="none" stroke="#FFF" stroke-width="3.5" stroke-linecap="round"/>` +
  `<circle cx="100" cy="166" r="2.5" fill="#145F78"/>` + // tummy button
  // head: ears, face, hair
  both(`<ellipse ${LINE} cx="56" cy="62" rx="9" ry="13" fill="url(#kid-skin)"/><path d="M57 55q-6 6-1 15" fill="none" stroke="#B4704A" stroke-width="1.8" stroke-linecap="round"/>`) +
  `<ellipse ${LINE} cx="100" cy="60" rx="44" ry="46" fill="url(#kid-skin)"/>` +
  `<path fill="url(#kid-hair)" d="M55 58C47 17 76 4 101 5s55 13 44 53c-8-6-12-14-14-22-18 12-48 14-66 6-2 7-5 12-10 16Z"/>` +
  `<path d="M74 21q20-12 44-5M70 30q14-6 24-6" fill="none" stroke="#B07A4A" stroke-width="2" stroke-linecap="round" opacity=".7"/>` +
  both(`<path d="M73 46q9-6 18-1" fill="none" stroke="#4A2A15" stroke-width="2.8" stroke-linecap="round"/>`) +
  both(`<ellipse cx="82" cy="60" rx="8.5" ry="9.5" fill="#fff"/><circle cx="83" cy="61" r="5.8" fill="#6B3F22"/><circle cx="83" cy="61" r="3.1" fill="#170C05"/><circle cx="80.6" cy="58.4" r="1.9" fill="#fff"/><circle cx="85" cy="64" r=".8" fill="#fff"/><path d="M73.5 56.5q8.5-10 17 0" fill="none" stroke="#3A1F10" stroke-width="2" stroke-linecap="round"/>`) +
  `<path d="M99 66q-6 11 1 12.5 4 .5 6-2" fill="none" stroke="#B4704A" stroke-width="2.2" stroke-linecap="round"/>` +
  `<ellipse cx="99" cy="75" rx="2.6" ry="1.6" fill="#FFE3CE" opacity=".8"/>` +
  `<path d="M85 86q15 4 30 0-2 14-15 14t-15-14Z" fill="#8E232B" stroke="#8A4036" stroke-width="1.2" stroke-linejoin="round"/>` +
  `<path d="M87 87q13 3.5 26 0l-1.5 4q-11.5 3-23 0Z" fill="#fff"/><path d="M92 97q8-6 16 0-8 5-16 0Z" fill="#F0848A"/>` +
  both(`<circle cx="68" cy="79" r="9" fill="url(#kid-cheek)" opacity=".65"/>`);

const oval = (cx, cy, rx, ry, turn = 0) =>
  `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"${turn ? ` transform="rotate(${turn} ${cx} ${cy})"` : ""}/>`;

// Where each part can be touched. Later ones lie on top where two overlap.
const SPOTS = {
  face: {
    hair: `<path d="M55 50C52 18 76 5 100 5s50 13 45 45q-8-8-13-17-30 14-64 4-5 9-13 13Z"/>`,
    ears: both(oval(54, 63, 11, 15)),
    eyes: both(oval(82, 58, 12, 12)),
    nose: oval(101, 73, 10, 9),
    mouth: oval(100, 92, 20, 10),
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
const VIEWS = { face: "38 0 124 112", body: "10 0 180 298" };

export function figure(view) {
  const spots = Object.entries(SPOTS[view])
    .map(([part, shape]) => `<g class="spot" data-part="${part}" role="button" tabindex="0">${shape}</g>`).join("");
  return `<svg class="figure" viewBox="${VIEWS[view]}" preserveAspectRatio="xMidYMid meet">${ART}${spots}</svg>`;
}
