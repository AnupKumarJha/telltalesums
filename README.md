# Telltale Sums

Reads a class's wrong subtraction answers, names the method behind them, and shows who needs which five minutes tomorrow. For teachers of Classes 3 to 5.

[Site address for release](https://telltalesums.vercel.app) · Unreleased. You can run the site locally.

![Exercise book with the flap lifted. Three circled answers follow the same rule. For 621 minus 357 it predicts 336, while the right answer is 264.](docs/exercise-book.png)

## Try it in 60 seconds

**Site.** Lift the flap. Then open **Enter a class** and try the invented class. Open roll 7 in the register and see where the proposed method agrees with the paper and where it breaks down. Switch to हिंदी at any point. On a secure site or localhost the pages work offline once the first download finishes.

For your own class, print a sheet or type the sums you already gave. Choose how you teach borrowing. Check each answer against the key and enter only exceptions. Mark blanks and absences explicitly. The invented class of 35 takes 520 taps, including moving to the next roll. Yours will differ. Reproduce that count on **Proof**.

**From this checkout**, with Node 24 and npm, run these commands and open the local address printed by Vite.

```sh
npm ci
npm run verify
node bin/cli.js work 403-158 --method across-zero
npm run dev
```

The development server needs a connection to the running process. Use the built site in `dist/` for offline use.

**Command line and library after the repository is public.** Install from GitHub.

```sh
npx github:AnupKumarJha/telltalesums work 403-158 --method across-zero
npm install github:AnupKumarJha/telltalesums
```

```js
import { answerOf, method, readerFor, sheet } from 'telltalesums';

const rules = method('smaller-from-larger').rules;
const { sums } = sheet(3, 10, 'A');
const invented = sums.map((sum) => answerOf(rules, sum));
console.log(answerOf(rules, [621, 357])); // '336'
console.log(readerFor(sums).read(invented).evidence);
```

For a marked class use `node bin/cli.js read answers.csv --sheet 3-10-A --lang hi`. Start the file with `child,1,2,3,4,5,6,7,8,9,10`, or `क्रमांक` in place of `child`. Use one row per roll number, starting at 1 without gaps. Enter the written number, `ok` for correct, an empty cell for untried, or `A` in every answer cell for an absence. A child who is right wherever they answered but left sums empty is listed apart from those who got everything right. Latin and Devanagari digits both work.

## How we check it

Run `npm run proof` or open **Proof**. Both compare **246 published answers, and 40 further checks of claims, counts, sheets and arithmetic**. All comparisons are exact. A known difference has to reproduce the specific disagreement.

| Compared with published values |  Checks |   Match | Differs |  Fail |
| ------------------------------ | ------: | ------: | ------: | ----: |
| VanLehn 1985                   |      78 |      78 |       0 |     0 |
| VanLehn 1982                   |     111 |     105 |       6 |     0 |
| Brown, Burton et al. 1977      |      26 |      25 |       1 |     0 |
| Published work, 1982           |      30 |      27 |       3 |     0 |
| Indian examples                |       5 |       4 |       1 |     0 |
| Claims and counts              |       6 |       3 |       3 |     0 |
| Sheets and predictions         |      24 |      24 |       0 |     0 |
| Arithmetic and seals           |       6 |       6 |       0 |     0 |
| **Total**                      | **286** | **272** |  **14** | **0** |

Of the [78 examples from 1985](https://archive.org/details/DTIC_ADA169361), 77 are clear on the page. One has a broken printed 1 in 313 − 128 = 175. Two digits inferred in an earlier transcription are clear on pp. 39 and 41, in 354 − 159 = 215 and 343 − 28 = 215. The example 345 − 120 = 225 is correct, so it proves nothing about the method.

[Validation](docs/VALIDATION.md) explains each difference and gives the full simulations. [Sources](data/SOURCES.md) lists the records and transformations.

## Limits and misuse

Simulated children are not real children. When we removed one visible method at a time from the default sheet's candidates, 11 of 80 answer patterns received another name, including two from a different lesson. Run `node bin/cli.js check --json`. The published examples helped us write the rules. Nobody has tested whether using these sheets improves learning.

Ask the child to show the working before deciding what to teach. Never use this to rank children, assign grades or give anyone a lasting label. The answers may fit several methods or show no clear pattern. [Read the limits](docs/LIMITS.md).

The register uses roll numbers only. It stays in this browser unless you save or print a copy. Anyone who shares the device may be able to see it. Clear the class when you finish and keep teacher papers and downloads private.

[Provenance](docs/PROVENANCE.md) explains how the code and Hindi were written and what still needs human review.

## Why a whole sheet helps

For 253 − 118, taking the smaller digit from the larger gives 145. Borrowing without lowering the next digit also gives 145. In the ones column both 8 − 3 and 13 − 8 give 5. One answer cannot separate those explanations. A carefully chosen set of ten often can.

The [column engine](docs/ARCHITECTURE.md) works every sum by each candidate method. A reading needs repeated, exact wrong answers and must also explain the rest of the work. The register keeps ties visible. Each lesson comes with a question to ask and three more sums to check.

John Seely Brown and Richard Burton showed how procedures produce systematic errors. Kurt VanLehn's catalogues underpin these rules. Chandra Tiwari and CBSE supply Indian examples. [MalruleLib](https://github.com/sonkar-lab/malrulelib) and [Malrule-Diagnose](https://github.com/chinghar/Malrule-Diagnose) explore similar questions in software. No code or text from either is used here.

## What comes next

See the [roadmap](ROADMAP.md) and [public goods self-assessment](docs/DPG.md).

## Contributing

Teacher and native Hindi review would help most. [How to contribute](CONTRIBUTING.md). Use only invented examples in public reports.

## Licence and citation

[Apache-2.0](LICENSE) for code. Original data and documentation are [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The source publications retain their own terms. Cite Anup Kumar Jha, _Telltale Sums_, using [CITATION.cff](CITATION.cff).
