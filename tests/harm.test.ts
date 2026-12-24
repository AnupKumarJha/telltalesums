import { expect, it } from 'vitest';
import { lessons, methods, readClass, sampleBook, sheets, toFile, tomorrow } from '../src/core/index.ts';

it('the class file and exercise papers contain no judgements', () => {
  const book = sampleBook();
  const text = toFile(book) + JSON.stringify(sheets);
  for (const x of [...methods, ...lessons]) expect(text).not.toContain(x.id);
  expect(text).not.toMatch(/"(verdict|hits|matches|evidence|fits|lesson|groups?|score)":/);
});
it('all slips have an identical set of fields with no prediction or verdict', () => {
  const b = sampleBook();
  const slips = tomorrow(b, readClass(b)).map(({ child, sum, then }) => ({ child, sum, then }));
  for (const s of slips) {
    expect(Object.keys(s)).toEqual(['child', 'sum', 'then']);
    expect(s.then.length).toEqual(3);
  }
});
