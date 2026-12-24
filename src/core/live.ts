import { frequency, type Method, methods } from './catalogue.ts';
import { answerOf } from './engine.ts';
import { rightAnswer, type Sum, sumText } from './types.ts';
export const LIVE: Sum[] = [
  [73, 46],
  [403, 167],
  [540, 218],
  [262, 134],
  [62, 27],
  [300, 142],
  [731, 48],
  [812, 365],
  [605, 208],
  [92, 45],
  [430, 125],
  [704, 36],
  [911, 518],
  [206, 79],
  [1003, 358],
  [253, 118],
  [524, 187],
  [850, 407],
  [361, 124],
  [700, 296],
  [143, 88],
  [902, 407],
  [483, 129],
  [610, 245],
  [205, 117],
  [734, 480],
  [56, 8],
  [801, 264],
  [333, 136],
  [420, 85],
  [1200, 465],
  [508, 99],
  [271, 56],
  [640, 327],
  [113, 28],
  [906, 340],
  [752, 389],
  [304, 9],
  [415, 215],
  [820, 611],
  [1052, 86],
  [967, 72],
  [70, 34],
  [600, 1],
  [1034, 527],
  [218, 109],
  [504, 350],
  [2006, 428],
  [95, 31],
  [381, 193],
  [745, 206],
  [4123, 1587],
  [57, 20],
  [71, 38],
  [17, 4],
  [24, 14],
  [83, 13],
  [16, 9],
  [80, 26],
  [40, 10],
  [73, 33],
  [13, 5],
  [11, 3],
  [30, 7],
  [907, 5],
  [343, 28],
  [288, 83],
  [812, 518],
  [348, 2],
  [178, 59],
  [188, 33],
  [4369, 22],
  [1003, 892],
  [8002, 1714],
  [9283, 3566],
  [3005, 28],
];
export interface Turn {
  sum: Sum;
  wrote: string;
}
export const opening: Turn[] = [
  { sum: [47, 15], wrote: '32' },
  { sum: [62, 28], wrote: '46' },
  { sum: [253, 117], wrote: '144' },
  { sum: [504, 236], wrote: '332' },
];
export const fifth: Sum = [621, 357];
// The same small answer table is shared between turns, built lazily.
const table = new Map<string, Map<Method, string>>();
export function prediction(m: Method, s: Sum) {
  const key = sumText(s);
  if (!table.has(key) && LIVE.some((q) => sumText(q) === key))
    table.set(key, new Map(methods.map((x) => [x, answerOf(x.rules, s)])));
  return table.get(key)?.get(m) ?? answerOf(m.rules, s);
}
export function gameReader(list: readonly Method[]) {
  const fallback = new Map<Sum, number>();
  function survivors(turns: readonly Turn[]) {
    return list
      .map((m) => {
        let misses = 0,
          hits = 0;
        for (const t of turns) {
          const a = prediction(m, t.sum);
          if (a !== t.wrote) {
            misses++;
            if (misses > 1) break;
          } else if (a !== rightAnswer(t.sum)) hits++;
        }
        return { m, misses, hits };
      })
      .filter((x) => x.misses <= (turns.length >= 6 ? 1 : 0));
  }
  function consensus(alive: ReturnType<typeof survivors>, sum: Sum) {
    const consistent = alive.filter((x) => x.hits >= 2);
    const best = Math.min(...consistent.map((x) => x.misses));
    const answers = new Set(consistent.filter((x) => x.misses === best).map((x) => prediction(x.m, sum)));
    const [a] = answers;
    return answers.size === 1 && a && a !== rightAnswer(sum) ? a : null;
  }
  function nextSum(turns: readonly Turn[], skipped: readonly Sum[] = []): Sum | null {
    const used = new Set(turns.map((t) => sumText(t.sum)));
    for (const q of skipped) used.add(sumText(q));
    const left = LIVE.filter((s) => s[0] < 1000 && !used.has(sumText(s)));
    if (turns.length < 2) return left[0] ?? null;
    const alive = survivors(turns);
    const ready = left.find((s) => consensus(alive, s) !== null);
    if (ready) return ready;
    // Entropy rewards questions that separate many still plausible methods.
    const pool = alive.length ? alive.map((x) => x.m) : list;
    let best: Sum | null = null,
      high = -1;
    for (const s of left) {
      // If nothing survived, the ranking is independent of the history.
      const cached = alive.length ? undefined : fallback.get(s);
      if (cached !== undefined) {
        if (cached > high) {
          high = cached;
          best = s;
        }
        continue;
      }
      const counts = new Map<string, number>();
      let total = 0;
      for (const m of pool) {
        const weight = frequency(m) + 1,
          a = prediction(m, s);
        counts.set(a, (counts.get(a) ?? 0) + weight);
        total += weight;
      }
      let entropy = 0;
      for (const n of counts.values()) entropy -= (n / total) * Math.log2(n / total);
      const score = entropy + 0.6 * (1 - (counts.get(rightAnswer(s)) ?? 0) / total);
      if (!alive.length) fallback.set(s, score);
      if (score > high) {
        high = score;
        best = s;
      }
    }
    return best;
  }
  return { nextSum, predictNext: (turns: readonly Turn[], sum: Sum) => consensus(survivors(turns), sum) };
}
export const { nextSum, predictNext } = gameReader(methods);
