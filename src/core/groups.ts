import { method, methodsFor, rulesFor } from './catalogue.ts';
import { type Book, expanded } from './classbook.ts';
import { defined } from './defined.ts';
import { answerOf } from './engine.ts';
import { LIVE, prediction } from './live.ts';
import { hardness, pool, rng } from './pool.ts';
import { type Reading, readerFor } from './read.ts';
import { type Digits, rightAnswer, type Sum, sumText, type Way } from './types.ts';
export interface Group {
  lesson: string;
  children: number[];
  methods: { ids: string[]; children: number[] }[];
  check: Sum[];
  limited: boolean;
}
export interface ClassReading {
  groups: Group[];
  allRight: number[];
  /** Right wherever answered, with at least one place left empty. */
  unfinished: number[];
  slips: number[];
  noPattern: number[];
  notEnough: number[];
  absent: number[];
  readings: Reading[];
}
export interface Tomorrow {
  child: number;
  sum: Sum;
  expected: string | null;
  right: string;
  then: Sum[];
}
export const levelOf = (sums: Sum[]) =>
  Math.min(4, Math.max(2, ...sums.map(([a]) => String(a).length))) as Digits;
// Only fixed exercises are cached. No register or answer row goes into this table.
const pools = new Map<Digits, Sum[]>();
function exercises(digits: Digits) {
  const list = pools.get(digits) ?? pool(digits, rng(1), 1500);
  pools.set(digits, list);
  return list;
}
// Each candidate is a single procedure or one observed combination, not the whole lesson.
function choose(ids: string[][], digits: Digits, way: Way, used: string[]) {
  const rules = ids.map(rulesFor);
  const rows = exercises(digits)
    .filter((q) => !used.includes(sumText(q)))
    .map((q) => ({
      q,
      right: rightAnswer(q),
      pred: rules.map((r) => answerOf(r, q, way)),
      cost: hardness(q) * 0.02,
    }));
  const counts = ids.map(() => 0),
    seen = new Set<number>(),
    check: Sum[] = [];
  for (let k = 0; k < 3; k++) {
    let best = -Infinity,
      at = 0;
    rows.forEach(({ right, pred, cost }, i) => {
      let score = -cost;
      pred.forEach((x, j) => {
        if (x && x !== right) score += defined(counts[j]) < 2 ? 10 : 3;
        for (let l = 0; l < j; l++) if (x !== pred[l] && !seen.has(j * ids.length + l)) score += 4;
      });
      if (score > best) {
        at = i;
        best = score;
      }
    });
    const { q, right, pred } = defined(rows.splice(at, 1)[0]);
    check.push(q);
    pred.forEach((x, j) => {
      if (x && x !== right) counts[j] = defined(counts[j]) + 1;
      for (let l = 0; l < j; l++) if (x !== pred[l]) seen.add(j * ids.length + l);
    });
  }
  return { check, limited: counts.some((n) => n < 2) };
}
function checks(ids: string[][], digits: Digits, way: Way, used: string[]) {
  const c = choose(ids, digits, way, used);
  if (c.limited && digits < 4) return choose(ids, (digits + 1) as Digits, way, used);
  return c;
}
export function groupCheck(methodIds: string[], digits: Digits, way: Way = 'regrouping') {
  return checks(
    methodIds.map((i) => [i]),
    digits,
    way,
    [],
  ).check;
}
export function readClass(book: Book): ClassReading {
  const { sums, children, way } = book;
  const reader = readerFor(sums, { way });
  const readings = children.map((row) => reader.read(!row.done ? sums.map(() => null) : expanded(row, sums)));
  const groups: Group[] = [],
    allRight: number[] = [],
    unfinished: number[] = [],
    slips: number[] = [],
    noPattern: number[] = [],
    notEnough: number[] = [],
    absent: number[] = [];
  readings.forEach((r, i) => {
    const roll = i + 1;
    if (children[i]?.absent) {
      absent.push(roll);
      return;
    }
    if (r.verdict !== 'named') {
      ({ 'all-right': allRight, unfinished, slips, 'no-pattern': noPattern, 'not-enough': notEnough })[
        r.verdict
      ].push(roll);
      return;
    }
    const lesson = method(defined(defined(r.fits[0]).methods[0])).lesson;
    let g = groups.find((x) => x.lesson === lesson);
    if (!g) {
      g = { lesson, children: [], methods: [], check: [], limited: false };
      groups.push(g);
    }
    g.children.push(roll);
    for (const { methods: ids } of r.fits) {
      let m = g.methods.find((x) => x.ids.join() === ids.join());
      if (!m) {
        m = { ids, children: [] };
        g.methods.push(m);
      }
      m.children.push(roll);
    }
  });
  for (const g of groups)
    Object.assign(
      g,
      checks(
        g.methods.map((m) => m.ids),
        levelOf(sums),
        way,
        sums.map(sumText),
      ),
    );
  return {
    groups: groups.sort((a, b) => b.children.length - a.children.length),
    allRight,
    unfinished,
    slips,
    noPattern,
    notEnough,
    absent,
    readings,
  };
}
// With a tie, predict only on a sum for which all explanations agree.
function unseen(ids: string[][], digits: Digits, used: string[], way: Way) {
  const rules = ids.map(rulesFor);
  let best: { sum: Sum; expected: string; score: number } | undefined;
  for (const sum of LIVE) {
    if (String(sum[0]).length > digits || used.includes(sumText(sum))) continue;
    const expected = answerOf(defined(rules[0]), sum, way);
    if (!expected || expected === rightAnswer(sum) || !rules.every((r) => answerOf(r, sum, way) === expected))
      continue;
    const shared = methodsFor(way).filter(
      (m) => (way === 'regrouping' ? prediction(m, sum) : answerOf(m.rules, sum, way)) === expected,
    ).length;
    const score = shared + hardness(sum) * 0.01;
    if (!best || score < best.score) best = { sum, expected, score };
  }
  return best;
}
export function tomorrowSum(ids: string[], digits: Digits, used: string[] = [], way: Way = 'regrouping') {
  return unseen([ids], digits, used, way)?.sum ?? null;
}
export function tomorrow(book: Book, r: ClassReading): Tomorrow[] {
  const digits = levelOf(book.sums),
    used = book.sums.map(sumText);
  const ordinary = [...LIVE, ...pool(digits, rng(35), 50)].filter(
    (s) => s[0] < 10 ** digits && !used.includes(sumText(s)),
  );
  const cache = new Map<string, ReturnType<typeof unseen>>();
  return r.readings.map((reading, i) => {
    const child = i + 1;
    const g = r.groups.find((g) => g.children.includes(child));
    const ids = reading.fits.map((f) => f.methods);
    const key = JSON.stringify(ids);
    if (ids.length && !cache.has(key)) cache.set(key, unseen(ids, digits, used, book.way));
    const t = cache.get(key);
    const sum = t?.sum ?? defined(ordinary[i % ordinary.length]);
    const then: Sum[] = [];
    const seen = new Set([sumText(sum)]);
    for (const q of [...(g?.check ?? []), ...ordinary]) {
      const key = sumText(q);
      if (seen.has(key)) continue;
      seen.add(key);
      then.push(q);
      if (then.length === 3) break;
    }
    return { child, sum, expected: t?.expected ?? null, right: rightAnswer(sum), then };
  });
}
