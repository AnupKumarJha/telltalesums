import type { Page } from './page.ts';
import type { WholeKind } from './rules.ts';

/** Adds column by column. Only the leftmost column may show two digits. */
function added(p: Page, passOn: 'add' | 'none' | 'take'): string[] {
  let carry = 0;
  return p.printed.map((top, c) => {
    const total =
      top + (p.printedBottom[c] ?? 0) + (passOn === 'take' ? -carry : passOn === 'add' ? carry : 0);
    carry = total > 9 ? 1 : 0;
    return String(c === p.last ? total : total % 10);
  });
}

/** Takes the top digit from the bottom one, as the 1985 report describes it on pages 42 to 43. */
function reversed(top: number, bottom: number | null): number {
  if (bottom === null || bottom === 0) return top;
  return top > bottom ? Math.min(9, 10 + bottom - (top - 1)) : bottom - top;
}

/** The written cells of a method that never uses the column procedure, or undefined if it does use it. */
export function wholeAnswer(kind: WholeKind, p: Page): string[] | undefined {
  switch (kind) {
    case 'add':
      return added(p, 'add');
    case 'addNoCarry':
      return added(p, 'none');
    case 'addTakeCarry':
      return added(p, 'take');
    case 'addLeftToRight':
      // every column but the ones passes a 1 to its right, and every column but the leftmost receives one
      return p.printed.map((top, c) => {
        const received = c < p.last ? 1 : 0;
        const passed = c > 0 ? 1 : 0;
        return String((top + (p.printedBottom[c] ?? 0) + received - passed) % 10);
      });
    case 'reverse':
      return p.printed.map((top, c) => String(reversed(top, p.printedBottom[c] ?? null)));
    case 'copy':
      return p.printed.map((top, c) => String(c === p.last ? top : (p.printedBottom[c] ?? top)));
    default:
      return undefined;
  }
}

/** Methods that fill the empty bottom places before they start. */
export function repeatedBottom(kind: WholeKind, p: Page): (number | null)[] {
  const filled = p.printedBottom.filter((b): b is number => b !== null);
  // The 1985 report limits the one-digit version to top numbers of three digits or more (page 42).
  const applies = kind === 'stutter' || (kind === 'simpleStutter' && filled.length === 1 && p.last >= 2);
  return applies ? p.printedBottom.map((b) => b ?? filled.at(-1) ?? null) : p.bottom;
}
