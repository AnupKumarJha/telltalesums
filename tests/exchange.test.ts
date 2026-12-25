import { expect, it } from 'vitest';
import { groups as list } from '../src/proof/checks.ts';
import { groups } from '../src/proof/exchange.ts';
import { runAll, summarise } from '../src/proof/harness.ts';

it('gives another program the same list with the same outcome', async () => {
  const ours = summarise(await runAll(list));
  const theirs = { total: 0, match: 0, differs: 0, fail: 0 };
  for (const c of groups.flatMap((g) => g.checks)) {
    const actual = await c.run();
    const codeGives = 'codeGives' in c ? c.codeGives : undefined;
    theirs.total++;
    if (actual === c.expected) theirs.match++;
    else if (c.knownDifference && actual === codeGives) theirs.differs++;
    else theirs.fail++;
    // A number typed as text would never equal the number another program computes.
    expect(typeof c.expected === 'string' && /^\d+$/.test(c.expected), c.id).toBe(false);
  }
  expect(theirs).toEqual({ total: ours.total, match: ours.match, differs: ours.differs, fail: 0 });
}, 60_000);
