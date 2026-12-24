import { useState } from 'preact/hooks';
import catalogue from '../../data/catalogue.json?url';
import { answerOf, frequency, lessons, methods, ProblemError, parseSums } from '../core/index.ts';
import { mount, useBook } from './book.tsx';
import { Picture, Squares } from './sums.tsx';

function Methods() {
  const { t, w, n, lang } = useBook();
  const [query, find] = useState(''),
    [value, set] = useState(''),
    [active, open] = useState('');
  let sum: import('../core/types.ts').Sum | undefined,
    error = '';
  if (value.trim())
    try {
      sum = parseSums(value, true)[0];
    } catch (e) {
      if (e instanceof ProblemError) error = e.problem.words[lang];
    }
  const list = methods
    .filter((m) =>
      [m.id, m.words.en, m.words.hi, m.lesson].join(' ').toLowerCase().includes(query.trim().toLowerCase()),
    )
    .sort((a, b) => frequency(b) - frequency(a));
  return (
    <>
      <h1>
        {w('methods')} · {n(list.length)}
      </h1>
      <p>
        {t(
          'Try a sum with every method. Here borrowing means opening a ten from the next place.',
          'एक ही सवाल हर तरीके से देखिए। यहाँ उधार (कहीं-कहीं हासिल) का मतलब पड़ोस की दहाई खोलना है।',
        )}
      </p>
      <div class="row space">
        <label>
          {t('Search methods', 'तरीका खोजिए')}{' '}
          <input type="search" value={query} onInput={(e) => find(e.currentTarget.value)} />
        </label>
        <label>
          {t('Try a sum', 'सवाल लिखिए')}{' '}
          <input placeholder="403-158" value={value} onInput={(e) => set(e.currentTarget.value)} />
        </label>
      </div>
      <p role="status" class="trouble">
        {error}
      </p>
      <a download="catalogue.json" href={catalogue}>
        {t('Download the catalogue (JSON)', 'पूरी सूची डाउनलोड कीजिए (JSON)')}
      </a>
      {lessons.map((l) => {
        const ms = list.filter((m) => m.lesson === l.id);
        return (
          ms.length > 0 && (
            <section key={l.id}>
              <h2>{l[lang].title}</h2>
              <p>{n(l[lang].prompt)}</p>
              {ms.map((m) => {
                const q = sum ?? ([m.example.top, m.example.bottom] as const);
                const seen = m.sources[0]?.seen;
                return (
                  <details
                    key={m.id}
                    onToggle={(e) => {
                      if (e.currentTarget.open) open(m.id);
                    }}
                  >
                    <summary>
                      {n(m.words[lang])}{' '}
                      <span class="nowrap">
                        {n(q.join(' − '))} = {n(answerOf(m.rules, q) || '–')}
                      </span>
                    </summary>
                    <p>{t('Published example', 'छपा उदाहरण')}</p>
                    <div class="row space">
                      <Squares sum={[m.example.top, m.example.bottom]} answer={m.example.written} ink />
                      <div>
                        {seen && (
                          <p>
                            {n(
                              t(
                                `American children, before 1985. Seen alone in ${seen.alone} of ${seen.of} tests and with other ways in ${seen.withOthers} more.`,
                                `1985 से पहले, अमेरिका में बच्चों की ${seen.of} कॉपियों में से ${seen.alone} में अकेले और ${seen.withOthers} में दूसरे तरीकों के साथ दिखा।`,
                              ),
                            )}
                          </p>
                        )}
                        {m.sources.map((s) => (
                          <a
                            key={s.report}
                            href={
                              s.report === 'vanlehn-1985'
                                ? 'https://archive.org/details/DTIC_ADA169361'
                                : s.report === 'vanlehn-1982'
                                  ? 'https://files.eric.ed.gov/fulltext/ED245880.pdf'
                                  : 'https://archive.org/details/DTIC_ADA043271'
                            }
                          >
                            {s.report} · {t('p.', 'पृ.')}{' '}
                            {n(('examplePage' in s ? s.examplePage : undefined) ?? s.page)}{' '}
                          </a>
                        ))}
                      </div>
                    </div>
                    {active === m.id ? (
                      <Picture key={q.join()} rules={m.rules} sum={q} />
                    ) : (
                      <button type="button" onClick={() => open(m.id)}>
                        {t('Show columns', 'कॉलम देखिए')}
                      </button>
                    )}
                  </details>
                );
              })}
            </section>
          )
        );
      })}
      <h2>{t('Earlier work', 'पहले का काम')}</h2>
      <p>
        John Seely Brown, Richard Burton, Kurt VanLehn, Chandra Tiwari, CBSE.{' '}
        {t(
          'Related software, credited here without using its code or text',
          'इसी विषय पर दो और प्रोग्राम। इनके कोड या पाठ का इस्तेमाल नहीं किया गया है।',
        )}{' '}
        <a href="https://github.com/sonkar-lab/malrulelib">MalruleLib</a> ·{' '}
        <a href="https://github.com/chinghar/Malrule-Diagnose">Malrule-Diagnose</a>
      </p>
    </>
  );
}
mount(Methods);
