import { useEffect, useState } from 'preact/hooks';
import data from '../../data/accuracy.json' with { type: 'json' };
import { defined } from '../core/defined.ts';
import { sampleBook, tapsNeeded } from '../core/index.ts';
import type { measure } from '../measure/accuracy.ts';
import { cells } from '../measure/table.ts';
import { groups } from '../proof/checks.ts';
import { type Result, runAll, summarise } from '../proof/harness.ts';
import { mount, useBook } from './book.tsx';
import './proof.css';

const headings = [
  '1985 की सूची',
  '1982 की शब्दावली',
  'एक सवाल के कई उत्तर, 1977',
  'सवाल और पूरी पंक्तियाँ, 1982',
  'भारत के उदाहरण',
  'दावे और गिनती',
  'पर्चे और अनुमान',
  'घटाव और मुहर',
];
function Comparison({ result: r }: { result: Result }) {
  const { t, lang, n } = useBook(),
    c = r.check;
  const format = (value: unknown) => (value === '' ? t('blank', 'ख़ाली') : String(value ?? '–'));
  return (
    <li>
      <p>{lang === 'hi' ? n(c.hi ?? c.claim) : c.claim}</p>
      <div>
        {t('Expected', 'अपेक्षित')} <b>{format(c.expected)}</b> · {t('Computed', 'मिला')}{' '}
        <b>{format(r.actual)}</b>
      </div>
      {r.verdict !== 'match' && (
        <p>
          {r.verdict === 'differs'
            ? t(c.knownDifference ?? '', c.reasonHi ?? '')
            : t('Unexpected result. Please check this example.', 'अलग परिणाम। कृपया यह उदाहरण जाँचिए।')}
        </p>
      )}
      <a href={c.source.url}>
        {c.source.title} · {c.source.where}
      </a>
    </li>
  );
}
function Accuracy() {
  const { w, n, t } = useBook();
  const cols = t(
    'Sheet|Visible|Correct|Known 0%|Known 10%|Known 20%|Removed|Strangers|1982 mix',
    'पर्चा|दिखे|सही|ज्ञात 0%|ज्ञात 10%|ज्ञात 20%|हटाए|अनजान|1982 मिश्रण',
  ).split('|');
  return (
    <>
      <h2>{t('How often do we name the wrong method?', 'कितनी बार ग़लत तरीका बताया गया?')}</h2>
      <p>
        <b>{w('simulated')}</b>
      </p>
      <p>
        {n(
          t(
            'On 3-10-A, removing a method led to another name in 11 of 80 cases. Two pointed to a different lesson. With one slip in ten, about a third to half of known methods go unnamed. With one in five, about two thirds. Two-digit sheets miss almost half the historical mix.',
            '3-10-A में एक-एक तरीका हटाने पर 80 में से 11 बार दूसरा नाम मिला। दो में पाठ भी अलग था। दस में एक चूक हो तो लगभग एक तिहाई से आधे ज्ञात तरीके नहीं पहचाने गए। पाँच में एक चूक हो तो करीब दो तिहाई। दो अंकों के पर्चों में पुराने मिश्रण के करीब आधे तरीके छूट गए।',
          ),
        )}
      </p>
      <details>
        <summary>{t('Read the table', 'तालिका कैसे पढ़ें')}</summary>
        <p>
          {t(
            'Percentages from 3,000 runs per random setting. A rounded zero may hide one case. Correct gives false alarms at 0, 5, 10 and 20% slips. Known with no slips gives one name / tie / unnamed. With 10% slips read right including ties / wrong / unnamed. At 20% read right / wrong.',
            'हर स्थिति में 3000 बार चलाकर प्रतिशत निकाले हैं। एक मामला भी 0.0 दिख सकता है। सही में 0, 5, 10 और 20% चूक पर ग़लत अनुमान हैं। ज्ञात में बिना चूक के एक नाम / कई नाम / नाम नहीं। 10% पर सही (कई नाम सहित) / ग़लत / नाम नहीं। 20% पर सही / ग़लत।',
          )}
        </p>
        <p>
          {t(
            'Removed counts names after hiding each visible method, with other lessons in brackets. This influenced sheet selection. Strangers are visible glossary methods outside our list, seen during threshold choice. Neither is blind. The 1982 mix replays 415 historical cases. Read exact / partial / lesson / other / unnamed.',
            'हटाए में एक-एक तरीका हटाने पर दूसरे नामों की गिनती है। कोष्ठक में अलग पाठ हैं। पर्चे चुनने में यह गिनती देखी थी। अनजान तरीके सूची से बाहर के हैं। सीमा चुनते समय इनके नतीजे भी देखे थे। 1982 के 415 मामलों को दोहराया। क्रम है पूरा मेल / कुछ मेल / पाठ / अन्य / नाम नहीं।',
          )}
        </p>
      </details>
      <p class="note">
        {t(
          'Saved simulation results · scroll across for every column.',
          'पहले से निकाले नतीजे · सभी कॉलम देखने के लिए बगल में खिसकाइए।',
        )}
      </p>
      {/* biome-ignore lint/a11y/noNoninteractiveTabindex: keyboard users need horizontal table scrolling. */}
      <section class="wide" aria-label={t('Simulation results', 'नतीजे')} tabIndex={0}>
        <table>
          <thead>
            <tr>
              {cols.map((x) => (
                <th key={x}>{x}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((row) => {
              const values = cells(row as ReturnType<typeof measure>);
              return (
                <tr key={values[0]}>
                  {values.map((x, i) => (i ? <td key={cols[i]}>{n(x)}</td> : <th key="code">{x}</th>))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>
      <p>
        <a href="https://github.com/chinghar/Malrule-Diagnose/blob/main/EVALUATION.md">Malrule-Diagnose §2</a>{' '}
        {t(
          'reported 50.5% false alarms for simulated correct subtraction before a fix (200 trials, five observations). We saw 0 of 3,000 per sheet, at most 0.3% rounded with 20% slips. The noise and test lengths differ. We thank them for sharing their results.',
          'ने सुधार से पहले सही घटाव पर 50.5% ग़लत अनुमान बताए (200 बार, पाँच सवाल)। यहाँ हर पर्चे पर 3000 में 0 और 20% चूक पर अधिकतम लगभग 0.3% थे। सवालों की संख्या और चूकें अलग थीं। नतीजे साझा करने के लिए उनका धन्यवाद।',
        )}{' '}
        {w('simulated')}
      </p>
      <h2>{t('Predictions over eight sums', 'आठ सवालों में अनुमान')}</h2>
      <p>{w('simulated')}</p>
      <p>
        {n(
          t(
            'Known methods matched 280 of 280 predictions. For 17 of 85 we never predicted. Weighted by historical counts, 25%, 52% and 82% had a prediction by sums three, four and six. Strangers matched 13 of 18. Removing one method gave 99 of 114. For 500 random trials we made no prediction.',
            'ज्ञात तरीकों पर सभी 280 अनुमान मिले। 85 में से 17 पर अनुमान नहीं लगा। पुराने अनुपात से तीसरे, चौथे और छठे सवाल तक 25%, 52% और 82% में अनुमान लगा। अनजान में 18 में से 13 और एक तरीका हटाने पर 114 में से 99 मिले। 500 बार मनमाने उत्तर देने पर अनुमान नहीं लगा।',
          ),
        )}
      </p>
      <h2>{t('Where the evidence is thin', 'जहाँ जानकारी कम है')}</h2>
      <p>
        {t(
          'Most examples come from American schools before 1985. We have a few Indian examples, no classroom evaluation here and none for equal additions. Experts with notebooks set aside 59 proposed readings in 1982 (p. 16). Check the working. Hindi awaits a teacher’s review.',
          'अधिकतर उदाहरण 1985 से पहले के अमेरिकी स्कूलों के हैं। भारत के कुछ ही उदाहरण हैं। कक्षा में इस साधन की या बराबर जोड़ने के तरीके की जाँच नहीं हुई है। 1982 में कॉपियाँ देखकर विशेषज्ञों ने 59 अनुमान अलग रखे (पृ. 16)। हल देखिए। हिंदी की शिक्षक से जाँच बाक़ी है।',
        )}
      </p>
      <p>
        {w('warning')}{' '}
        <a href="https://github.com/AnupKumarJha/telltalesums/blob/main/docs/VALIDATION.md">
          {t('Full validation notes', 'जाँच का पूरा विवरण')}
        </a>
      </p>
    </>
  );
}
function Proof() {
  const { w, n, t } = useBook();
  const [results, set] = useState<Result[]>([]);
  const [progress, update] = useState(0);
  const [round, start] = useState(0);
  useEffect(() => {
    let here = true;
    let done = 0;
    delete document.documentElement.dataset.proof;
    runAll(groups, () => {
      if (here && ++done % 20 === 0) update(done);
    }).then((rows) => {
      if (!here) return;
      const { total, match, differs, error, fail: unexpected } = summarise(rows);
      const fail = unexpected + error;
      document.documentElement.dataset.proof = JSON.stringify({ total, match, differs, fail });
      set(rows);
    });
    return () => {
      here = false;
    };
  }, [round]);
  const s = summarise(results);
  const counts = (r: Result[]) => {
    const a = summarise(r);
    return n(
      t(
        `${a.total} checks · ${a.match} match · ${a.differs} differ · ${a.fail + a.error} unexpected`,
        `${a.total} जाँच · ${a.match} मेल · ${a.differs} अंतर · ${a.fail + a.error} अप्रत्याशित`,
      ),
    );
  };
  return (
    <div class="proof">
      <h1>{w('proof')}</h1>
      <p aria-live="polite">
        <b>{s.total ? counts(results) : t('Checking… ', 'जाँच जारी है… ') + n(progress)}</b>
      </p>
      <p>
        {t(
          'These checks run on this device. We compare exact digits, counts and readings. An explained difference must give the same result every time.',
          'जाँच इसी फ़ोन या कंप्यूटर पर चलती है। अंक, गिनती और तरीके हूबहू मिलाए जाते हैं। पहले से बताया अंतर भी हर बार वही आना चाहिए।',
        )}
      </p>
      <p>
        {n(
          t(
            `The invented class took ${tapsNeeded(sampleBook())} taps for 35 children. Yours will differ.`,
            `35 बच्चों की काल्पनिक कक्षा में ${tapsNeeded(sampleBook())} बार छूना पड़ा। आपकी संख्या अलग होगी।`,
          ),
        )}
      </p>
      <button
        class="space"
        type="button"
        disabled={!s.total}
        onClick={() => {
          set([]);
          update(0);
          start(round + 1);
        }}
      >
        {t('Run again', 'फिर जाँचिए')}
      </button>
      {s.total > 0 && (
        <>
          <details open>
            <summary>
              {t('Where the answers differ', 'जहाँ उत्तर अलग हैं')} ({n(s.total - s.match)})
            </summary>
            <ol>
              {results
                .filter((r) => r.verdict !== 'match')
                .map((r) => (
                  <Comparison key={r.check.id} result={r} />
                ))}
            </ol>
          </details>
          {groups.map((g, i) => {
            const list = results.filter((r) => g.checks.includes(r.check));
            return (
              <details key={g.id}>
                <summary>
                  {t(g.title, defined(headings[i]))} · {counts(list)}
                </summary>
                <ol>
                  {list.map((r) => (
                    <Comparison key={r.check.id} result={r} />
                  ))}
                </ol>
              </details>
            );
          })}
        </>
      )}
      <Accuracy />
    </div>
  );
}
mount(Proof);
