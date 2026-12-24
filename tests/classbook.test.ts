import * as fc from 'fast-check';
import { expect, it } from 'vitest';
import { defined } from '../src/core/defined.ts';
import {
  expanded,
  fromFile,
  type Key,
  newBook,
  press,
  pressOn,
  readClass,
  sampleBook,
  tapsNeeded,
  toFile,
  tomorrow,
} from '../src/core/index.ts';

const sample = sampleBook();
it('reads the invented register and gives every roll an unseen sum', () => {
  expect(tapsNeeded(sample)).toBe(520);
  const r = readClass(sample);
  expect(r.groups.map((g) => g.children.length)).toEqual([6, 6, 2, 1]);
  expect(r.absent).toEqual([27]);
  expect(r.readings[6]?.fits[0]).toMatchObject({ hits: 3, shows: 3 });
  for (const t of tomorrow(sample, r)) {
    expect(sample.sums).not.toContainEqual(t.sum);
    expect(t.then).toHaveLength(3);
    expect(t.then).not.toContainEqual(t.sum);
  }
});
it('restores the dot and resumes even during a correction', () => {
  let b = newBook(sample.sums, 1);
  b = press(b, { type: 'open', sum: 0 });
  for (const digit of [1, 0, 0]) b = fromFile(toFile(press(b, { type: 'digit', digit })));
  expect(press(b, { type: 'next' }).children[0]?.answers[0]).toBe('right');
  expect(expanded(defined(b.children[0]), b.sums)[0]).toBe('100');
});
it('preserves a valid file across arbitrary keypad sequences', () => {
  const keys: Key[] = [
    { type: 'open', sum: 1 },
    { type: 'open', sum: 0 },
    { type: 'digit', digit: 0 },
    { type: 'digit', digit: 7 },
    { type: 'empty' },
    { type: 'erase' },
    { type: 'next' },
    { type: 'back' },
    { type: 'absent' },
    { type: 'goto', child: 3 },
  ];
  return fc.assert(
    fc.property(fc.array(fc.constantFrom(...keys)), (xs) => {
      const b = xs.reduce(press, newBook(sample.sums, 4));
      expect(fromFile(toFile(b))).toEqual(b);
    }),
  );
});
it('puts a digit on the sum it was typed on and keeps the one before', () => {
  let b = newBook(sample.sums, 2);
  for (const [sum, digits] of [
    [0, '125'],
    [1, '913'],
  ] as const)
    for (const d of digits) b = pressOn(b, sum, { type: 'digit', digit: Number(d) });
  expect(b.open).toBe(1);
  b = press(b, { type: 'next' });
  expect(b.children[0]?.answers.slice(0, 3)).toEqual(['125', '913', 'right']);
  expect(b.at).toBe(1);
});
