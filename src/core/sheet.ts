import rows from '../../data/sheets.json' with { type: 'json' };
import { methodsFor } from './catalogue.ts';
import { answerOf } from './engine.ts';
import { ProblemError, problem } from './problem.ts';
import { type Digits, rightAnswer, type Sum, type Way } from './types.ts';
export interface Sheet {
  digits: Digits;
  count: number;
  version: 'A' | 'B';
  sums: Sum[];
  code: string;
}
export const sheets: Sheet[] = rows.flatMap(({ level, n, A, B }) =>
  (['A', 'B'] as const).map((version) => ({
    digits: level as Digits,
    count: n,
    version,
    sums: (version === 'A' ? A : B) as unknown as Sum[],
    code: [level, n, version].join('-'),
  })),
);
export function byCode(code: string) {
  const s = sheets.find((s) => s.code === code);
  if (!s)
    throw new ProblemError(
      problem(
        'sheet',
        'Choose a sheet such as 3-10-A. Two digits allow up to 12 sums.',
        '3-10-A जैसा पर्चा चुनिए। दो अंकों में अधिकतम 12 सवाल हैं।',
      ),
    );
  return s;
}
export function sheet(digits: Digits, count: number, version: 'A' | 'B'): Sheet {
  return byCode([digits, count, version].join('-'));
}
export interface Power {
  behaviours: number;
  toldApart: number;
  cannotShow: string[];
  lookAlike: string[][];
  showsOnce: string[];
}
export function sheetPower(sums: readonly Sum[], way: Way = 'regrouping'): Power {
  const groups = new Map<string, string[]>(),
    showsOnce: string[] = [],
    cannotShow: string[] = [];
  const right = sums.map(rightAnswer);
  const ms = methodsFor(way);
  for (const m of ms) {
    const trail = sums.map((s) => answerOf(m.rules, s, way));
    const n = trail.filter((x, i) => x !== right[i]).length;
    if (!n) cannotShow.push(m.id);
    else {
      if (n === 1) showsOnce.push(m.id);
      const key = trail.join('|');
      groups.set(key, [...(groups.get(key) ?? []), m.id]);
    }
  }
  return {
    behaviours: ms.length + 1,
    toldApart: groups.size + 1,
    cannotShow,
    showsOnce,
    lookAlike: [...groups.values()].filter((g) => g.length > 1),
  };
}
