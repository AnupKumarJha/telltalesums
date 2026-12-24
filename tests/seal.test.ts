import { expect, it } from 'vitest';
import { defined } from '../src/core/defined.ts';
import { deal, fifth, opening, sealOf } from '../src/core/index.ts';

it('returns an immutable prediction with its seal before accepting input', () => {
  expect(sealOf(fifth, '336', 'k7Qp2m')).toBe(
    '80008fd8eff96c197f47831c5c3f954f7841160ff803dfde68611e3dcbda8e96',
  );
  const t = deal(opening, 'abcdef');
  expect(Object.isFrozen(t)).toBe(true);
  expect(t.seal).toBe(sealOf(t.sum, defined(t.prediction), 'abcdef'));
});

it('sets a fresh question after a peek without using it as evidence', () => {
  const first = deal(opening, 'abcdef');
  const next = deal(opening, 'ghijkl', [first.sum]);
  expect(next.sum).not.toEqual(first.sum);
  expect(deal(opening, 'abcdef')).toEqual(first);
});
