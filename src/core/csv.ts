import { type Book, newBook, stored } from './classbook.ts';
import { defined } from './defined.ts';
import { latin, parseAnswer } from './digits.ts';
import { isProblem, ProblemError, problem } from './problem.ts';
import { byCode, type Sheet } from './sheet.ts';
import type { Way } from './types.ts';
export function toCsv(b: Book) {
  const head = ['child', ...b.sums.map((_, i) => String(i + 1))];
  const rows = b.children.map((row, i) => [
    String(i + 1),
    ...row.answers.map((a) => (row.absent ? 'A' : a === 'right' ? 'ok' : (a ?? ''))),
  ]);
  return [head, ...rows].map((r) => r.join(',')).join('\r\n');
}
function invalid(
  row: number,
  col: number,
  why = 'Check the heading, roll number and number of cells.',
  hi = 'शीर्षक, क्रमांक और ख़ानों की संख्या जाँचिए।',
): never {
  throw new ProblemError(
    problem('csv', `Row ${row}, column ${col}. ${why}`, `पंक्ति ${row}, ख़ाना ${col}। ${hi}`),
  );
}
function cells(line: string, sep: string, row: number) {
  const result: string[] = [];
  let text = '',
    quoted = false;
  for (let i = 0; i < line.length; i++) {
    const x = line[i];
    if (x === '"') {
      if (quoted && line[i + 1] === '"') {
        text += '"';
        i++;
      } else quoted = !quoted;
    } else if (x === sep && !quoted) {
      result.push(text.trim());
      text = '';
    } else text += x;
  }
  if (quoted) invalid(row, result.length + 1);
  return [...result, text.trim()];
}
export function fromCsv(text: string, s: Sheet = byCode('3-10-A'), way: Way = 'regrouping') {
  if (text.length > 100000) invalid(1, 1, 'Use up to 80 rows.', '80 पंक्तियाँ तक रखिए।');
  const lines = latin(text)
    .replace(/^\uFEFF/, '')
    .replace(/[\r\n]+$/, '')
    .split(/\r?\n/);
  const at = lines.findIndex((line) => /^\s*"?(child|क्रमांक)"?\s*[,;\t]/i.test(line));
  if (at < 0 || at > 1) invalid(1, 1);
  const sep = defined(lines[at]).match(/[,;\t]/)?.[0] ?? ',';
  const header = cells(defined(lines[at]), sep, at + 1);
  if (header.length !== s.count + 1 || header.slice(1).some((x, i) => x !== String(i + 1)))
    invalid(at + 1, 2);
  const rows = lines.slice(at + 1);
  const b = newBook(s.sums, rows.length, { way, code: s.code });
  const seen = new Set<number>();
  rows.forEach((line, i) => {
    const row = i + at + 2;
    const [roll, ...data] = cells(line, sep, row);
    const index = Number(roll) - 1;
    if (!roll || !/^[0-9]+$/.test(roll) || index < 0 || index >= rows.length || seen.has(index))
      invalid(row, 1);
    seen.add(index);
    if (data.length !== s.count) invalid(row, Math.min(data.length, s.count) + 2);
    const absent = data.every((x) => x === 'A');
    const answers = data.map((x, j) => {
      if (absent || /^ok$/i.test(x)) return 'right';
      const a = parseAnswer(x);
      if (isProblem(a)) invalid(row, j + 2, a.words.en, a.words.hi);
      return stored(a, defined(s.sums[j]));
    });
    b.children[index] = { absent, done: true, answers };
  });
  return b;
}
