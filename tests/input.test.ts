import { expect, it } from 'vitest';
import { fromCsv, fromFile, parseAnswer, sampleBook, toCsv } from '../src/core/index.ts';

it('imports a spreadsheet title, quoted cells and regional formats', () => {
  const b = fromCsv('\uFEFFTitle;;;;\r\nchild;1;2;3;4;5;6;7;8;9;10\r\n१;"०८";９;ok;;;;;;;');
  expect(b.children[0]?.answers.slice(0, 4)).toEqual(['8', '9', 'right', null]);
  expect(parseAnswer('０ ० ५')).toBe('5');
  for (const lang of ['en', 'hi'] as const)
    expect(fromCsv(toCsv(sampleBook(), lang)).children[6]).toEqual(sampleBook().children[6]);
  expect(toCsv(sampleBook(), 'hi')).toMatch(/^\uFEFFक्रमांक,1,2/);
});
it('refuses unsuitable files and invalid digits', () => {
  for (const x of ['', 'a', '\uFFFD', '1,2\n'.repeat(10000)]) expect(() => fromCsv(x)).toThrow();
  for (const x of ['{}', '{"v":2}', JSON.stringify({ ...sampleBook(), at: -2 })])
    expect(() => fromFile(x)).toThrow();
  for (const x of ['12kg', '0.0', '-1', 'a', '1234567']) expect(parseAnswer(x)).toHaveProperty('code');
});

it('does not join digits across a misplaced quote', () => {
  const header = 'child,1,2,3,4,5,6,7,8,9,10\n';
  for (const a of ['1""2', '"1"2', '"1', '1"2"'])
    expect(() => fromCsv(`${header}1,${a}${','.repeat(9)}`)).toThrow(/Row 2, column 2/);
});
