import type { Digits, Sum } from './types.ts';
// Mulberry32. The sequence is part of the sheet and simulation recipes.
export function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const hardness = ([a, b]: Sum) => {
  let k = 0,
    f = 0,
    x = a,
    y = b;
  while (x > 0) {
    const t = (x % 10) - k,
      u = y % 10;
    if (t < u) {
      f += 2 + (x % 10 === 0 ? 1 : 0);
      k = 1;
    } else k = 0;
    x = Math.floor(x / 10);
    y = Math.floor(y / 10);
  }
  return f * 10 + String(a).length * 3 + String(b).length;
};
export const borrows = ([a, b]: Sum) => {
  let k = 0,
    f = 0,
    x = a,
    y = b;
  while (x > 0) {
    const t = (x % 10) - k;
    if (t < y % 10) {
      f++;
      k = 1;
    } else k = 0;
    x = Math.floor(x / 10);
    y = Math.floor(y / 10);
  }
  return f;
};
export function pool(level: Digits, rand: () => number, size = 900): Sum[] {
  const s = new Set<string>();
  const out: Sum[] = [];
  const hi = 10 ** level - 1;
  const d = (z = 0.22, o = 0.14) => {
    const x = rand();
    return x < z ? 0 : x < z + o ? 1 : 2 + Math.floor(rand() * 8);
  };
  let guard = 0;
  while (out.length < size && guard++ < size * 60) {
    const len = level === 4 ? (rand() < 0.72 ? 4 : 3) : level === 3 ? (rand() < 0.86 ? 3 : 2) : 2;
    const blen = Math.max(1, len - (rand() < 0.5 ? 0 : rand() < 0.75 ? 1 : 2));
    let a = 1 + Math.floor(rand() * 9);
    if (rand() < 0.3) a = 1;
    for (let i = 1; i < len; i++) a = a * 10 + d();
    let b = 1 + Math.floor(rand() * 9);
    for (let i = 1; i < blen; i++) {
      b = b * 10 + (rand() < 0.2 ? Math.floor(a / 10 ** (blen - 1 - i)) % 10 : d(0.14, 0.08));
    }
    if (b >= a || a - b < 2 || a < 11 || a > hi) continue;
    const k = `${a}-${b}`;
    if (s.has(k)) continue;
    s.add(k);
    out.push([a, b]);
  }
  return out;
}
