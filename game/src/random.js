// Gobble Dash — a small deterministic random source.
//
// The world is generated from a seed, so the same seed always builds the
// same farmyard: the same ovens, knives and corn in the same places.
// Screenshots use a fixed seed, so they show the same game every time.

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Draw a number in [min, max) from a generator function.
export function range(rand, min, max) {
  return min + rand() * (max - min);
}

// Pick one entry of an array from a generator function.
export function pick(rand, list) {
  return list[Math.floor(rand() * list.length)];
}
