// A small seeded random generator (mulberry32), so the night sky's stars and fireflies
// are the same every visit for a given seed, and ?seed=N reproduces a screenshot exactly.

/** Make a generator that returns a float in [0, 1) from an integer seed. */
export function createRandom(seed) {
  let state = seed >>> 0;
  return function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

/** Pick a value in [min, max) from a generator. */
export function range(random, min, max) {
  return min + random() * (max - min);
}

/** Pick one entry of an array from a generator. */
export function pick(random, entries) {
  return entries[Math.floor(random() * entries.length)];
}
