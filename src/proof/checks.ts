import { defined } from '../core/defined.ts';
import {
  answerOf,
  byCode,
  fifth,
  method,
  methods,
  observations,
  opening,
  predictNext,
  readerFor,
  rightAnswer,
  type Sum,
  sha256,
  sheetPower,
  sheets,
} from '../core/index.ts';
import { rng } from '../core/pool.ts';
import { play } from '../measure/game.ts';
import { bbn, body, catalogueChecks, indian, v82 } from './answers.ts';
import type { Check, Group, Source } from './harness.ts';
import { vectors } from './reference.ts';

const repo = 'https://github.com/AnupKumarJha/telltalesums/blob/main/';
const local = (where: string): Source => ({ title: 'Telltale Sums', url: repo + where, where });
const test: Sum[] = [
  [647, 45],
  [885, 205],
  [83, 44],
  [8305, 3],
  [50, 23],
  [562, 3],
  [742, 136],
  [106, 70],
  [716, 598],
  [1564, 887],
  [6591, 2697],
  [311, 214],
  [1813, 215],
  [102, 39],
  [9007, 6880],
  [4015, 607],
  [702, 108],
  [2006, 42],
  [10012, 214],
  [8001, 43],
];
function countDifferences() {
  return methods.filter((m) => {
    const seen = m.sources.find((s) => s.report === 'vanlehn-1982')?.seen;
    if (!seen) return false;
    let alone = 0,
      withOthers = 0;
    for (const [n, ids] of observations)
      if (ids.includes(m.id)) {
        if (ids.length === 1) alone += n;
        else withOthers += n;
      }
    return seen.alone !== alone || seen.withOthers !== withOthers;
  }).length;
}
function agreements() {
  let n = 0;
  for (const [id, answers] of Object.entries(vectors.answers)) {
    const rules = method(id).rules;
    vectors.sums.forEach(([a, b], i) => {
      if (answerOf(rules, [defined(a), defined(b)]) === String(answers[i] ?? '')) n++;
    });
  }
  return n;
}
const claims: Check[] = [
  {
    id: 'v82-test-apart',
    claim: 'The published test separates all 85 methods.',
    hi: 'रिपोर्ट का पर्चा सभी 85 तरीके अलग करता है।',
    source: v82(12),
    expected: 85,
    run: () => new Set(methods.map((m) => test.map((s) => answerOf(m.rules, s)).join('|'))).size,
  },
  {
    id: 'v82-test-sfl',
    claim: 'Taking the smaller digit from the larger gives three right answers.',
    hi: 'बड़े अंक में से छोटा घटाने पर तीन सही उत्तर आते हैं।',
    source: v82('18; Figure 1, p. 19'),
    expected: 3,
    run: () => test.filter((s) => answerOf(method('smaller-from-larger').rules, s) === rightAnswer(s)).length,
  },
  {
    id: 'v82-test-two',
    claim: 'No method misses fewer than two sums.',
    hi: 'हर तरीका कम से कम दो सवालों में दिखता है।',
    source: v82(12),
    expected: 0,
    divergent: 2,
    knownDifference: 'Skipping a zero over zero and skipping a zero over a blank each show once.',
    reasonHi: 'नीचे शून्य या ख़ाली जगह होने पर ऊपर का शून्य छोड़ने के दो तरीके एक-एक बार दिखे।',
    run: () =>
      methods.filter((m) => test.filter((s) => answerOf(m.rules, s) !== rightAnswer(s)).length < 2).length,
  },
  {
    id: 'v82-counts',
    claim: 'The two published count tables agree for every method.',
    hi: 'दोनों तालिकाओं में हर तरीके की गिनती बराबर है।',
    source: v82('43–49, App. 2–3'),
    expected: 0,
    divergent: 1,
    knownDifference:
      'Writing zero instead of borrowing appears alone in Appendix 2 and paired in Appendix 3. The 1985 count agrees with Appendix 2.',
    reasonHi: 'उधार की जगह शून्य लिखना परिशिष्ट 2 और 1985 में अकेला है। परिशिष्ट 3 में दूसरे तरीके के साथ है।',
    run: countDifferences,
  },
  {
    id: 'v82-slips-90',
    claim: 'One unexplained miss in ten looks like a slip.',
    hi: 'दस में एक बेमेल उत्तर चूक लगता है।',
    source: v82(15),
    expected: 'slips',
    run: () => {
      const s = test.slice(0, 10);
      return readerFor(s).read(s.map((q, i) => (i ? rightAnswer(q) : '999999'))).verdict;
    },
  },
  {
    id: 'second-engine',
    claim: 'Both programs agree on 43 methods across 60 sums.',
    hi: 'दोनों प्रोग्राम 60 सवालों पर 43 तरीकों में एक ही उत्तर देते हैं।',
    source: local('research/second-engine/freeze.py'),
    expected: 2580,
    divergent: 2573,
    knownDifference:
      'Python subtracts one from zero over a blank (six cases) and writes zero after lending over a blank (one case). Here zero stays zero and a missing lower digit is skipped by that rule.',
    reasonHi: 'नीचे ख़ाली होने पर दूसरे प्रोग्राम ने छह बार शून्य से एक घटाया और एक बार उधार देने के बाद शून्य लिखा।',
    run: agreements,
  },
];
const power: Record<string, number[]> = {
  '2-8': [34, 34],
  '2-10': [35, 34],
  '2-12': [35, 35],
  '3-8': [75, 75],
  '3-10': [75, 75],
  '3-12': [76, 76],
  '3-15': [77, 77],
  '4-8': [84, 84],
  '4-10': [86, 86],
  '4-12': [86, 86],
  '4-15': [86, 86],
};
const sheetChecks: Check[] = Object.entries(power).flatMap(([size, counts]) =>
  counts.map((expected, i) => {
    const code = size + (i ? '-B' : '-A');
    return {
      id: `sheet-${code}-power`,
      source: local('docs/VALIDATION.md#separation'),
      claim: `Sheet ${code} produces ${expected} different trails.`,
      hi: `पर्चे ${code} पर ${expected} तरह के उत्तर मिलते हैं।`,
      expected,
      run: () => sheetPower(byCode(code).sums).toldApart,
    };
  }),
);
sheetChecks.push(
  {
    id: 'live-known',
    claim: 'No wrong prediction in eight turns per known method.',
    hi: 'हर ज्ञात तरीके के आठ सवालों में कोई अनुमान ग़लत नहीं निकला।',
    source: local('src/measure/game.ts'),
    expected: 0,
    run: () =>
      methods.reduce((n, m) => {
        const g = play(m.rules);
        return n + g.said - g.hit;
      }, 0),
  },
  {
    // Replaces 'correct-never-named', which fed only right answers and so could not fail.
    id: 'one-wrong-never-named',
    claim: 'On no sheet does one wrong answer alone get a method name, whichever method it comes from.',
    hi: 'किसी भी पर्चे पर अकेले एक ग़लत उत्तर से कोई तरीका नहीं बताया गया, चाहे वह किसी भी तरीके का हो।',
    source: local('docs/VALIDATION.md#published-work'),
    expected: 0,
    run: () => {
      let named = 0;
      for (const { sums } of sheets) {
        const read = readerFor(sums).read;
        const right = sums.map(rightAnswer);
        const tried = new Set<string>();
        for (const m of methods)
          sums.forEach((s, i) => {
            const wrote = answerOf(m.rules, s);
            if (!wrote || wrote === right[i] || tried.has(`${i} ${wrote}`)) return;
            tried.add(`${i} ${wrote}`);
            if (read(right.map((a, j) => (j === i ? wrote : a))).fits.length) named++;
          });
      }
      return named;
    },
  },
);
const arithmetic: Check[] = (['regrouping', 'equal-additions'] as const).map((way) => ({
  id: `right-${way}`,
  claim: `No difference from subtraction on 5000 sums with ${way}.`,
  hi: `5000 सवालों में ${way === 'regrouping' ? 'दहाई खोलने' : 'बराबर जोड़ने'} पर घटाव से कोई अंतर नहीं।`,
  source: local('tests/engine.test.ts'),
  expected: 0,
  run: () => {
    const rand = rng(42);
    let n = 0;
    const rules = {};
    for (let i = 0; i < 5000; i++) {
      const a = Math.floor(rand() * 100000),
        b = Math.floor(rand() * (a + 1));
      if (answerOf(rules, [a, b], way) !== String(a - b)) n++;
    }
    return n;
  },
}));
arithmetic.push({
  id: 'opening-page',
  claim: 'Exactly one method fits the opening four and gives 336 next.',
  hi: 'चारों सवालों में एक ही तरीका मिलता है और अगला उत्तर 336 आता है।',
  expected: '1/336',
  source: local('src/core/live.ts'),
  run: () =>
    [
      methods.filter((m) => opening.every((t) => answerOf(m.rules, t.sum) === t.wrote)).length,
      predictNext(opening, fifth),
    ].join('/'),
});
for (const [i, [message, expected]] of (
  [
    ['', 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855'],
    ['abc', 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad'],
    [
      'abcdbcdecdefdefgefghfghighijhijkijkljklmklmnlmnomnopnopq',
      '248d6a61d20638b8e5c026930c3e6039a33ce45964ff2167f6ecedd419db06c1',
    ],
  ] as const
).entries())
  arithmetic.push({
    id: `seal-${i}`,
    claim: `The seal agrees with the ${message.length * 8}-bit SHA-256 example.`,
    hi: `मुहर ${message.length * 8} बिट के SHA-256 उदाहरण से मेल खाती है।`,
    expected,
    source: {
      title: 'NIST',
      where: `SHA-256, ${message.length * 8} bits`,
      url: 'https://csrc.nist.gov/projects/cryptographic-standards-and-guidelines/example-values',
    },
    run: () => sha256(message),
  });
function group(id: string, title: string, about: string, checks: Check[]): Group {
  return {
    id,
    title,
    about,
    checks: checks.map((c) => ({ ...c, tolerance: 0, toleranceReason: 'Exact digits, counts or wording.' })),
  };
}
export const groups = [
  group(
    'v85',
    'VanLehn 1985',
    'The catalogue, including a blank page.',
    catalogueChecks.filter((c) => c.id.startsWith('v85')),
  ),
  group(
    'v82',
    'VanLehn 1982',
    'Additional glossary examples.',
    catalogueChecks.filter((c) => c.id.startsWith('v82')),
  ),
  group('bbn', 'Brown, Burton et al. 1977', 'One sum with many different answers.', bbn),
  group('rows', 'Published work, 1982', 'Individual sums and whole rows.', body),
  group('india', 'Indian examples', 'Examples from NCERT and CBSE.', indian),
  group('claims', 'Claims and counts', 'Published counts and an independent program.', claims),
  group(
    'sheets',
    'Sheets and predictions',
    'Distinct trails, predictions and single wrong answers.',
    sheetChecks,
  ),
  group('math', 'Arithmetic and seals', 'Both borrowing procedures, opening sums and SHA-256.', arithmetic),
];
