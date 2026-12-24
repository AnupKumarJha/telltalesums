import { expect, it } from 'vitest';
import { answerOf, methods, parseSums, shape, sheet, sheetPower, sheets } from '../src/core/index.ts';
import { borrows } from '../src/core/pool.ts';

it('recomputes equivalence by direct pair comparison', () => {
  for (const { sums, digits, count } of sheets) {
    const trails = [{}, ...methods.map((m) => m.rules)].map((r) => sums.map((s) => answerOf(r, s)));
    const distinct = trails.filter((a, i) => !trails.slice(0, i).some((b) => b.every((x, j) => x === a[j])));
    expect(sheetPower(sums).toldApart).toBe(distinct.length);
    expect(sums.filter((s) => !borrows(s)).length).toBeGreaterThanOrEqual(2);
    const a = sheet(digits, count, 'A').sums,
      b = sheet(digits, count, 'B').sums;
    expect(new Set([...a, ...b].map((s) => s[0])).size).toBe(count * 2);
    expect(a.map(shape)).toEqual(b.map(shape));
  }
});
it('rejects unsuitable exercises', () => {
  for (const text of ['', '1-3', '3-1,3-1,6-1,5-1,8-1', '100000-8', '4.5-2', '4 kg'])
    expect(() => parseSums(text)).toThrow();
});
