import data from '../../data/catalogue.json' with { type: 'json' };
import observed from '../../data/observed-1982.json' with { type: 'json' };
import { defined } from './defined.ts';
import { ProblemError, problem } from './problem.ts';
import { combine, compile, type Rules } from './rules.ts';
import type { Lang, Way } from './types.ts';

export type PublishedIn = (typeof data.methods)[number]['sources'][number];
export interface Method {
  id: string;
  lesson: string;
  words: Record<Lang, string>;
  rules: Rules;
  example: { top: number; bottom: number; right: string; written: string };
  equalAdditions: boolean;
  sources: PublishedIn[];
  note?: string;
}
export type Lesson = (typeof data.lessons)[number];
export const lessons: readonly Lesson[] = data.lessons;
export const methods: readonly Method[] = data.methods as Method[];
const byId = new Map(methods.map((m) => [m.id, m]));
for (const m of methods) compile(m.rules);
const equal = methods.filter((m) => m.equalAdditions);
export const methodsFor = (way: Way) => (way === 'regrouping' ? methods : equal);
export const observations = observed.diagnoses as [number, string[]][];
export const pairs = observations
  .filter(([n, ids]) => n >= 2 && ids.length === 2 && ids.every((id) => byId.has(id)))
  .map(([, ids]) => ids);

function distance(a: string, b: string) {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (const x of a) {
    const next = [defined(row[0]) + 1];
    for (let i = 0; i < b.length; i++)
      next.push(
        Math.min(defined(row[i + 1]) + 1, defined(next[i]) + 1, defined(row[i]) + Number(x !== b[i])),
      );
    row = next;
  }
  return defined(row[b.length]);
}
export function method(id: string): Method {
  const found = byId.get(id);
  if (found) return found;
  const near = defined(
    methods.map((m) => ({ id: m.id, d: distance(id.slice(0, 80), m.id) })).sort((a, b) => a.d - b.d)[0],
  ).id;
  throw new ProblemError(
    problem(
      'method',
      `Unknown method. Did you mean ${near}?`,
      `यह तरीका सूची में नहीं है। क्या आपका मतलब ${near} था?`,
    ),
  );
}
export function rulesFor(ids: string[]) {
  return ids.length === 1 ? method(defined(ids[0])).rules : combine(...ids.map((i) => method(i).rules));
}
export function frequency(m: Method) {
  const seen = m.sources.find((s) => s.report === 'vanlehn-1982')?.seen;
  return seen ? seen.alone + seen.withOthers : 0;
}
