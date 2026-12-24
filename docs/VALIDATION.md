# What the evidence can tell a teacher

Run `npm ci && npm run verify` on Node 24. [Proof](../src/proof/checks.ts), the website and the tests use identical comparisons. Each expected value is fixed separately from its calculation. Comparison is exact, including a blank answer. A different unexpected result on a known disagreement is a failure.

## Published work

`npm run proof` compares 246 published answers and 40 further checks. For the first count we include 78 catalogue examples, 111 additional glossary examples, 26 distinct BBN answers, 26 body examples and five Indian examples. The further checks include four row readings. See [sources and checksums](../data/SOURCES.md).

| Group                     | Match | Differ |
| ------------------------- | ----: | -----: |
| VanLehn 1985              |    78 |      0 |
| VanLehn 1982              |   105 |      6 |
| Brown, Burton et al. 1977 |    25 |      1 |
| Published work, 1982      |    27 |      3 |
| Indian examples           |     4 |      1 |
| Claims and counts         |     3 |      3 |
| Sheets and predictions    |    24 |      0 |
| Arithmetic and seals      |     6 |      0 |
| Total (286)               |   272 |     14 |

The rows carry the names `npm run proof` prints. “VanLehn 1982” is the glossary, pp. 36–42. “Published work, 1982” is the examples and whole rows from the body of the same report.

Of the 1985 examples, 77 are clear. One has a broken 1 in 313 − 128 = 175. The scans confirm 354 − 159 = 215 and 343 − 28 = 215 (pp. 39 and 41). The correct result 345 − 120 = 225 cannot establish a wrong procedure. The blank page on p. 35 is never a candidate. BBN lists two causes for 14222. We count the number once. These examples informed the rules, so agreement checks implementation, not accuracy on unseen pupils.

### Every disagreement

