// Seeded randomness: one small mulberry32 generator, so a seed always deals the same rack and the
// screenshot scenes (?shot=play&seed=1) render the identical frame every time they are taken.

/** A mulberry32 generator: call it for a float in [0, 1), every call the next in the seed's stream. */
export function createRng(seed) {
  let state = seed >>> 0;
  return function nextRandom() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** The tile bag, weighted like a well-loved letter game: vowels and common consonants turn up often. */
export const LETTER_BAG =
  'AAAAAAAAABBCCDDDDEEEEEEEEEEEEFFGGGHHIIIIIIIIIJKLLLLMMNNNNNNOOOOOOOOPPQRRRRRRSSSSTTTTTTUUUUVVWWXYYZ';

/** One letter drawn from the bag. */
export function drawLetter(rng) {
  return LETTER_BAG[Math.floor(rng() * LETTER_BAG.length)];
}

/** Fisher–Yates shuffle, in place, driven by the seeded generator. */
export function shuffle(rng, items) {
  for (let index = items.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(rng() * (index + 1));
    [items[index], items[swap]] = [items[swap], items[index]];
  }
  return items;
}
