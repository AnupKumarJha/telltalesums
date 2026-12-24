import { readFileSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { defined } from '../core/defined.ts';
import {
  byCode,
  designSheet,
  fromCsv,
  lessons,
  method,
  methods,
  ProblemError,
  parseSums,
  readClass,
  rightAnswer,
  sampleBook,
  sheetPower,
  sheets,
  sumText,
  tapsNeeded,
  work,
} from '../core/index.ts';
import { measure, rulesTrial } from '../measure/accuracy.ts';
import { games } from '../measure/game.ts';
import { cells } from '../measure/table.ts';

const hi = process.argv.some(
  (arg, i) => arg === '--lang=hi' || (arg === '--lang' && process.argv[i + 1] === 'hi'),
);
const t = (a: string, b: string) => (hi ? b : a);
const help = `Telltale Sums — ${t('Read written subtraction answers', 'घटाव के लिखे हुए उत्तर पढ़िए')}
telltalesums sheet --digits 3 --count 10 [--version B] [--power]
telltalesums design --digits 3 --count 10 --seed 7
telltalesums power "106-6,973-70,635-28,222-80,711-399"
telltalesums work 403-158 --method across-zero
telltalesums read answers.csv --sheet 3-10-A [--way equal-additions]
telltalesums methods [--lesson neighbour-is-zero]
telltalesums check [--runs 3000] [--rules | --game]
--lang en|hi  --json`;
function usage(): never {
  throw new SyntaxError(help);
}
function args() {
  try {
    return parseArgs({
      allowPositionals: true,
      options: {
        help: { type: 'boolean', short: 'h' },
        power: { type: 'boolean' },
        json: { type: 'boolean' },
        rules: { type: 'boolean' },
        game: { type: 'boolean' },
        digits: { type: 'string' },
        count: { type: 'string' },
        version: { type: 'string' },
        seed: { type: 'string' },
        lang: { type: 'string' },
        sheet: { type: 'string' },
        way: { type: 'string' },
        method: { type: 'string' },
        lesson: { type: 'string' },
        runs: { type: 'string' },
      },
    });
  } catch {
    return usage();
  }
}
function main() {
  const {
    positionals: [cmd, arg = '', ...rest],
    values: v,
  } = args();
  if (v.help || !cmd) {
    console.log(help);
    return;
  }
  if (
    rest.length ||
    Boolean(arg) !== ['read', 'work', 'power'].includes(cmd) ||
    (v.lang && !['hi', 'en'].includes(v.lang))
  )
    usage();
  const lang = hi ? 'hi' : 'en';
  const way = v.way ?? 'regrouping';
  if (way !== 'regrouping' && way !== 'equal-additions') usage();
  const show = (data: unknown, text: string) => console.log(v.json ? JSON.stringify(data, null, 1) : text);
  const code = [v.digits ?? 3, v.count ?? 10, v.version ?? 'A'].join('-');
  if (cmd === 'sheet' || cmd === 'power') {
    const s = cmd === 'sheet' ? byCode(code) : null;
    const sums = s?.sums ?? parseSums(arg);
    const power = v.power || !s ? sheetPower(sums, way) : undefined;
    show(
      { ...s, sums, power },
      [
        s?.code,
        sums.map(sumText).join('  '),
        power &&
          `${power.toldApart}/${power.behaviours} ${t('distinct trails', 'अलग तरीके')}\n${t('Hidden', 'नहीं दिखते')}  ${power.cannotShow.join(', ')}\n${t('Look alike', 'एक जैसे')}  ${power.lookAlike.map((g) => g.join(' = ')).join(' | ')}`,
      ]
        .filter(Boolean)
        .join('\n'),
    );
  } else if (cmd === 'design') {
    const seed = Number(v.seed ?? 7);
    if (!Number.isSafeInteger(seed)) usage();
    const { digits, count } = byCode(code);
    const r = designSheet({ digits, count, seed });
    show(r, `A  ${r.a.map(sumText).join(' ')}\nB  ${r.b.map(sumText).join(' ')}`);
  } else if (cmd === 'work') {
    const sum = defined(parseSums(arg, true)[0]);
    const r = work(v.method ? method(v.method).rules : {}, sum, way);
    const w = String(sum[0]).length * 2 + 2;
    const grid = (n: number | string) => String(n).split('').join(' ').padStart(w);
    const lines = [
      grid(sum[0]),
      `-${grid(sum[1]).slice(1)}`,
      '-'.repeat(w),
      `${grid(r.answer)}    ${t('Right answer', 'सही उत्तर')} ${rightAnswer(sum)}`,
    ];
    for (const s of r.steps) {
      const pos = t('ones tens hundreds thousands ten-thousands', 'इकाई दहाई सैकड़ा हज़ार दस-हज़ार').split(' ')[
        s.column
      ];
      lines.push(
        `${pos}  ${s.top} − ${s.bottom ?? '·'}   ${s.changes.map((c) => `${c.from}→${c.to}`).join(' ')}   ${s.used} − ${s.bottom ?? 0}  →  ${s.stopped ? t('stop', 'रुकिए') : s.wrote || '–'}`,
      );
    }
    show(r, lines.join('\n'));
  } else if (cmd === 'methods') {
    const list = methods.filter((m) => !v.lesson || m.lesson === v.lesson);
    if (!list.length) usage();
    show(list, list.map((m) => `${m.id}  ${m.words[lang]}`).join('\n'));
  } else if (cmd === 'read') {
    if (!v.sheet) usage();
    const b = fromCsv(readFileSync(arg, 'utf8'), byCode(v.sheet), way);
    const r = readClass(b);
    const lines = [
      `${b.children.length} ${t('children', 'बच्चे')}, ${b.sums.length} ${t('sums', 'सवाल')}, ${b.code}`,
    ];
    for (const g of r.groups)
      lines.push(
        `${defined(lessons.find((l) => l.id === g.lesson))[lang].title.padEnd(48)} ${g.children.join(' ')}`,
      );
    for (const [label, rows] of [
      [t('All right', 'सब सही'), r.allRight],
      [t('Right where answered, some left empty', 'जो किए वे सही, कुछ ख़ाली छोड़े'), r.unfinished],
      [t('Slips', 'चूक'), r.slips],
      [t('No clear pattern', 'कोई साफ़ तरीका नहीं'), r.noPattern],
      [t('Not enough answers', 'उत्तर कम हैं'), r.notEnough],
      [t('Absent', 'अनुपस्थित'), r.absent],
    ] as const)
      if (rows.length) lines.push(`${label}  ${rows.join(' ')}`);
    r.readings.forEach((x, i) => {
      if (!x.fits.length) return;
      lines.push(
        '',
        t('Roll', 'क्रमांक') +
          ' ' +
          (i + 1) +
          '  ' +
          t('These answers fit', 'ये उत्तर इस तरीके से मेल खाते हैं') +
          ' ' +
          x.fits
            .map((f) => f.methods.map((id) => method(id).words[lang]).join(' + '))
            .join(t(' or ', ' या ')),
      );
      const f = defined(x.fits[0]);
      lines.push(
        `${f.hits}/${f.shows} ${t('where the method shows', 'जहाँ तरीका दिखता है')}, ${f.hits}/${x.wrong} ${t('wrong answers', 'ग़लत उत्तर')}`,
        t('Sum        Right    Wrote    First method', 'सवाल       सही       लिखा       पहला तरीका'),
      );
      for (const e of x.evidence)
        lines.push(
          sumText(e.sum).padEnd(11) + e.right.padEnd(9) + (e.wrote ?? '–').padEnd(9) + (e.expected || '–'),
        );
    });
    lines.push(
      t(
        'Methods change. Check the notebook before teaching. Do not grade or rank.',
        'तरीके बदलते हैं। पहले कॉपी देखिए। इससे अंक या स्थान न दें।',
      ),
    );
    show(r, lines.join('\n'));
  } else if (cmd === 'check') {
    const runs = Number(v.runs ?? 3000);
    if (!Number.isInteger(runs) || runs < 1 || runs > 100000) usage();
    if (!v.json) console.log(t('Simulated children are not real children.', 'बनाए हुए बच्चे असली बच्चे नहीं होते।'));
    if (v.rules) {
      const data = sheets.map(rulesTrial);
      show(
        data,
        [
          '  >1/2   2/3   3/4',
          ...data.map((x) => [x.code, x.half, x.thirds, x.quarters, '/', x.tested].join('  ')),
        ].join('\n'),
      );
    } else if (v.game) {
      const data = { ...games(), taps: tapsNeeded(sampleBook()) };
      show(data, JSON.stringify(data, null, 2));
    } else {
      const data = sheets.map((s) => measure(s, runs));
      show(
        data,
        [
          t(
            'Sheet | Visible | Correct named | Known 0%, 10%, 20% | Removed | Strangers | 1982 mix',
            'पर्चा | दिखे | सही पर तरीका | ज्ञात 0%, 10%, 20% | हटाए | अनजान | 1982',
          ),
          ...data.map((r) => cells(r).join(' | ')),
        ].join('\n'),
      );
    }
  } else usage();
}
try {
  main();
} catch (e) {
  process.exitCode = e instanceof SyntaxError ? 2 : 1;
  console.error(
    e instanceof ProblemError
      ? e.problem.words[hi ? 'hi' : 'en']
      : e instanceof SyntaxError
        ? help
        : t(
            'Check the file path, input and seed. Use --help for examples.',
            'फ़ाइल का पता, सवाल और बीज जाँचिए। उदाहरण के लिए --help लिखिए।',
          ),
  );
}
