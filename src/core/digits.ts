import { defined } from './defined.ts';
import { type Problem, ProblemError, problem } from './problem.ts';
import type { Answer, Numerals, Sum } from './types.ts';
export const latin = (s: string) =>
  s.replace(/[०-९０-９]/g, (d) => String(d.charCodeAt(0) - (d >= '０' ? 65296 : 2406)));
export const toNumerals = (s: string, n: Numerals) =>
  n === 'latin' ? latin(s) : latin(s).replace(/\d/g, (d) => defined('०१२३४५६७८९'[+d]));
export function parseAnswer(text: string): Answer | Problem {
  const a = latin(text).replace(/\s/g, '');
  if (!a) return null;
  if (/\D/.test(a))
    return problem(
      'digits',
      'Use digits only. For an empty answer choose Left empty.',
      'सिर्फ़ अंक लिखिए। ख़ाली उत्तर के लिए “ख़ाली छोड़ा” चुनिए।',
    );
  if (a.length > 6) return problem('long', 'Use at most six digits.', 'छह अंक तक लिखिए।');
  return String(Number(a));
}
export function checkSums(sums: readonly Sum[]): Problem[] {
  const issues: Problem[] = [];
  const seen = new Set<string>();
  for (const pair of sums) {
    const key = Array.isArray(pair) ? pair.join(' − ') : String(pair);
    if (
      !Array.isArray(pair) ||
      pair.length !== 2 ||
      !pair.every((n) => Number.isInteger(n) && n >= 0 && n <= 99999)
    ) {
      issues.push(
        problem(
          'range',
          `Use whole numbers from 0 to 99,999 in ${key}.`,
          `${key} में 0 से 99999 तक की पूर्ण संख्याएँ लीजिए।`,
        ),
      );
      continue;
    }
    const [a, b] = pair;
    if (b > a)
      issues.push(
        problem('bottom-larger', `Put the larger number on top in ${key}.`, `${key} में बड़ी संख्या ऊपर रखिए।`),
      );
    if (seen.has(key))
      issues.push(
        problem('repeat', `Replace the repeated sum ${key}.`, `${key} दो बार है। एक की जगह दूसरा सवाल दीजिए।`),
      );
    seen.add(key);
  }
  // Last, so that a line which cannot be used is named before the count is.
  if (sums.length < 5 || sums.length > 20)
    issues.push(
      problem(
        'count',
        `Sums here: ${sums.length}. Use 5 to 20 different sums.`,
        `यहाँ सवाल: ${sums.length}। 5 से 20 अलग-अलग सवाल दीजिए।`,
      ),
    );
  return issues;
}
export function parseSums(text: string, single = false): Sum[] {
  const sums = latin(text)
    .trim()
    .split(/[,;\n]/)
    .filter((s) => s.trim())
    .map((part, i): Sum => {
      const match = part.match(/^\s*(\d+)\s*[-−–]\s*(\d+)\s*$/);
      if (!match) {
        const shown = part.trim().slice(0, 20);
        throw new ProblemError(
          problem(
            'format',
            `${single ? '' : `Sum ${i + 1}: `}“${shown}” is not a subtraction. Write it like 253-118.`,
            `${single ? '' : `सवाल ${i + 1}: `}“${shown}” घटाव का सवाल नहीं है। ऐसे लिखिए 253-118।`,
          ),
        );
      }
      return [Number(match[1]), Number(match[2])];
    });
  const issue = checkSums(sums).find((i) => !(single && sums.length === 1 && i.code === 'count'));
  if (issue) throw new ProblemError(issue);
  if (single && sums.length !== 1)
    throw new ProblemError(problem('single', 'Enter one sum.', 'एक सवाल लिखिए।'));
  return sums;
}
