import { defined } from '../core/defined.ts';
import type { measure } from './accuracy.ts';
export function cells(m: ReturnType<typeof measure>) {
  const pc = (...v: number[]) => v.map((n) => (100 * n).toFixed(1)).join(' / ');
  const a = defined(m.known[0]),
    b = defined(m.known[0.1]),
    c = defined(m.known[0.2]),
    l = m.leaveOneOut,
    s = m.strangers,
    x = m.mix1982;
  return [
    [m.digits, m.sums, m.version].join('-'),
    String(m.canShow),
    pc(...[0, 0.05, 0.1, 0.2].map((n) => defined(m.correct[n]))),
    pc(a.one, a.tie, a.unnamed),
    pc(b.one + b.tie, b.wrong, b.unnamed),
    pc(c.one + c.tie, c.wrong),
    `${l.named}/${l.tested} (${l.otherLesson})`,
    `${s.named}/${s.tested}`,
    pc(...[x.exact, x.part, x.lesson, x.other, x.unnamed].map((n) => n / x.all)),
  ];
}
