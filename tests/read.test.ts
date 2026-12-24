import { expect, it } from 'vitest';
import { accepts, answerOf, method, methods, pairs, readerFor, rulesFor, sheet } from '../src/core/index.ts';

const { sums } = sheet(3, 10, 'A');
const read = readerFor(sums).read;
it('requires at least three quarters on both denominators and a majority overall', () => {
  for (const hits of [2, 3, 4]) {
    const f = { methods: [], shows: 4, hits, matches: 6 };
    expect(accepts(f, 4, 10, 'quarters')).toBe(hits >= 3);
    expect(accepts(f, 6, 10, 'quarters')).toBe(false);
    expect(accepts(f, 4, 12, 'quarters')).toBe(false);
  }
});
it('ignores blanks and requires four attempts', () => {
  for (const n of [3, 4])
    expect(read(sums.map(([a, b], i) => (i < n ? String(a - b) : null))).verdict).toBe(
      n === 3 ? 'not-enough' : 'unfinished',
    );
});
it('keeps ties and well supported pairs, independent of sum order', () => {
  const reversed = readerFor([...sums].reverse());
  const results = [...methods.map((m) => [m.id]), ...pairs].map((ids) => {
    const answers = sums.map((s) => answerOf(rulesFor(ids), s));
    const result = read(answers);
    expect(reversed.read(answers.reverse()).fits).toEqual(result.fits);
    return result;
  });
  expect(results.some((r) => r.fits.length > 1)).toBe(true);
  expect(results.some((r) => r.fits.some((f) => f.methods.length === 2))).toBe(true);
  expect(() => method('accross-zero')).toThrow(/across-zero/);
});
