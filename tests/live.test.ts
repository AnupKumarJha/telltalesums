import { expect, it } from 'vitest';
import { nextSum, opening, predictNext } from '../src/core/index.ts';
import { games } from '../src/measure/game.ts';

it('sees only turns, with no access to the chosen method', () => {
  expect(nextSum.length).toBe(1);
  expect(predictNext.length).toBe(2);
  expect(nextSum(opening)).toEqual(nextSum(structuredClone(opening)));
});
it('checks predictions even outside the catalogue', () => {
  const g = games();
  expect(g.known).toEqual({ said: 280, hit: 280, none: 17 });
  expect(g.strangers).toMatchObject({ said: 18, hit: 13 });
  expect(g.removed).toMatchObject({ said: 114, hit: 99 });
  expect(g.random.said).toBe(0);
});
