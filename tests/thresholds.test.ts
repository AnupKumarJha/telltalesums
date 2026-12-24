import { expect, it } from 'vitest';
import {
  answerOf,
  byCode,
  fromCsv,
  methods,
  pairs,
  parseSums,
  readClass,
  readerFor,
  rightAnswer,
  rulesFor,
  type Sum,
  sheet,
  sheets,
} from '../src/core/index.ts';

// Each test here pins one cut-off of the reading rule. A change to the number breaks the test.
const { sums } = sheet(3, 10, 'A');
const header = 'child,1,2,3,4,5,6,7,8,9,10\n';
/** `wrong` answers no method gives, then right answers, then empty places after `tried`. */
const row = (list: readonly Sum[], wrong: number, tried = list.length) =>
  list.map((q, i) => (i >= tried ? null : i < wrong ? '999999' : rightAnswer(q)));

it('does not name a method from one wrong answer, even when the method shows only once', () => {
  let cases = 0;
  for (const s of sheets) {
    const read = readerFor(s.sums).read;
    for (const m of methods) {
      const trail = s.sums.map((q) => answerOf(m.rules, q));
      if (trail.includes('') || trail.filter((a, i) => a !== rightAnswer(s.sums[i] as Sum)).length !== 1)
        continue;
      cases++;
      const r = read(trail);
      expect(r.fits, `${s.code} ${m.id}`).toEqual([]);
      expect(r.verdict).toBe('slips');
    }
  }
  expect(cases).toBeGreaterThan(50);
});

it('calls one unexplained wrong answer in ten a slip, and two no clear pattern', () => {
  const read = readerFor(sums).read;
  expect(read(row(sums, 1)).verdict).toBe('slips');
  expect(read(row(sums, 2)).verdict).toBe('no-pattern');
  const twenty = [...byCode('4-15-A').sums, ...sums.slice(0, 5)];
  expect(readerFor(twenty).read(row(twenty, 2)).verdict).toBe('slips');
  expect(readerFor(twenty).read(row(twenty, 3)).verdict).toBe('no-pattern');
  // Short entries: one wrong answer always reads as a slip. LIMITS.md records this departure from the report.
  expect(read(row(sums, 1, 4)).verdict).toBe('slips');
  expect(read(row(sums, 2, 4)).verdict).toBe('no-pattern');
});

it('names two methods together only when they explain at least four wrong answers', () => {
  let named = 0,
    three = 0;
  for (const code of ['3-10-A', '4-10-A', '4-15-A']) {
    const list = byCode(code).sums;
    const read = readerFor(list).read;
    for (const ids of pairs) {
      const trail = list.map((q) => answerOf(rulesFor(ids), q));
      const shows = trail.flatMap((a, i) => (a && a !== rightAnswer(list[i] as Sum) ? [i] : []));
      // Keep the first k answers that show the pair and leave the other showing places empty.
      for (let k = 3; k <= Math.min(5, shows.length); k++) {
        const keep = new Set(shows.slice(0, k));
        const r = read(trail.map((a, i) => (shows.includes(i) && !keep.has(i) ? null : a)));
        for (const f of r.fits.filter((f) => f.methods.length === 2)) {
          expect(f.hits, `${code} ${ids.join('+')}`).toBeGreaterThanOrEqual(4);
          named++;
        }
        if (k === 3) three++;
      }
    }
  }
  expect(three).toBeGreaterThan(20);
  expect(named).toBeGreaterThan(0);
});

it('says a follow-up check is limited exactly when a method shows on fewer than two of its sums', () => {
  let limited = 0,
    full = 0;
  // Classes in which each child follows a different method, so that a lesson group holds several.
  // On the longest four-digit sheet one lesson gathers twelve methods, more than three sums can show twice.
  for (const paper of [byCode('3-10-A'), byCode('4-15-A')])
    for (const half of [methods.slice(0, 40), methods.slice(40)]) {
      const head = `child,${paper.sums.map((_, i) => i + 1).join(',')}\n`;
      const rows = half.map((m, i) => `${i + 1},${paper.sums.map((q) => answerOf(m.rules, q)).join(',')}`);
      for (const g of readClass(fromCsv(head + rows.join('\n'), paper)).groups) {
        const fewest = Math.min(
          ...g.methods.map(
            ({ ids }) =>
              g.check.filter((q) => ![rightAnswer(q), ''].includes(answerOf(rulesFor(ids), q))).length,
          ),
        );
        expect(g.limited, g.lesson).toBe(fewest < 2);
        if (g.limited) limited++;
        else full++;
      }
    }
  expect(limited).toBeGreaterThan(0);
  expect(full).toBeGreaterThan(0);
});

it('files right answers with empty places apart from a fully right row', () => {
  const read = readerFor(sums).read;
  expect(read(row(sums, 0)).verdict).toBe('all-right');
  expect(read(row(sums, 0, 6)).verdict).toBe('unfinished');
  expect(read(row(sums, 0, 3)).verdict).toBe('not-enough');
  const r = readClass(fromCsv(`${header}1,ok,ok,ok,ok,ok,ok,,,,\n2${',ok'.repeat(10)}`));
  expect([r.unfinished, r.allRight]).toEqual([[1], [2]]);
});

it('treats A as an absence only when the whole row says so', () => {
  expect(fromCsv(`${header}1${',a'.repeat(10)}`).children[0]?.absent).toBe(true);
  expect(() => fromCsv(`${header}1,A,A,A,12,A,A,A,A,A,A`)).toThrow(/Row 2, column 2\. A means absent/);
  expect(() => fromCsv(`${header}1,12,a${',ok'.repeat(8)}`)).toThrow(/Row 2, column 3\. A means absent/);
});

it('reads whole numbers given as numbers and refuses anything else', () => {
  const read = readerFor(sums).read;
  const trail = sums.map((q) => answerOf(rulesFor(['smaller-from-larger']), q));
  expect(read(trail.map(Number))).toEqual(read(trail));
  expect(read(sums.map(() => undefined)).tried).toBe(0);
  for (const bad of [1.5, -3, Number.NaN, {}, [], true])
    expect(() => read(sums.map(() => bad as unknown as string))).toThrow(/text or a whole number/);
});

it('names the sum that cannot be used before counting them', () => {
  expect(() => parseSums('45-67')).toThrow('Put the larger number on top in 45 − 67.');
  expect(() => parseSums('253-118\nabc\n403-158')).toThrow(/Sum 2: “abc” is not a subtraction/);
  expect(() => parseSums('abc', true)).toThrow('“abc” is not a subtraction. Write it like 253-118.');
  expect(() => parseSums('12345-678')).toThrow(/Sums here: 1\. Use 5 to 20/);
  expect(() => parseSums('123456-678')).toThrow(/0 to 99,999 in 123456 − 678/);
});