- [VanLehn 1982](https://files.eric.ed.gov/fulltext/ED245880.pdf), pp. 36–42. Printed and computed values respectively are 308 and 408 for 802 − 304, 3778 and 3998 for 4013 − 995, 127 and 128 for 834 − 796, 308 and 208 for 305 − 107, 411 and 41 for 73 − 24, 39 and 35 for 30 − 4. Our reading of the printed rules disagrees. Misprints are possible.
- [Brown, Burton et al.](https://archive.org/details/DTIC_ADA043271), p. 108. Reading 9 as 6 yields 8778 rather than the printed 8748.
- VanLehn p. 2. Combining the two described methods gives 178 and 691 where the page gives 78 and 591. The pair occurs once. Our rule declines the row because it considers pairs seen at least twice.
- [Tiwari, p. 110](https://ejournals.ncert.gov.in/index.php/pp/article/download/5336/5084/9861). Placing 342 one place left gives 5637 − 3420 = 2217. With aligned columns it is 5295. Placement is outside the catalogue.
- VanLehn p. 12 prints the study test and says every method misses at least two of its problems. Here skipping zero over zero and skipping zero over a blank each show on one. The count of three right answers for taking the smaller digit from the larger is from p. 18 and is said of “form 2”, a test of 19 problems (Figure 1, p. 19). The test we transcribed from p. 12 has 20 and may be another form. It also has exactly three sums without borrowing, which is what the check counts. Appendices 2 and 3 disagree on whether writing zero instead of borrowing appeared alone. The 1985 table supports Appendix 2.
- [Independent implementation](../research/second-engine/freeze.py). Of 2580 answers from 43 methods on 60 sums, 2573 agree. On six, Python lowers zero over an empty place to −1. On 143 − 8 Python also applies a zero-writing rule over an empty place. Our engine keeps zero and requires a bottom digit for that rule. This small seeded comparison includes a deliberately chosen blank-place case.

### Where the reading rule departs from the report

VanLehn 1982, p. 15, rule 3, puts a pupil in the slips category only with at least 90% of the problems right. Here one wrong answer among four or more attempts always reads as “looks like slips”, even below 90%: one wrong of four is 75% right. From two wrong answers on, the 90% line holds (10 attempts allow one, 20 allow two). We kept the departure on purpose. One wrong answer cannot be evidence for a method, and “no clear pattern” would ask the teacher to interview a child about a single slip. The proof check `v82-slips-90` covers the nine-of-ten case only. The short case is pinned in `tests/thresholds.test.ts`.

The check `one-wrong-never-named` takes a fully right row on each of the 22 sheets and replaces one answer by each wrong answer that any of the 85 methods gives for that sum: 3,899 rows, none of which may be named. It fails if a single matching answer is ever enough.

A row that is right wherever it was answered but has empty places is reported as “right where answered, some left empty”, never as “all right”. The report says nothing about this case.

## Separation

How many distinct answer trails are there, including the correct one? The test compares every pair directly. Identical trails cannot be separated. Distinct trails may still give too little evidence for a reading.

| Digits × length |   A |   B |
| --------------- | --: | --: |
| 2 × 8           |  34 |  34 |
| 2 × 10          |  35 |  34 |
| 2 × 12          |  35 |  35 |
| 3 × 8           |  75 |  75 |
| 3 × 10          |  75 |  75 |
| 3 × 12          |  76 |  76 |
| 3 × 15          |  77 |  77 |
| 4 × 8           |  84 |  84 |
| 4 × 10          |  86 |  86 |
| 4 × 12          |  86 |  86 |
| 4 × 15          |  86 |  86 |

## Simulations

Simulated children are not real children. Run `node bin/cli.js check --json` for raw proportions and every mistaken name. Seed 20261224 restarts on each sheet. Each random cell uses 3,000 trials. Values are percentages rounded to one decimal unless counts are given. A displayed 0.0 can hide one case. Fully correct work received zero names in every run by construction, so no proof check counts it.

- Correct shows a method proposed at 0, 5, 10 and 20% slips. Slips perturb a correct digit, transpose adjacent digits, skip a reduction or reverse a difference. A replacement can coincide with the original.
- Known draws uniformly from methods visible here. At zero slips read unique / tie / unnamed. At 10% read right including ties / wrong / unnamed. At 20% read right including ties / wrong.
- Removed tests each visible method once after excluding it and every pair containing it. Parentheses count names from other lessons. Strangers tests the visible subset of 27 unobserved glossary methods.
- Mix replays 415 historical tests with at least one available method. Modifiers are ignored. Read exact / partial / right lesson / other / unnamed. These are simulated answers to new questions.

| Sheet  | Visible | Correct               | Known 0            | Known 10          | Known 20   | Removed   | Strangers | Mix                            |
| ------ | ------- | --------------------- | ------------------ | ----------------- | ---------- | --------- | --------- | ------------------------------ |
| 2-8-A  | 36      | 0.0 / 0.1 / 0.1 / 0.3 | 68.6 / 17.5 / 13.8 | 59.4 / 0.1 / 40.5 | 36.2 / 0.5 | 8/36 (0)  | 1/13      | 36.6 / 16.4 / 0.2 / 0.0 / 46.7 |
| 2-8-B  | 36      | 0.0 / 0.1 / 0.0 / 0.3 | 65.9 / 17.5 / 16.6 | 58.8 / 0.0 / 41.2 | 35.8 / 0.3 | 8/36 (0)  | 1/13      | 36.4 / 16.1 / 0.2 / 0.0 / 47.2 |
| 2-10-A | 37      | 0.0 / 0.0 / 0.1 / 0.2 | 75.9 / 16.2 / 7.9  | 57.1 / 0.1 / 42.8 | 33.8 / 0.2 | 6/37 (0)  | 0/15      | 37.1 / 16.9 / 0.2 / 0.0 / 45.8 |
| 2-10-B | 36      | 0.0 / 0.0 / 0.1 / 0.3 | 75.4 / 16.9 / 7.7  | 57.9 / 0.0 / 42.1 | 34.0 / 0.1 | 6/36 (0)  | 0/14      | 36.9 / 16.6 / 0.2 / 0.0 / 46.3 |
| 2-12-A | 37      | 0.0 / 0.0 / 0.0 / 0.0 | 76.9 / 14.9 / 8.3  | 64.4 / 0.1 / 35.5 | 36.1 / 0.1 | 8/37 (0)  | 0/15      | 37.1 / 17.1 / 0.5 / 0.0 / 45.3 |
| 2-12-B | 37      | 0.0 / 0.0 / 0.0 / 0.0 | 74.0 / 14.9 / 11.1 | 62.9 / 0.1 / 37.1 | 35.1 / 0.1 | 8/37 (0)  | 0/14      | 36.9 / 16.9 / 0.5 / 0.0 / 45.8 |
| 3-8-A  | 80      | 0.0 / 0.1 / 0.1 / 0.3 | 65.6 / 11.3 / 23.2 | 52.4 / 0.3 / 47.3 | 31.9 / 0.4 | 8/80 (1)  | 0/26      | 59.5 / 16.4 / 2.9 / 0.0 / 21.2 |
| 3-8-B  | 80      | 0.0 / 0.1 / 0.1 / 0.3 | 65.6 / 11.3 / 23.2 | 52.2 / 0.5 / 47.4 | 31.5 / 0.6 | 8/80 (1)  | 0/25      | 59.5 / 16.4 / 2.9 / 0.0 / 21.2 |
| 3-10-A | 80      | 0.0 / 0.0 / 0.0 / 0.3 | 82.3 / 9.4 / 8.3   | 62.6 / 0.2 / 37.2 | 36.8 / 0.1 | 11/80 (2) | 2/26      | 62.9 / 17.8 / 1.2 / 0.0 / 18.1 |
| 3-10-B | 80      | 0.0 / 0.0 / 0.1 / 0.3 | 80.9 / 9.4 / 9.8   | 62.5 / 0.3 / 37.3 | 37.0 / 0.2 | 11/80 (2) | 1/25      | 61.2 / 19.3 / 1.2 / 0.0 / 18.3 |
| 3-12-A | 80      | 0.0 / 0.0 / 0.2 / 0.1 | 87.1 / 9.4 / 3.5   | 63.4 / 0.2 / 36.4 | 32.4 / 0.3 | 12/80 (2) | 1/26      | 69.6 / 10.6 / 3.1 / 0.0 / 16.6 |
| 3-12-B | 80      | 0.0 / 0.0 / 0.2 / 0.2 | 85.9 / 9.4 / 4.8   | 63.4 / 0.3 / 36.3 | 33.0 / 0.5 | 14/80 (2) | 1/26      | 69.4 / 10.8 / 3.1 / 0.0 / 16.6 |
| 3-15-A | 80      | 0.0 / 0.0 / 0.1 / 0.0 | 86.8 / 9.1 / 4.1   | 65.6 / 0.0 / 34.3 | 31.1 / 0.1 | 10/80 (1) | 0/25      | 69.9 / 13.0 / 1.2 / 0.0 / 15.9 |
| 3-15-B | 80      | 0.0 / 0.0 / 0.1 / 0.1 | 86.8 / 9.1 / 4.1   | 64.9 / 0.0 / 35.0 | 31.1 / 0.1 | 8/80 (1)  | 0/26      | 69.9 / 13.3 / 1.2 / 0.0 / 15.7 |
| 4-8-A  | 85      | 0.0 / 0.0 / 0.0 / 0.0 | 76.2 / 5.5 / 18.3  | 56.1 / 0.1 / 43.8 | 35.9 / 0.2 | 4/85 (0)  | 0/25      | 66.3 / 10.1 / 0.7 / 0.2 / 22.7 |
| 4-8-B  | 85      | 0.0 / 0.0 / 0.0 / 0.0 | 76.2 / 5.5 / 18.3  | 55.6 / 0.1 / 44.3 | 35.6 / 0.2 | 4/85 (0)  | 0/25      | 66.3 / 10.1 / 0.7 / 0.2 / 22.7 |
| 4-10-A | 85      | 0.0 / 0.0 / 0.0 / 0.2 | 95.1 / 0.0 / 4.9   | 63.5 / 0.1 / 36.4 | 36.0 / 0.1 | 6/85 (0)  | 0/25      | 75.7 / 5.5 / 0.7 / 0.0 / 18.1  |
| 4-10-B | 85      | 0.0 / 0.0 / 0.0 / 0.2 | 92.7 / 0.0 / 7.3   | 61.9 / 0.1 / 38.1 | 35.1 / 0.1 | 6/85 (0)  | 0/25      | 75.2 / 5.5 / 0.7 / 0.0 / 18.6  |
| 4-12-A | 85      | 0.0 / 0.0 / 0.0 / 0.0 | 95.1 / 0.0 / 4.9   | 66.3 / 0.0 / 33.7 | 33.9 / 0.1 | 8/85 (0)  | 1/25      | 77.8 / 4.1 / 0.7 / 0.0 / 17.3  |
| 4-12-B | 85      | 0.0 / 0.0 / 0.0 / 0.0 | 95.1 / 0.0 / 4.9   | 65.5 / 0.0 / 34.5 | 33.6 / 0.1 | 8/85 (0)  | 1/25      | 77.8 / 4.1 / 0.7 / 0.0 / 17.3  |
| 4-15-A | 85      | 0.0 / 0.0 / 0.0 / 0.0 | 100.0 / 0.0 / 0.0  | 69.3 / 0.0 / 30.7 | 34.5 / 0.0 | 4/85 (2)  | 1/26      | 78.6 / 4.1 / 0.7 / 0.0 / 16.6  |
| 4-15-B | 85      | 0.0 / 0.0 / 0.0 / 0.0 | 100.0 / 0.0 / 0.0  | 68.0 / 0.0 / 32.0 | 34.0 / 0.0 | 4/85 (2)  | 1/25      | 78.6 / 4.1 / 1.0 / 0.0 / 16.4  |

The prototype wrote signed digits in the middle of an answer on 2000 − 149 and 4000 − 539 for two methods. We stop at an impossible column. Here are the original affected rows for comparison in the same order. No published target was adjusted.

| Sheet | Visible | Correct               | Known 0           | Known 10          | Known 20   | Removed  | Strangers | Mix                            |
| ----- | ------- | --------------------- | ----------------- | ----------------- | ---------- | -------- | --------- | ------------------------------ |
| 4-8-A | 85      | 0.0 / 0.0 / 0.0 / 0.0 | 76.2 / 5.5 / 18.3 | 56.5 / 0.1 / 43.4 | 36.4 / 0.2 | 4/85 (0) | 0/25      | 66.3 / 10.4 / 0.7 / 0.2 / 22.4 |
| 4-8-B | 85      | 0.0 / 0.0 / 0.0 / 0.0 | 76.2 / 5.5 / 18.3 | 56.0 / 0.1 / 43.9 | 36.0 / 0.2 | 4/85 (0) | 0/25      | 66.3 / 10.4 / 0.7 / 0.2 / 22.4 |

Simulated children are not real children. At one slip in ten, about a third to half of known methods went unnamed. At one in five it was about two thirds. Two-digit papers miss nearly half the historical mix. On 3-10-A, 11 of 80 removed methods got another name, nine within the same lesson. Some are identical trails.

The choice among 12 seeds kept candidates within one of the largest separation count across both papers, then preferred fewer names under removal and fewer single-question differences. This favours optimistic removal results. Strangers were excluded from sheet selection, but their results were visible during threshold choice. There is no blind evaluation on real classes.

### Sensitivity to the reading threshold

Simulated children are not real children. `node bin/cli.js check --rules` counts mistaken names after removal on final papers. The half threshold is inspired by the weaker published conditions (VanLehn 1982 pp. 15–16). The rest of our guards stay fixed.

| Paper  | More than half | Two thirds | Three quarters | Tested |
| ------ | -------------: | ---------: | -------------: | -----: |
| 3-10-A |             36 |         29 |             11 |     80 |
| 4-10-A |             25 |         19 |              6 |     85 |
| 4-15-A |             37 |         14 |              4 |     85 |

### Prediction and comparison

Simulated children are not real children. `node bin/cli.js check --game` gives these eight-turn runs.

- All 280 predictions matched for 85 known methods. For 17 methods no flap appeared.
- Weighted by the 1982 frequencies plus one per method, about 25% saw a prediction by turn three, 52% by four and 82% by six.
- For 27 strangers, 13 of 18 matched.
- Removing each method in turn, 99 of 114 matched.
- In 500 trials with random nearby answers there were no predictions.

[Malrule-Diagnose, evaluation §2](https://github.com/chinghar/Malrule-Diagnose/blob/main/EVALUATION.md) deserves credit for reporting a 50.5% false alarm rate (95% interval 43.6–57.4, n = 200) on simulated fully correct subtraction with five observations before a fix. Here it was 0 of 3,000 per paper and at most 0.3% rounded with 20% slips. Their noise and shorter tests differ from these 8–15 selected sums. These experiments cannot establish superiority. Simulated children are not real children.
