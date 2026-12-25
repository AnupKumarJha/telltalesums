/**
 * The same list for Known Answer, whose Cases page runs it beside other projects' lists. That format keeps whole numbers
 * as numbers, while this project keeps an answer as the digits a child writes. Nothing else changes.
 */
import { groups as list } from './checks.ts';

type Value = string | number | boolean;
const asNumber = (v: Value): Value => (typeof v === 'string' && /^(0|[1-9]\d*)$/.test(v) ? Number(v) : v);

export const groups = list.map((g) => ({
  ...g,
  checks: g.checks.map(({ divergent, ...c }) => ({
    ...c,
    expected: asNumber(c.expected),
    ...(divergent === undefined ? {} : { codeGives: asNumber(divergent) }),
    run: async () => asNumber(await c.run()),
  })),
}));
