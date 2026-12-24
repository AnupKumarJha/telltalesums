import { defined } from '../core/defined.ts';
import { answerOf, frequency, gameReader, methods, type Rules, type Turn } from '../core/index.ts';
import { rng } from '../core/pool.ts';
import { strangers } from '../proof/strangers.ts';

const full = gameReader(methods);
export function play(rules: Rules, omit = '', random?: () => number) {
  const t: Turn[] = [];
  const { nextSum, predictNext } = omit ? gameReader(methods.filter((m) => m.id !== omit)) : full;
  let first = 0,
    said = 0,
    hit = 0;
  for (let i = 1; i <= 8; i++) {
    const sum = defined(nextSum(t));
    const a = predictNext(t, sum);
    const wrote = random
      ? String(Math.max(0, sum[0] - sum[1] + Math.round((random() - 0.5) * 40)))
      : answerOf(rules, sum);
    if (a) {
      said++;
      if (!first) first = i;
      if (wrote === a) hit++;
    }
    t.push({ sum, wrote });
  }
  return { first, said, hit };
}
export function games() {
  const random = rng(3);
  const known = methods.map((m) => play(m.rules));
  const weights = methods.map((m) => 1 + frequency(m));
  const total = weights.reduce((a, b) => a + b, 0);
  const sum = (games: ReturnType<typeof play>[]) => ({
    said: games.reduce((n, g) => n + g.said, 0),
    hit: games.reduce((n, g) => n + g.hit, 0),
    none: games.filter((g) => !g.first).length,
  });
  return {
    known: sum(known),
    byTurn: [3, 4, 6].map(
      (turn) =>
        known.reduce((n, g, i) => n + (g.first && g.first <= turn ? defined(weights[i]) : 0), 0) / total,
    ),
    strangers: sum(strangers.map((m) => play(m.rules))),
    removed: sum(methods.map((m) => play(m.rules, m.id))),
    random: sum(Array.from({ length: 500 }, () => play({}, '', random))),
  };
}
