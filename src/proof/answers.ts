import { defined } from '../core/defined.ts';
import { answerOf, combine, method, type Rules, readerFor, type Sum } from '../core/index.ts';
import type { Check, Source } from './harness.ts';
import { examples, otherWords, strangers, strangerWords } from './reference.ts';
export const v82 = (page: string | number): Source => ({
  title: 'VanLehn (1982)',
  where: `p. ${page}`,
  url: 'https://files.eric.ed.gov/fulltext/ED245880.pdf',
});
export const v85 = (page: number): Source => ({
  title: 'VanLehn (1985)',
  where: `p. ${page}`,
  url: 'https://archive.org/details/DTIC_ADA169361',
});
export const india: Source = {
  title: 'Chandra Tiwari (2025)',
  where: 'p. 110',
  url: 'https://ejournals.ncert.gov.in/index.php/pp/article/download/5336/5084/9861',
};
export const cbse: Source = {
  title: 'CBSE Grade 2',
  where: 'G2.37, p. 92',
  url: 'https://cbseacademic.nic.in/fln/pdf/Numeracy%20Compendium-Grade-2(Hindi).pdf',
};
function rule(id: string): Rules {
  if (id === 'correct') return {};
  if (id === 'cannot-subtract') return { first: [{ if: '', do: 'stop' }] };
  if (id === 'ones-right') return { column: [{ if: 'less !units', do: 'writeDifference' }] };
  if (id === 's-once-then-always')
    return { ...defined(strangers.find((m) => m.id === id)).rules, finish: 'unitsOnly' };
  return strangers.find((m) => m.id === id)?.rules ?? method(id).rules;
}
function check(
  id: string,
  source: Source,
  sum: Sum,
  expected: string,
  ids: string,
  divergent?: string,
  why?: string,
  hi?: string,
  as?: string,
): Check {
  // Every check names the procedure it follows. `as` names another cause given for the printed answer.
  const name = as
    ? [defined(otherWords[as])]
    : ids.split('+').map((i) => strangerWords[i] ?? otherWords[i] ?? method(i).words);
  const expr = sum.join(' − ');
  return {
    id,
    source,
    expected,
    divergent,
    knownDifference: why,
    reasonHi: hi,
    claim: `For ${expr} the report shows ${expected || 'a blank'} for this procedure — ${name.map((m) => m.en).join(' and ')}.`,
    hi: `${expr} में ${name.map((m) => m.hi).join(' और ')}। छपा उत्तर ${expected || 'ख़ाली'}।`,
    run: () => answerOf(combine(...ids.split('+').map(rule)), id === 'b77-8748' ? [15300, 6522] : sum),
  };
}
export const catalogueChecks = examples.map(([id, a, b, expected, page, other]) => {
  const old = id.startsWith('v82');
  const key = id.slice(4).replace(/-\d+-\d+$/, '');
  // In the glossary, keep both digits in a column. The 1977 convention is different.
  if (key === 's-once-then-always')
    return {
      ...check(id, v82(page), [a, b], expected, key),
      run: () => answerOf(defined(strangers.find((m) => m.id === key)).rules, [a, b]),
    };
  return check(
    id,
    old ? v82(page) : v85(page),
    [a, b],
    expected,
    key,
    other,
    other
      ? 'Following the printed rule gives a different number. The example may have a printing mistake.'
      : undefined,
    other ? 'छपा तरीका अपनाने पर अलग उत्तर आता है। छपाई में चूक हो सकती है।' : undefined,
  );
});
const causes: Record<string, string> = {
  5778: 'correct',
  95778: 'from-one-is-nine',
  27998: 's-adds-one-instead',
  24822: 'adds',
  16888: 'no-reduce',
  15778: 'forget-over-blank',
  14822: 'adds-no-carry',
  14378: 'ones-right',
  14222: 'smaller-from-larger',
  14200: 'smaller-from-larger+zero-take-n-is-zero',
  10022: 'zero-n-and-small-large-zero',
  10000: 'zero-instead',
  8748: 'correct',
  7998: 's-from-larger',
  6888: 'reduce-only-if-bottom-smaller',
  6822: 'reduce-only-if-bottom-smaller+zero-take-n-is-n',
  5878: 'from-zero-is-nine',
  5822: 'zero-take-n-is-n',
  5800: 'zero-take-n-is-zero',
  5798: 'from-bottom-instead-of-zero',
  5788: 'zero-becomes-ten',
  5688: 'across-zero',
  5678: 's-once-then-always',
  5372: 's-smaller-from-larger-with-take',
  4822: 's-adds-takes-carry',
  4222: 'smaller-from-larger+quit-at-blank',
};
export const bbn = Object.entries(causes).map(([answer, id]) =>
  check(
    `b77-${answer}`,
    {
      title: 'Brown, Burton et al. (1977)',
      where: 'App. 4, pp. 108–109',
      url: 'https://archive.org/details/DTIC_ADA043271',
    },
    [15300, 9522],
    answer,
    id,
    answer === '8748' ? '8778' : undefined,
    answer === '8748'
      ? 'Reading 9 as 6 gives 15300 − 6522 = 8778. The printed 8748 may be a misprint.'
      : undefined,
    '9 को 6 पढ़ने पर 15300 − 6522 = 8778 होता है। छपा 8748 शायद छपाई की चूक है।',
    answer === '8748' ? 'misread-nine' : undefined,
  ),
);
export const indian = [
  check('in-2025-1', india, [2222, 1869], '1647', 'smaller-from-larger'),
  check('in-2025-2', india, [400, 163], '363', 'zero-take-n-is-n'),
  check('in-2025-3', india, [400, 163], '300', 'zero-take-n-is-zero'),
  check(
    'in-2025-4',
    india,
    [5637, 342],
    '2217',
    'correct',
    '5295',
    '342 was placed one column left, giving 5637 − 3420. Our sheets align the digits. Placement is outside what this tool names.',
    '342 एक जगह बाईं ओर लिखा गया। 5637 − 3420 का उत्तर 2217 है। पर्चे में अंक पहले से सही जगह हैं।',
    'one-place-left',
  ),
  check('in-cbse-1', cbse, [42, 27], '25', 'smaller-from-larger'),
];
const p2: Sum[] = [
  [306, 138],
  [80, 4],
  [183, 95],
  [702, 11],
  [3005, 28],
  [7002, 239],
  [34, 14],
  [251, 47],
];
const p5: Sum[] = [
  [102, 39],
  [9007, 6880],
  [4015, 607],
  [702, 108],
  [2006, 42],
  [10012, 214],
  [8001, 43],
];
const pair = 'across-zero+n-take-n-is-n';
const a = '73 2227 3408 604 2064 10898 8068'.split(' '),
  b = '3 1227 3408 504 1064 98 6068'.split(' '),
  c = '73 2227 3408 504 1064 10898 6068'.split(' '),
  two = '78 76 88 591 1087 4873 24 244'.split(' ');
