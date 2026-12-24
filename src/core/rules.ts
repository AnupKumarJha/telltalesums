import { bottomAt, isEmpty, isLess, type Page, topAt } from './page.ts';

/**
 * A wrong method is data: a few rules that replace steps of the correct procedure. `if` holds conditions and `do`
 * holds actions, separated by spaces; every condition must hold, "!" turns one round, and an empty `if` always holds.
 * The first rule that fits a column wins. If none does, the correct step is used.
 */
export interface Rule {
  if: string;
  do: string;
}

export interface Rules {
  /** Tried before anything else in a column, even where the bottom place is empty. Uses write actions. */
  first?: Rule[];
  /** How to write a column that has a bottom digit. Uses write actions. */
  column?: Rule[];
  /** What happens to the column that is asked to lend. Uses take actions. */
  take?: Rule[];
  /** What the borrowing column receives. Uses add actions. */
  add?: Rule[];
  /** Nothing is ever lowered. */
  noTake?: boolean;
  /** Lend from a place other than the next column. */
  takeFrom?: 'leftmost' | 'topSmaller';
  /** Methods that are not column rules. */
  whole?: WholeKind;
  finish?: 'dropZeros' | 'unitsOnly';
  /** Order when two methods are combined, low first. */
  rank?: number;
}

const wholeKinds = [
  // the answer is written without the column procedure
  'add',
  'addNoCarry',
  'addTakeCarry',
  'addLeftToRight',
  'reverse',
  'copy',
  // the bottom number is changed first
  'stutter',
  'simpleStutter',
  // lending works differently throughout
  'unitDiff',
  'zerosByLeft',
  'zerosByRight',
  'extraPerZero',
] as const;
export type WholeKind = (typeof wholeKinds)[number];

const next = (c: number) => c + 1;

/** Every condition word, with what it asks about column `c`. */
const conditions = {
  bottomBlank: (p: Page, c: number) => isEmpty(p, c),
  bottomZero: (p: Page, c: number) => p.bottom[c] === 0,
  bottomTwo: (p: Page, c: number) => p.bottom[c] === 2,
  bottomNine: (p: Page, c: number) => p.bottom[c] === 9,
  bottomLarger: (p: Page, c: number) => bottomAt(p, c) > topAt(p, c),
  topZero: (p: Page, c: number) => p.top[c] === 0,
  topOne: (p: Page, c: number) => p.top[c] === 1,
  less: isLess,
  lessOrEqual: (p: Page, c: number) => !isEmpty(p, c) && topAt(p, c) <= bottomAt(p, c),
  equal: (p: Page, c: number) => !isEmpty(p, c) && p.top[c] === p.bottom[c],
  /** The two digits were equal as printed. */
  wasEqual: (p: Page, c: number) => p.printedBottom[c] !== null && p.printed[c] === p.printedBottom[c],
  changed: (p: Page, c: number) => p.changed[c] === true,
  borrowedBefore: (p: Page) => p.borrowed,
  units: (_: Page, c: number) => c === 0,
  last: (p: Page, c: number) => c === p.last,
  nextToLast: (p: Page, c: number) => c === p.last - 1,
  nextTopZero: (p: Page, c: number) => c < p.last && p.top[next(c)] === 0,
  nextTopOne: (p: Page, c: number) => c < p.last && p.top[next(c)] === 1,
  nextWasZero: (p: Page, c: number) => p.printed[next(c)] === 0,
  nextBottomBlank: (p: Page, c: number) => c < p.last && isEmpty(p, next(c)),
  nextLess: (p: Page, c: number) => isLess(p, next(c)),
  /** About the column that started this borrow, not the one being asked to lend. */
  causeZero: (p: Page) => p.printed[p.cause] === 0,
  causeChanged: (p: Page) => p.changed[p.cause] === true,
} satisfies Record<string, (p: Page, c: number) => boolean>;

const writeWords = [
  'writeTop',
  'writeBottom',
  'writeZero',
  'writeOne',
  'writeNine',
  'writeNothing',
  'writeDifference',
  'writeTopLessOne',
  'writeTenLessBottom',
  'writeNineLessBottom',
  'borrow',
  'takeNext',
  'stop',
] as const;
const takeWords = [
  'skip',
  'stop',
  'reduce',
  'reduceByTwo',
  'left',
  'leftIfAny',
  'leftIfNotZero',
  'leftSkippingZeros',
  'set1',
  'set8',
  'set9',
  'set10',
  'plusOne',
  'plusTen',
  'plusOneCarry',
  'reduceBottom',
  'bottomNine',
  'bottomBorrow',
  'causeLosesOne',
  'drop',
] as const;
const addWords = ['set9', 'set10', 'nothing', 'nine', 'tenLessZeros', 'tenPlusNext'] as const;

export type WriteAction = (typeof writeWords)[number];
export type TakeAction = (typeof takeWords)[number];
export type AddAction = (typeof addWords)[number];

type Chooser<A> = (p: Page, c: number) => readonly A[] | undefined;

export interface Compiled {
  first: Chooser<WriteAction>;
  column: Chooser<WriteAction>;
  take: Chooser<TakeAction>;
  add: Chooser<AddAction>;
}

const words = (text: string): string[] => text.split(' ').filter((w) => w !== '');

function compileList<A extends string>(rules: Rule[] | undefined, known: readonly A[]): Chooser<A> {
  if (!rules?.length) return () => undefined;
  const ready = rules.map((rule) => {
    const tests = words(rule.if).map((word) => {
      const name = word.replace(/^!/, '');
      if (!Object.hasOwn(conditions, name))
        throw new Error(`Unknown condition "${name}" in a method's rules`);
      return { ask: conditions[name as keyof typeof conditions], want: name === word };
    });
    const actions = words(rule.do).map((word) => {
      const action = known.find((k) => k === word);
      if (!action) throw new Error(`Unknown action "${word}" in a method's rules`);
      return action;
    });
    return { tests, actions };
  });
  return (p, c) => ready.find((r) => r.tests.every((t) => t.ask(p, c) === t.want))?.actions;
}

const compiled = new WeakMap<Rules, Compiled>();

/** Turns rule words into functions, once per rule set. An unknown word throws here, never in the middle of a sum. */
export function compile(rules: Rules): Compiled {
  let ready = compiled.get(rules);
  if (!ready) {
    if (rules.whole && !wholeKinds.includes(rules.whole))
      throw new Error(`Unknown method kind "${rules.whole}"`);
    ready = {
      first: compileList(rules.first, writeWords),
      column: compileList(rules.column, writeWords),
      take: compileList(rules.take, takeWords),
      add: compileList(rules.add, addWords),
    };
    compiled.set(rules, ready);
  }
  return ready;
}

/** Two methods followed at the same time: rule lists joined in `rank` order. */
export function combine(...parts: Rules[]): Rules {
  const inOrder = parts.slice().sort((a, b) => (a.rank ?? 1) - (b.rank ?? 1));
  const join = (list: 'first' | 'column' | 'take' | 'add') => inOrder.flatMap((r) => r[list] ?? []);
  return {
    first: join('first'),
    column: join('column'),
    take: join('take'),
    add: join('add'),
    noTake: inOrder.some((r) => r.noTake),
    takeFrom: inOrder.find((r) => r.takeFrom)?.takeFrom,
    whole: inOrder.find((r) => r.whole)?.whole,
    finish: inOrder.find((r) => r.finish)?.finish,
  };
}
