import { bottomAt, isLess, lower, type Page, Stopped, setTop, topAt } from './page.ts';
import type { AddAction, Compiled, Rules, TakeAction } from './rules.ts';

/** First column from `c` leftwards whose top digit is not 0, and how many zeros were passed. */
function pastZeros(p: Page, c: number): { column: number; zeros: number } {
  let column = c;
  while (column <= p.last && p.top[column] === 0) column++;
  return { column, zeros: column - c };
}

function borrowFromBottom(p: Page, c: number): void {
  let k = c;
  while (k <= p.last && p.bottom[k] === 0) p.bottom[k++] = 9;
  const digit = p.bottom[k];
  if (k <= p.last && digit !== null && digit !== undefined) p.bottom[k] = digit - 1;
}

function raiseWithCarry(p: Page, c: number): void {
  let k = c;
  while (k <= p.last && p.top[k] === 9) p.top[k++] = 0;
  if (k <= p.last) p.top[k] = topAt(p, k) + 1;
}

function act(p: Page, rules: Compiled, c: number, action: TakeAction): void {
  switch (action) {
    case 'skip':
      return;
    case 'stop':
      throw new Stopped();
    case 'reduce': {
      lower(p, c);
      return;
    }
    case 'reduceByTwo': {
      lower(p, c, 2);
      return;
    }
    case 'left': {
      lend(p, rules, c + 1);
      return;
    }
    case 'leftIfAny':
      if (c < p.last) lend(p, rules, c + 1);
      return;
    case 'leftIfNotZero':
      if (c < p.last && p.top[c + 1] !== 0) lend(p, rules, c + 1);
      return;
    case 'leftSkippingZeros': {
      lend(p, rules, pastZeros(p, c + 1).column);
      return;
    }
    case 'set1':
    case 'set8':
    case 'set9':
    case 'set10': {
      setTop(p, c, Number(action.slice(3)));
      return;
    }
    case 'plusOne': {
      setTop(p, c, topAt(p, c) + 1);
      return;
    }
    case 'plusTen': {
      setTop(p, c, topAt(p, c) + 10);
      return;
    }
    case 'plusOneCarry': {
      raiseWithCarry(p, c);
      return;
    }
    case 'reduceBottom':
      p.bottom[c] = bottomAt(p, c) - 1;
      return;
    case 'bottomNine':
      p.bottom[c] = 9;
      return;
    case 'bottomBorrow': {
      borrowFromBottom(p, c);
      return;
    }
    case 'causeLosesOne':
      p.top[p.cause] = topAt(p, p.cause) - 1;
      return;
    case 'drop':
      p.dropped[c] = true;
      return;
  }
}

/** Column `c` is asked to lend one. Running off the left edge ends the sum. */
function lend(p: Page, rules: Compiled, c: number): void {
  if (c > p.last) throw new Stopped();
  const actions = rules.take(p, c);
  if (actions) {
    for (const action of actions) act(p, rules, c, action);
  } else if (p.top[c] === 0) {
    lend(p, rules, c + 1);
    setTop(p, c, 9);
  } else {
    lower(p, c);
  }
}

/** Several zeros in a row lowered by their place: 9, 8, 7 instead of 9, 9, 9. */
function lendThroughZerosByPlace(p: Page, rules: Compiled, c: number, countFrom: 'left' | 'right'): void {
  const { column, zeros } = pastZeros(p, c);
  if (zeros === 0 || column > p.last) {
    lend(p, rules, c);
    return;
  }
  for (let i = 0; i < zeros; i++)
    setTop(p, c + i, Math.max(0, 10 - (countFrom === 'left' ? zeros - i : i + 1)));
  lower(p, column);
}

/** The lender beyond the zeros loses one more for every zero passed. */
function lendWithExtraPerZero(p: Page, c: number): void {
  const { column, zeros } = pastZeros(p, c);
  for (let k = c; k < column; k++) setTop(p, k, 9);
  if (column > p.last) throw new Stopped();
  lower(p, column, 1 + zeros);
}

function lender(p: Page, c: number, from: Rules['takeFrom']): number {
  if (from === 'leftmost') return p.last;
  if (from === 'topSmaller') {
    for (let k = c + 1; k <= p.last; k++) if (isLess(p, k)) return k;
  }
  return c + 1;
}

function receive(p: Page, rules: Compiled, c: number): void {
  const actions: readonly (AddAction | 'ten')[] = rules.add(p, c) ?? ['ten'];
  const top = topAt(p, c);
  for (const action of actions) {
    if (action === 'ten') p.top[c] = top + 10;
    else if (action === 'nine') p.top[c] = top + 9;
    else if (action === 'set9') p.top[c] = 9;
    else if (action === 'set10') p.top[c] = 10;
    else if (action === 'tenPlusNext') p.top[c] = top + 10 + (p.printed[c + 1] ?? 0);
    else if (action === 'tenLessZeros') {
      let zeros = 0;
      while (p.printed[c + 1 + zeros] === 0) zeros++;
      p.top[c] = top + 10 - zeros;
    }
  }
}

/** Equal additions: one is added to the next bottom digit. Rules about lending do not apply to this way of working. */
function payBack(p: Page, c: number): void {
  if (c > p.last) return;
  p.bottom[c] = bottomAt(p, c) + 1;
  p.changed[c] = true;
}

/** Somewhere to the left lends one. `cause` is the column that needs it. */
export function takeOne(
  p: Page,
  rules: Rules,
  ready: Compiled,
  cause: number,
  equalAdditions: boolean,
): void {
  p.cause = cause;
  const next = cause + 1;
  if (equalAdditions) {
    if (!rules.noTake) payBack(p, next);
    return;
  }
  if (rules.whole === 'zerosByLeft') {
    lendThroughZerosByPlace(p, ready, next, 'left');
    return;
  }
  if (rules.whole === 'zerosByRight') {
    lendThroughZerosByPlace(p, ready, next, 'right');
    return;
  }
  if (rules.whole === 'extraPerZero') {
    lendWithExtraPerZero(p, next);
    return;
  }
  if (rules.takeFrom === 'leftmost') {
    if (p.top[p.last] === 0 || cause === p.last) throw new Stopped();
    lower(p, p.last);
    return;
  }
  if (!rules.noTake) lend(p, ready, lender(p, cause, rules.takeFrom));
}

/** The whole borrow for column `c`: someone lends, the column receives, and the difference is written. */
export function borrow(p: Page, rules: Rules, ready: Compiled, c: number, equalAdditions: boolean): void {
  if (rules.whole === 'unitDiff') {
    if (c === p.last) throw new Stopped();
    lower(p, c + 1, bottomAt(p, c) - topAt(p, c));
    p.top[c] = bottomAt(p, c);
  } else {
    takeOne(p, rules, ready, c, equalAdditions);
    receive(p, ready, c);
  }
  // A repeated reduction can leave too little even after borrowing. No signed digit fits a box.
  if (topAt(p, c) < bottomAt(p, c)) throw new Stopped();
  p.cells[c] = String(topAt(p, c) - bottomAt(p, c));
  p.borrowed = true;
}
