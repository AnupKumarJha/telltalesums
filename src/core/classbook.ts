import sample from '../../data/sample-class.json' with { type: 'json' };
import { defined } from './defined.ts';
import { checkSums } from './digits.ts';
import { ProblemError, problem } from './problem.ts';
import { byCode } from './sheet.ts';
import { type Answer, rightAnswer, type Sum, type Way } from './types.ts';
export interface ChildRow {
  answers: (Answer | 'right')[];
  absent: boolean;
  done: boolean;
}
export interface Book {
  v: 1;
  sums: Sum[];
  code: string | null;
  way: Way;
  children: ChildRow[];
  at: number;
  open: number | null;
  draft: string;
}
export type Key =
  | { type: 'open'; sum: number }
  | { type: 'digit'; digit: number }
  | { type: 'erase' | 'empty' | 'next' | 'back' | 'absent' | 'close' }
  | { type: 'goto'; child: number };
function damaged(): never {
  throw new ProblemError(
    problem(
      'file',
      'This class file is damaged. Open an unchanged saved copy.',
      'फ़ाइल ठीक नहीं है। पहले रखी हुई प्रति खोलिए।',
    ),
  );
}
const validIndex = (n: number, length: number) => Number.isInteger(n) && n >= 0 && n < length;
export function newBook(sums: Sum[], children: number, o: { code?: string | null; way?: Way } = {}): Book {
  const issue = checkSums(sums)[0];
  if (issue) throw new ProblemError(issue);
  if (!validIndex(children - 1, 80))
    throw new ProblemError(problem('size', 'Use a class size from 1 to 80.', 'कक्षा में 1 से 80 तक बच्चे रखिए।'));
  if (o.code != null && JSON.stringify(byCode(o.code).sums) !== JSON.stringify(sums)) damaged();
  return {
    v: 1,
    sums,
    code: o.code ?? null,
    way: o.way ?? 'regrouping',
    children: Array.from({ length: children }, () => ({
      answers: sums.map(() => 'right'),
      absent: false,
      done: false,
    })),
    at: 0,
    open: null,
    draft: '',
  };
}
export const stored = (answer: Answer, s: Sum) => (answer === rightAnswer(s) ? 'right' : answer);
export const expanded = (row: ChildRow, sums: Sum[]) =>
  row.answers.map((x, i) => (row.absent ? null : x === 'right' ? rightAnswer(defined(sums[i])) : x));
export function press(book: Book, key: Key): Book {
  const { at, open, draft, children, sums } = book;
  if (key.type === 'digit') {
    if (!validIndex(key.digit, 10) || draft.length >= 6 || open === null) return book;
    return { ...book, draft: draft + key.digit };
  }
  const row = { ...defined(children[at]), answers: defined(children[at]).answers.slice() };
  const next = { ...book, children: children.slice(), open: null as number | null, draft: '' };
  next.children[at] = row;
  if (key.type === 'erase') {
    if (open === null) return book;
    if (!draft) row.answers[open] = 'right';
    return { ...next, open, draft: draft.slice(0, -1) };
  }
  if (open !== null && draft) row.answers[open] = stored(String(Number(draft)), defined(sums[open]));
  switch (key.type) {
    case 'open':
      if (validIndex(key.sum, sums.length)) {
        next.open = key.sum;
        row.absent = false;
      }
      break;
    case 'empty':
      if (open !== null) row.answers[open] = null;
      break;
    case 'absent':
      row.absent = !row.absent;
      break;
    case 'back':
      next.at = Math.max(0, at - 1);
      break;
    case 'goto':
      if (validIndex(key.child, children.length)) next.at = key.child;
      break;
    case 'next':
      row.done = true;
      next.at = Math.min(at + 1, children.length - 1);
      break;
  }
  return next;
}
/** Press a key on one particular sum. Opening it first keeps what was typed on another. */
export const pressOn = (book: Book, sum: number, key: Key) =>
  press(book.open === sum ? book : press(book, { type: 'open', sum }), key);
export const toFile = (book: Book) => JSON.stringify(book);
export function fromFile(text: string): Book {
  if (text.length > 100000) return damaged();
  try {
    const raw: Book = JSON.parse(text.replace(/^\uFEFF/, ''));
    if (raw.v > 1)
      throw new ProblemError(
        problem(
          'version',
          'Open this file with a newer version of Telltale Sums.',
          'इस फ़ाइल को टेलटेल सम्स के नए संस्करण में खोलिए।',
        ),
      );
    if (
      raw.v !== 1 ||
      !Array.isArray(raw.children) ||
      !Array.isArray(raw.sums) ||
      !['regrouping', 'equal-additions'].includes(raw.way) ||
      !validIndex(raw.at, raw.children.length) ||
      !(raw.open === null || validIndex(raw.open, raw.sums.length)) ||
      typeof raw.draft !== 'string' ||
      !/^\d{0,6}$/.test(raw.draft) ||
      (raw.open === null && raw.draft)
    )
      return damaged();
    const book = newBook(raw.sums, raw.children.length, raw);
    book.children = raw.children.map(({ answers, absent, done }) => {
      if (
        !Array.isArray(answers) ||
        answers.length !== book.sums.length ||
        typeof absent !== 'boolean' ||
        typeof done !== 'boolean'
      )
        return damaged();
      if (
        !answers.every(
          (x) => x === null || x === 'right' || (typeof x === 'string' && /^(0|[1-9]\d{0,5})$/.test(x)),
        )
      )
        return damaged();
      return { answers, absent, done };
    });
    return { ...book, at: raw.at, open: raw.open, draft: raw.draft };
  } catch (e) {
    if (e instanceof ProblemError) throw e;
    return damaged();
  }
}
export function sampleBook() {
  const b = newBook(byCode('3-10-A').sums, sample.children.length, { code: '3-10-A' });
  b.children = sample.children.map((row) => ({
    done: true,
    absent: row.every((x) => x === null),
    answers: row.map((x, i) => stored(x, defined(b.sums[i]))),
  }));
  return b;
}
export function tapsNeeded(book: Book) {
  let count = 0,
    b = newBook(book.sums, book.children.length);
  const tap = (key: Key) => {
    b = press(b, key);
    count++;
  };
  for (const row of book.children) {
    if (row.absent) tap({ type: 'absent' });
    else
      row.answers.forEach((a, sum) => {
        if (a === 'right' || a === rightAnswer(defined(book.sums[sum]))) return;
        tap({ type: 'open', sum });
        if (a === null) tap({ type: 'empty' });
        else for (const d of a) tap({ type: 'digit', digit: Number(d) });
      });
    tap({ type: 'next' });
  }
  return count;
}
