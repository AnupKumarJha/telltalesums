import * as fc from 'fast-check';
import { expect, it } from 'vitest';
import { defined } from '../src/core/defined.ts';
import { answerOf, methods, methodsFor, pairs, work } from '../src/core/index.ts';

it('compiles the catalogue including the published pairs', () => {
  expect(methods.length).toBe(85);
  expect(pairs.length).toBe(13);
  expect(methodsFor('equal-additions')).toHaveLength(25);
  expect(() => work({ take: [{ if: 'typo', do: 'skip' }] }, [52, 27])).toThrow();
  expect(() => work({}, [27, 52])).toThrow();
});
it('shows lending through zeros and partial work', () => {
  expect(work({}, [403, 158]).steps[0]?.changes.map((c) => c.to)).toEqual([9, 3]);
  expect(work(defined(methods[2]).rules, [102, 39])).toMatchObject({ answer: '3', stopped: true });
});
it('both ways agree with arithmetic and catalogue cells are digits', () => {
  const number = fc.integer({ min: 0, max: 99999 });
  return fc.assert(
    fc.property(number, number, fc.constantFrom(...methods), (a, b, m) => {
      const sum = [Math.max(a, b), Math.min(a, b)] as const;
      for (const way of ['regrouping', 'equal-additions'] as const)
        expect(answerOf({}, sum, way)).toBe(String(Math.abs(a - b)));
      expect(answerOf(m.rules, sum)).toMatch(/^\d*$/);
    }),
    { numRuns: 2000 },
  );
});
it('stops before a negative digit after repeated reductions', () =>
  expect(
    work(defined(methods.find((m) => m.id === 'across-top-smaller')).rules, [60450, 19768]).stopped,
  ).toBe(true));
