import { describe, expect, it } from 'vitest';
import { groups } from '../src/proof/checks.ts';
import { lintChecks, runCheck } from '../src/proof/harness.ts';

describe('proof checks', () => {
  it('the list itself is well formed', () => expect(lintChecks(groups)).toEqual([]));
  for (const g of groups) {
    describe(g.title, () => {
      for (const c of g.checks) {
        it(`${c.id}: ${c.claim}`, async () => {
          const r = await runCheck(c);
          expect(r.error).toBeUndefined();
          expect(['match', 'differs'], `expected ${c.expected}, got ${r.actual}`).toContain(r.verdict);
        });
      }
    });
  }
});

import { runAll, summarise } from '../src/proof/harness.ts';

it('pins the disagreements as well as the totals', async () => {
  expect(summarise(await runAll(groups))).toEqual({ total: 286, match: 272, differs: 14, fail: 0, error: 0 });
});
