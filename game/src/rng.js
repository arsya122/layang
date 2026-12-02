/** A small seeded generator shared by every procedural system. */
export function mulberry32(seed) {
  let state = seed >>> 0;
  return function next() {
    state += 0x6D2B79F5;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

export function seedFromQuery() {
  const value = Number(new URLSearchParams(location.search).get('seed'));
  return Number.isFinite(value) && value !== 0 ? value >>> 0 : 20261202;
}
