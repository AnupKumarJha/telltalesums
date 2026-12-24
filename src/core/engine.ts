import { borrow, takeOne } from './borrow.ts';
import { bottomAt, isEmpty, isLess, openPage, type Page, Stopped, topAt } from './page.ts';
import { compile, type Rules, type WriteAction } from './rules.ts';
import type { Sum, Way } from './types.ts';
import { repeatedBottom, wholeAnswer } from './whole.ts';

/** A digit that changed while a column was being done. Column 0 is the ones column. */
export interface Change {
  row: 'top' | 'bottom';
  column: number;
  from: number;
  to: number;
}

/** One column as it was done. */
export interface Step {
  /** 0 is the ones column, 1 the tens. */
  column: number;
  /** The digits as they stood when the column was reached. */
  top: number;
  bottom: number | null;
  /** The top digit after anything borrowed was added to it. */
  used: number;
  /** What was written under the column: usually one digit, sometimes two or none. */
  wrote: string;
  borrowed: boolean;
  /** True on the column where the method gave up. */
  stopped: boolean;
  /** Digits further left that this column changed, nearest first. */
  changes: Change[];
}

/** Everything needed to draw a sum the way a method does it. Arrays run left to right, as on paper. */
export interface Working {
  /** What ends up written, without leading zeros. "" when nothing was written. */
  answer: string;
  cells: string[];
  topBefore: number[];
  topAfter: number[];
  bottomAfter: (number | null)[];
  /** The columns in the order they were done: ones first. */
  steps: Step[];
  stopped: boolean;
}

function write(p: Page, rules: Rules, c: number, action: WriteAction, equalAdditions: boolean): void {
  const top = topAt(p, c);
  const bottom = bottomAt(p, c);
  const put = (n: number) => {
    p.cells[c] = String(n);
  };
  switch (action) {
    case 'writeTop': {
      put(top);
      return;
    }
    case 'writeBottom': {
      put(isEmpty(p, c) ? top : bottom);
      return;
    }
    case 'writeZero': {
      put(0);
      return;
    }
    case 'writeOne': {
      put(1);
      return;
    }
    case 'writeNine': {
      put(9);
      return;
    }
    case 'writeNothing':
      p.cells[c] = '';
      return;
    case 'writeDifference': {
      put(Math.abs(top - bottom));
      return;
    }
    case 'writeTopLessOne': {
      put(Math.max(0, top - 1));
      return;
    }
    case 'writeTenLessBottom': {
      put(10 - bottom);
      return;
    }
    case 'writeNineLessBottom': {
      put(9 - bottom);
      return;
    }
    case 'borrow': {
      borrow(p, rules, compile(rules), c, equalAdditions);
      return;
    }
    case 'takeNext': {
      takeOne(p, rules, compile(rules), c, equalAdditions);
      return;
    }
    case 'stop':
      throw new Stopped();
  }
}

/** Does one column. Returns whether it borrowed. */
function doColumn(p: Page, rules: Rules, c: number, equalAdditions: boolean): boolean {
  const ready = compile(rules);
  const actions = ready.first(p, c) ?? (isEmpty(p, c) ? undefined : ready.column(p, c));
  if (actions) {
    for (const action of actions) write(p, rules, c, action, equalAdditions);
    return actions.includes('borrow');
  }
  if (p.dropped[c]) return false;
  if (isLess(p, c)) {
    borrow(p, rules, ready, c, equalAdditions);
    return true;
  }
  p.cells[c] = String(topAt(p, c) - bottomAt(p, c));
  return false;
}

function changesSince(
  p: Page,
  c: number,
  top: readonly number[],
  bottom: readonly (number | null)[],
): Change[] {
  const found: Change[] = [];
  for (let k = c + 1; k <= p.last; k++) {
    const [topWas, bottomWas] = [top[k] ?? 0, bottom[k] ?? 0];
    if (topWas !== topAt(p, k)) found.push({ row: 'top', column: k, from: topWas, to: topAt(p, k) });
    if (bottomWas !== bottomAt(p, k))
      found.push({ row: 'bottom', column: k, from: bottomWas, to: bottomAt(p, k) });
  }
  return found;
}

function workColumns(p: Page, rules: Rules, equalAdditions: boolean): Step[] {
  const steps: Step[] = [];
  for (let c = 0; c <= p.last; c++) {
    const top = p.top.slice();
    const bottom = p.bottom.slice();
    const step: Step = {
      column: c,
      top: topAt(p, c),
      bottom: p.bottom[c] ?? null,
      used: topAt(p, c),
      wrote: '',
      borrowed: false,
      stopped: false,
      changes: [],
    };
    steps.push(step);
    try {
      step.borrowed = doColumn(p, rules, c, equalAdditions);
    } catch (e) {
      if (!(e instanceof Stopped)) throw e;
      step.stopped = true;
    }
    step.used = topAt(p, c);
    step.wrote = p.cells[c] ?? '';
    step.changes = changesSince(p, c, top, bottom);
    if (step.stopped) break;
  }
  return steps;
}

function finished(cells: readonly string[], finish: Rules['finish']): string[] {
  if (finish === 'dropZeros') return cells.map((cell) => (cell === '0' ? '' : cell));
  if (finish === 'unitsOnly') return cells.map((cell) => cell.slice(-1));
  return cells.slice();
}

const withoutLeadingZeros = (text: string): string => (text === '' ? '' : text.replace(/^0+/, '') || '0');

/**
 * Works a sum by a method, column by column from the ones, and records every step. `{}` is the correct procedure.
 * The answer is text, because a method may write two digits in one place (288 − 83 = 1105) or leave a place empty.
 */
export function work(rules: Rules, [top, bottom]: Sum, way: Way = 'regrouping'): Working {
  if (!Number.isInteger(top) || !Number.isInteger(bottom) || top > 99999 || bottom < 0 || top < bottom)
    throw new RangeError('Use whole numbers from 0 to 99999 with the larger number on top.');
  compile(rules);
  const p = openPage(top, bottom);
  if (rules.whole) p.bottom = repeatedBottom(rules.whole, p).slice();
  const whole = rules.whole && wholeAnswer(rules.whole, p);
  let steps: Step[];
  if (whole) {
    steps = whole.map((wrote, column) => {
      p.cells[column] = wrote;
      const digit = topAt(p, column);
      const below = p.bottom[column] ?? null;
      return {
        column,
        top: digit,
        bottom: below,
        used: digit,
        wrote,
        borrowed: false,
        stopped: false,
        changes: [],
      };
    });
  } else {
    steps = workColumns(p, rules, way === 'equal-additions');
  }
  const cells = finished(p.cells, rules.finish);
  for (const step of steps) step.wrote = cells[step.column] ?? '';
  const asOnPaper = <T>(columns: readonly T[]): T[] => columns.slice().reverse();
  return {
    answer: withoutLeadingZeros(asOnPaper(cells).join('')),
    cells: asOnPaper(cells),
    topBefore: asOnPaper(p.printed),
    topAfter: asOnPaper(p.top),
    bottomAfter: asOnPaper(p.bottom),
    steps,
    stopped: steps.at(-1)?.stopped ?? false,
  };
}

/** Only the answer a method leads to. "" when it writes nothing at all. */
export const answerOf = (rules: Rules, sum: Sum, way: Way = 'regrouping'): string =>
  work(rules, sum, way).answer;
