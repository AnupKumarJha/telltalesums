import { defined } from '../core/defined.ts';
import {
  answerOf,
  method,
  methods,
  observations,
  prepare,
  type Reading,
  rightAnswer,
  rulesFor,
  type Sheet,
  type Sum,
  type Threshold,
} from '../core/index.ts';
import { borrows, rng } from '../core/pool.ts';
import { strangers } from '../proof/strangers.ts';
export function slip(truth: string, [a, b]: Sum, rand: () => number): string {
  const k = rand();
  const d = truth.split('').map(Number);
  if (!d.length) return truth;
  const i = Math.floor(rand() * d.length);
  if (k < 0.45) {
    d[i] = Math.min(9, Math.max(0, defined(d[i]) + (rand() < 0.5 ? -1 : 1)));
    if (d[i] === Number(truth[i])) d[i] = d[i] === 0 ? 1 : 8;
    return String(Number(d.join('')));
  }
  if (k < 0.55 && d.length > 1) {
    const j = Math.max(1, i);
    [d[j - 1], d[j]] = [defined(d[j]), defined(d[j - 1])];
    const o = String(Number(d.join('')));
    return o === truth ? String(Number(truth) + 1) : o;
  }
  if (borrows([a, b]) > 0)
    return k < 0.8
      ? answerOf({ take: [{ if: '!borrowedBefore', do: 'skip' }] }, [a, b])
      : answerOf({ column: [{ if: 'less !borrowedBefore', do: 'writeDifference' }] }, [a, b]);
  return String(Number(truth) + (rand() < 0.5 ? 1 : 10));
}
function setup({ sums }: Sheet) {
  const read = prepare(sums),
    right = sums.map(rightAnswer);
  const visible = methods
    .map((m) => ({ m, answers: sums.map((s) => answerOf(m.rules, s)) }))
    .filter((x) => x.answers.some((a, i) => a !== right[i]));
  return { visible, right, read };
}
const idsOf = (r: Reading) => r.fits.flatMap((f) => f.methods);
const mapping = (id: string, r: Reading) => `${id} -> ${r.fits.map((f) => f.methods.join('+')).join(' or ')}`;
export function rulesTrial(sheet: Sheet) {
  const { read, visible } = setup(sheet);
  const trial = (rule: Threshold) =>
    visible.filter(({ m, answers }) => read(answers, [m.id], rule).fits.length).length;
  return {
    code: sheet.code,
    tested: visible.length,
    half: trial('half'),
    thirds: trial('thirds'),
    quarters: trial('quarters'),
  };
}
export function measure(sheet: Sheet, runs: number) {
  const { sums, digits, version } = sheet;
  const { visible, right, read } = setup(sheet);
  const random = rng(20261224);
  const noisy = (answers: string[], p: number) =>
    sums.map((s, i) => (random() < p ? slip(defined(right[i]), s, random) : defined(answers[i])));
  const rates = [0, 0.05, 0.1, 0.2];
  const correct: Record<number, number> = {};
  for (const p of rates) {
    let named = 0;
    for (let i = 0; i < runs; i++) if (read(noisy(right, p)).fits.length) named++;
    correct[p] = named / runs;
  }
  const known: Record<
    number,
    { one: number; tie: number; wrong: number; wrongLesson: number; unnamed: number }
  > = {};
  for (const p of rates) {
    let one = 0,
      tie = 0,
      wrong = 0,
      wrongLesson = 0,
      unnamed = 0;
    for (let i = 0; i < runs; i++) {
      const { m, answers } = defined(visible[Math.floor(random() * visible.length)]);
      const r = read(noisy(answers, p));
      const ids = idsOf(r);
      if (!ids.length) unnamed++;
      else if (ids.includes(m.id)) {
        if (ids.length === 1) one++;
        else tie++;
      } else {
        wrong++;
        if (!ids.some((id) => method(id).lesson === m.lesson)) wrongLesson++;
      }
    }
    known[p] = {
      one: one / runs,
      tie: tie / runs,
      wrong: wrong / runs,
      wrongLesson: wrongLesson / runs,
      unnamed: unnamed / runs,
    };
  }
  const list: string[] = [];
  let otherLesson = 0;
  for (const { m, answers } of visible) {
    const r = read(answers, [m.id]);
    if (r.fits.length) {
      list.push(mapping(m.id, r));
      if (!idsOf(r).some((id) => method(id).lesson === m.lesson)) otherLesson++;
    }
  }
  const outsiders: string[] = [];
  let tested = 0;
  for (const m of strangers) {
    const answers = sums.map((s) => answerOf(m.rules, s));
    if (answers.every((a, i) => a === right[i])) continue;
    tested++;
    const r = read(answers);
    if (r.fits.length) outsiders.push(mapping(m.id, r));
  }
  const mix = { exact: 0, part: 0, lesson: 0, other: 0, unnamed: 0, all: 0 };
  for (const [n, row] of observations) {
    const ids = row.filter((id) => methods.some((m) => m.id === id));
    if (!ids.length) continue;
    mix.all += n;
    const rules = rulesFor(ids);
    const r = read(sums.map((s) => answerOf(rules, s)));
    const found = idsOf(r);
    if (!found.length) mix.unnamed += n;
    else if (r.fits.length === 1 && found.length === ids.length && ids.every((i) => found.includes(i)))
      mix.exact += n;
    else if (found.some((i) => ids.includes(i))) mix.part += n;
    else if (found.some((i) => ids.some((j) => method(i).lesson === method(j).lesson))) mix.lesson += n;
    else mix.other += n;
  }
  return {
    digits,
    sums: sums.length,
    version,
    canShow: visible.length,
    correct,
    known,
    leaveOneOut: { tested: visible.length, named: list.length, otherLesson, list },
    strangers: { tested, named: outsiders.length, list: outsiders },
    mix1982: mix,
  };
}
