import { methods } from './catalogue.ts';
import { defined } from './defined.ts';
import { answerOf } from './engine.ts';
import { borrows, hardness, pool, rng } from './pool.ts';
import { sheet } from './sheet.ts';
import { type Digits, rightAnswer, type Sum } from './types.ts';
// Same places, zeros, ones and relations before and after a loan.
export const shape = ([a, b]: Sum) => {
  const T = String(a).split('').reverse().map(Number),
    B = String(b).split('').reverse().map(Number);
  let k = 0;
  const out: string[] = [];
  T.forEach((t, c) => {
    const u = B[c];
    const now = t - k;
    const rel = (x: number, y: number) => (x < y ? '<' : x === y ? '=' : '>');
    out.push(
      `${t === 0 ? '0' : t === 1 ? '1' : 'n'}${u === undefined ? '_' : u === 0 ? '0' : 'd'}${u === undefined ? '' : rel(t, u) + rel(now, u)}`,
    );
    k = u !== undefined && now < u ? 1 : u === undefined && now < 0 ? 1 : 0;
  });
  return out.join(' ');
};
function codes(sums: Sum[]) {
  return sums.map((s) => {
    const keys = new Map<string, number>();
    return Int32Array.from([rightAnswer(s), ...methods.map((m) => answerOf(m.rules, s))], (x) => {
      if (!keys.has(x)) keys.set(x, keys.size);
      return defined(keys.get(x));
    });
  });
}
function power(sums: Sum[]) {
  const table = codes(sums);
  const groups = new Set<string>();
  const visible = [0];
  let thin = 0,
    lt2 = 0;
  for (let i = 0; i <= methods.length; i++) {
    groups.add(table.map((row) => row[i]).join(','));
    const n = table.filter((row) => row[i] !== row[0]).length;
    if (!n) continue;
    if (n < 3) thin++;
    for (const j of visible) if (table.filter((row) => row[i] !== row[j]).length < 2) lt2++;
    visible.push(i);
  }
  return { classes: groups.size, lt2, thin };
}
const plain = ([a, b]: Sum) => borrows([a, b]) === 1 && !/0|1/.test(String(a)) && String(a).length >= 2;
export function designSheet({
  digits: level,
  count: n,
  seed,
}: {
  digits: Digits;
  count: number;
  seed: number;
}) {
  sheet(level, n, 'A');
  // Reserve enough alternatives for a disjoint second paper.
  const rand = rng(seed);
  const by = new Map<string, Sum[]>();
  for (const s of pool(level, rand, 7000)) {
    const k = shape(s);
    (by.get(k) ?? defined(by.set(k, []).get(k))).push(s);
  }
  const rich = [...by.entries()].filter(([, v]) => new Set(v.map((s) => s[0])).size >= 4);
  const P: Sum[] = [];
  for (const [, v] of rich) P.push(...v.slice(0, Math.max(2, Math.ceil(900 / rich.length))));
  if (P.length > 1100) P.length = 1100;
  const T = { codes: codes(P) },
    M = methods.length + 1,
    d = new Uint8Array(M * M),
    wrong = new Uint8Array(M),
    F = [1, 0.22, 0.05, 0.01];
  const chosen: number[] = [],
    tops = new Set<number>();
  const gain = (s: number) => {
    const c = defined(T.codes[s]);
    let g = 0;
    for (let i = 0; i < M; i++) {
      const ci = c[i];
      for (let j = i + 1; j < M; j++)
        if (ci !== c[j]) {
          const k = defined(d[i * M + j]);
          if (k < 4) g += defined(F[k]) * (i === 0 ? 3 : 1);
        }
      if (i && ci !== c[0] && defined(wrong[i]) < 3) g += 1.5;
    }
    return g;
  };
  const apply = (s: number, q: number) => {
    const c = defined(T.codes[s]);
    for (let i = 0; i < M; i++) {
      for (let j = i + 1; j < M; j++) if (c[i] !== c[j]) d[i * M + j] = defined(d[i * M + j]) + q;
      if (i && c[i] !== c[0]) wrong[i] = defined(wrong[i]) + q;
    }
  };
  const easy = 2,
    plainN = level === 2 ? 2 : n >= 12 ? 3 : 2;
  const slot = (k: number) =>
    k < easy
      ? (s: Sum) => borrows(s) === 0 && s[1] > 9 === (k === 1)
      : k < easy + plainN
        ? plain
        : () => true;
  const find = (k: number) => {
    let b = -1,
      bg = -1;
    const f = slot(k);
    for (let s = 0; s < P.length; s++)
      if (!tops.has(defined(P[s])[0]) && f(defined(P[s]))) {
        const g = gain(s);
        if (g > bg) {
          bg = g;
          b = s;
        }
      }
    return b;
  };
  for (let k = 0; k < n; k++) {
    const s = find(k);
    if (s < 0) throw new Error(`no candidate for slot ${k}`);
    chosen.push(s);
    tops.add(defined(P[s])[0]);
    apply(s, 1);
  }
  for (let r = 0; r < 2; r++)
    for (let k = 0; k < n; k++) {
      const o = defined(chosen[k]);
      tops.delete(defined(P[o])[0]);
      apply(o, -1);
      const s = find(k);
      chosen[k] = s;
      tops.add(defined(P[s])[0]);
      apply(s, 1);
    }
  const A = chosen.map((s) => defined(P[s])).sort((x, y) => hardness(x) - hardness(y));
  const p = power(A);
  const used = new Set(A.map((s) => s[0]));
  const opts = A.map((s) => defined(by.get(shape(s))).filter((x) => !used.has(x[0])));
  if (opts.some((o) => !o.length)) throw new Error('No matched paper for this seed. Try the next seed.');
  let B: { sums: Sum[]; score: number } | undefined;
  for (let t = 0; t < 400; t++) {
    const S = opts.map((o) => defined(o[Math.floor(rand() * o.length)]));
    if (new Set(S.map((s) => s[0])).size < n) continue;
    const q = power(S);
    const sc = q.classes * 1000 - q.lt2 * 3 - q.thin * 4;
    if (!B || sc > B.score) B = { sums: S, score: sc };
    if (q.classes >= p.classes && q.lt2 <= p.lt2) break;
  }
  if (!B) throw new Error('No matched paper for this seed. Try the next seed.');
  return { a: A, b: B.sums };
}
