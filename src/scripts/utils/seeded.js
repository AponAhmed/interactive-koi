// Repeatable random numbers from 0 to 1, so something repainted keeps its looks.
export function seeded(seed) {
  let state = (seed % 2147483646) + 1;
  const next = () => (state = (state * 16807) % 2147483647) / 2147483647;
  next(); next(); // the first numbers of small seeds are all small
  return next;
}
