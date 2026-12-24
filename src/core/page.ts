/** The state of one sum while it is being worked. Column 0 is the ones column. */
export interface Page {
  /** Top digits as printed, and as they now stand after lending. */
  readonly printed: readonly number[];
  readonly top: number[];
  /** Bottom digits as printed, and as they now stand. null is an empty place. */
  readonly printedBottom: readonly (number | null)[];
  bottom: (number | null)[];
  /** A column is changed once it has lent, been lowered or been overwritten. */
  readonly changed: boolean[];
  /** Columns the method treats as if they were not there. */
  readonly dropped: boolean[];
  /** What has been written under each column. A method may write two digits, or none. */
  readonly cells: string[];
  readonly last: number;
  /** True once a borrowing column has been written. */
  borrowed: boolean;
  /** The column that started the borrow now in progress. */
  cause: number;
}

/** Thrown inside the engine when a method gives up part way. What is already written stays. */
export class Stopped extends Error {}

const digitsOf = (n: number): number[] => Array.from(String(n), Number).reverse();

export function openPage(top: number, bottom: number): Page {
  const printed = digitsOf(top);
  const below: (number | null)[] = digitsOf(bottom);
  while (below.length < printed.length) below.push(null);
  return {
    printed,
    top: printed.slice(),
    printedBottom: below,
    bottom: below.slice(),
    changed: printed.map(() => false),
    dropped: printed.map(() => false),
    cells: printed.map(() => ''),
    last: printed.length - 1,
    borrowed: false,
    cause: 0,
  };
}

// Columns are only ever asked for between 0 and `last`, so the fallbacks below are never used in practice.
export const topAt = (p: Page, c: number): number => p.top[c] ?? 0;
export const bottomAt = (p: Page, c: number): number => p.bottom[c] ?? 0;
export const isEmpty = (p: Page, c: number): boolean => (p.bottom[c] ?? null) === null;

/** The top digit is too small to take the bottom one from it. */
export const isLess = (p: Page, c: number): boolean =>
  c <= p.last && !isEmpty(p, c) && topAt(p, c) < bottomAt(p, c);

export function setTop(p: Page, c: number, digit: number): void {
  p.top[c] = digit;
  p.changed[c] = true;
}

/** Lowers a top digit. A 0 that was not first turned into 9 or 10 stays 0: nobody writes −1. */
export const lower = (p: Page, c: number, by = 1): void => setTop(p, c, Math.max(0, topAt(p, c) - by));
