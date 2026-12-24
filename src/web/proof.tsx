import { useEffect, useState } from 'preact/hooks';
import { defined } from '../core/defined.ts';
import { sampleBook, tapsNeeded } from '../core/index.ts';
import type { measure } from '../measure/accuracy.ts';
import { cells } from '../measure/table.ts';
import { groups } from '../proof/checks.ts';
import { type Result, runAll, summarise } from '../proof/harness.ts';
import { data, notes } from '../proof/reference.ts';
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
  const format = (value: unknown) => (value === '' ? notes.blank[lang] : String(value ?? '–'));
  return (
    <li>
      <p>{lang === 'hi' ? n(c.hi ?? c.claim) : c.claim}</p>
      <div>
        {notes.expected[lang]} <b>{format(c.expected)}</b> · {notes.computed[lang]} <b>{format(r.actual)}</b>
      </div>
      {r.verdict !== 'match' && (
        <p>{r.verdict === 'differs' ? t(c.knownDifference ?? '', c.reasonHi ?? '') : notes.failure[lang]}</p>
      )}
      <a href={c.source.url}>
        {c.source.title} · {c.source.where}
      </a>
    </li>
  );
}
function Accuracy() {
  const { w, n, lang } = useBook();
  const cols = notes.headings[lang].split('|');
  return (
    <>
      <h2>{notes.question[lang]}</h2>
      <p>
        <b>{w('simulated')}</b>
      </p>
      <p>{n(notes.limits[lang])}</p>
      <details>
        <summary>{notes.guide[lang]}</summary>
        <p>{notes.sampling[lang]}</p>
        <p>{notes.excluded[lang]}</p>
      </details>
      <p class="note">{notes.saved[lang]}</p>
      {/* biome-ignore lint/a11y/noNoninteractiveTabindex: keyboard users need horizontal table scrolling. */}
      <section class="wide" aria-label={notes.caption[lang]} tabIndex={0}>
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
        {notes.comparison[lang]} {w('simulated')}
      </p>
      <h2>{notes.predictions[lang]}</h2>
      <p>{w('simulated')}</p>
      <p>{n(notes.trials[lang])}</p>
      <h2>{notes.evidence[lang]}</h2>
      <p>{notes.history[lang]}</p>
      <p>
        {w('warning')}{' '}
        <a href="https://github.com/AnupKumarJha/telltalesums/blob/main/docs/VALIDATION.md">
          {notes.validation[lang]}
        </a>
      </p>
    </>
  );
}
function Proof() {
  const { w, n, t, lang } = useBook();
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
        <b>{s.total ? counts(results) : notes.checking[lang] + n(progress)}</b>
      </p>
      <p>{notes.instructions[lang]}</p>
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
        {notes.again[lang]}
      </button>
      {s.total > 0 && (
        <>
          <details open>
            <summary>
              {notes.different[lang]} ({n(s.total - s.match)})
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
