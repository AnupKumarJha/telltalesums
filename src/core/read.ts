import { methodsFor, pairs, rulesFor } from './catalogue.ts';
import { defined } from './defined.ts';
import { parseAnswer } from './digits.ts';
import { answerOf } from './engine.ts';
import { isProblem, ProblemError, problem } from './problem.ts';
import { type Answer, rightAnswer, type Sum, type Way } from './types.ts';
export interface Fit {
  methods: string[];
  hits: number;
  shows: number;
  matches: number;
}
/** 'unfinished': every answer given is right, but at least one place was left empty. */
export type Verdict = 'all-right' | 'unfinished' | 'named' | 'slips' | 'no-pattern' | 'not-enough';
export interface Evidence {
  sum: Sum;
  right: string;
  wrote: Answer;
  expected: Answer;
  agrees: boolean;
}
export interface Reading {
  verdict: Verdict;
  fits: Fit[];
  weaker: Fit[];
  tried: number;
  wrong: number;
  evidence: Evidence[];
}
export interface Reader {
  /** A whole number is read as its digits. null, undefined or '' is an empty place. */
  read: (answers: readonly (Answer | number | undefined)[]) => Reading;
}
export type Threshold = 'half' | 'thirds' | 'quarters';
export function accepts(f: Fit, wrong: number, tried: number, rule: Threshold) {
  const most = Math.max(wrong, f.shows);
  return (
    f.hits >= 2 &&
    f.matches * 2 > tried &&
    (rule === 'half'
      ? f.hits * 2 > most
      : rule === 'thirds'
        ? f.hits * 3 >= 2 * most
        : f.hits * 4 >= 3 * most)
  );
}
// Expose the threshold comparison to the measurement command without changing normal readings.
export function prepare(sums: readonly Sum[], way: Way = 'regrouping') {
  const right = sums.map(rightAnswer);
  const known = methodsFor(way).map((m) => m.id);
  const candidates = [
    ...known.map((id) => [id]),
    ...pairs.filter((ids) => ids.every((id) => known.includes(id))),
  ].map((ids) => {
    const rules = rulesFor(ids);
    return { ids, predictions: sums.map((sum) => answerOf(rules, sum, way)) };
  });
  return function assess(
    answers: readonly Answer[],
    without: string[] = [],
    rule: Threshold = 'quarters',
  ): Reading {
    const triedAt = sums.map((_, i) => i).filter((i) => answers[i] != null && answers[i] !== '');
    const tried = triedAt.length,
      wrong = triedAt.filter((i) => answers[i] !== right[i]).length;
    let fits: Fit[] = [];
    const weaker: Fit[] = [];
    if (tried >= 4 && wrong) {
      let bestSingle = 0,
        best = 0;
      for (const { ids, predictions } of candidates) {
        if (without.length && ids.some((id) => without.includes(id))) continue;
        let hits = 0,
          shows = 0,
          matches = 0;
        for (const i of triedAt) {
          const same = answers[i] === predictions[i];
          if (same) matches++;
          if (predictions[i] !== right[i]) {
            shows++;
            if (same) hits++;
          }
        }
        const f = { methods: ids, hits, shows, matches };
        // All singles precede the pairs, including those just below the threshold.
        if (ids.length === 1) {
          bestSingle = Math.max(bestSingle, matches);
          if (hits >= 2 && hits * 2 > Math.max(wrong, shows)) weaker.push(f);
        } else if (hits < 4 || matches < bestSingle + 2) continue;
        if (matches < best || !accepts(f, wrong, tried, rule)) continue;
        if (matches > best) fits = [];
        best = matches;
        fits.push(f);
      }
    }
    const verdict =
      tried < 4
        ? 'not-enough'
        : !wrong
          ? // An empty place is not a right answer: the child may have stopped where the sums got hard.
            tried < sums.length
            ? 'unfinished'
            : 'all-right'
          : fits.length
            ? 'named'
            : wrong <= Math.max(1, Math.floor(tried / 10))
              ? 'slips'
              : 'no-pattern';
    const trail = fits.length ? candidates.find((c) => c.ids === fits[0]?.methods)?.predictions : null;
    const evidence = sums.map((sum, i) => {
      const wrote = answers[i] || null,
        expected = trail?.[i] ?? null;
      return { sum, right: defined(right[i]), wrote, expected, agrees: wrote !== null && expected === wrote };
    });
    return {
      verdict,
      tried,
      wrong,
      fits,
      weaker: fits.length ? [] : weaker.sort((a, b) => b.matches - a.matches),
      evidence,
    };
  };
}
export function readerFor(sums: readonly Sum[], options: { way?: Way; without?: string[] } = {}): Reader {
  const assess = prepare(sums, options.way);
  return {
    read(answers) {
      if (answers.length !== sums.length)
        throw new ProblemError(
          problem(
            'length',
            'Include one cell per sum, even if empty.',
            'हर सवाल के लिए एक ख़ाना रखिए, चाहे ख़ाली हो।',
          ),
        );
      return assess(
        answers.map((a) => {
          if (a != null && typeof a !== 'string' && !(Number.isInteger(a) && a >= 0))
            throw new ProblemError(
              problem(
                'answer-type',
                'Give each answer as text or a whole number, or null if empty.',
                'हर उत्तर अंकों में दीजिए, या ख़ाली जगह के लिए null।',
              ),
            );
          const value = a == null ? null : parseAnswer(String(a));
          if (isProblem(value)) throw new ProblemError(value);
          return value;
        }),
        options.without,
      );
    },
  };
}