function row(id: string, answers: string[], expected: string): Check {
  const many = id === 'p2';
  return {
    id: `v82-read-${id}`,
    source: v82(many ? 2 : 5),
    expected,
    claim: `The entire row (${id}) fits the published interpretation.`,
    hi: `पूरी पंक्ति (${id}) रिपोर्ट में दिए तरीके से मेल खाती है।`,
    divergent: many ? 'no-pattern' : undefined,
    knownDifference: many ? 'The pair appears once. We consider pairs seen at least twice.' : undefined,
    reasonHi: 'यह जोड़ी एक ही बार मिली। हम कम से कम दो बार मिली जोड़ियाँ देखते हैं।',
    run: () => {
      const r = readerFor(many ? p2 : p5).read(answers);
      return r.fits.length === 1
        ? r.fits.map((f) => f.methods.join('+') + (many ? '' : ` ${f.hits}/${f.shows}`)).join()
        : r.verdict;
    },
  };
}
export const body: Check[] = [
  ...p2.map((s, i) => {
    const other = i === 0 ? '178' : i === 3 ? '691' : undefined;
    return check(
      `v82-p2-${i + 1}`,
      v82(2),
      s,
      defined(two[i]),
      pair,
      other,
      other
        ? 'Jumping over zero and retaining equal digits together give a different hundreds digit.'
        : undefined,
      'शून्य को लाँघने और बराबर अंक को लिखने पर सैकड़े का अंक अलग आता है।',
    );
  }),
  ...(
    [
      [305, 48],
      [305, 48],
      [305, 117],
      [315, 117],
    ] as Sum[]
  ).map((s, i) =>
    check(
      `v82-p4-${i + 1}`,
      v82(4),
      s,
      defined(['267', '167', '98', '198'][i]),
      i ? 'across-zero' : 'stops-at-zero',
    ),
  ),
  ...[a, b].flatMap((answers, j) =>
    p5.map((s, i) =>
      check(
        `v82-p5${j ? 'b' : 'a'}-${i + 1}`,
        v82(5),
        s,
        defined(answers[i]),
        j ? 'across-zero' : 'stops-at-zero',
      ),
    ),
  ),
  row('a', a, 'stops-at-zero 6/6'),
  row('b', b, 'across-zero 6/6'),
  row('c', c, 'no-pattern'),
  row('p2', two, pair),
];
