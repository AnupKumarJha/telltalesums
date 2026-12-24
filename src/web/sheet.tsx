import { useState } from 'preact/hooks';
import {
  type Digits,
  type Lang,
  method,
  ProblemError,
  parseSums,
  type Sum,
  sheet,
  sheetPower,
} from '../core/index.ts';
import { borrows } from '../core/pool.ts';
import { mount, NumberStyle, PrintButton, useBook, Ways } from './book.tsx';
import { Paper } from './prints.tsx';
import { Squares } from './sums.tsx';
export function Power({ sums }: { sums: Sum[] }) {
  const { way, lang, t, n } = useBook();
  const p = sheetPower(sums, way);
  const names = (ids: string[]) => ids.map((i) => n(method(i).words[lang])).join(t('　or　', '　या　'));
  return (
    <>
      <h2>{t('What this sheet can tell you', 'इस पर्चे से क्या पता चलेगा')}</h2>
      <p>
        {n(
          t(
            `${p.toldApart} of ${p.behaviours} ways of working leave different answers here, the right way included.`,
            `${p.behaviours} में से ${p.toldApart} तरीके इस पर्चे पर अलग-अलग उत्तर देते हैं। इनमें सही तरीका भी शामिल है।`,
          ),
        )}
      </p>
      {sums.every((s) => !borrows(s)) && (
        <p>
          {n(
            t(
              `These sums need no borrowing. They can show ${p.behaviours - 1 - p.cannotShow.length} methods and hide ${p.cannotShow.length}.`,
              `इनमें उधार नहीं लेना पड़ता। ${p.behaviours - 1 - p.cannotShow.length} तरीके दिख सकते हैं और ${p.cannotShow.length} छिपे रहेंगे।`,
            ),
          )}
        </p>
      )}
      {sums.every((s) => s[0] < 100) && (
        <p>
          {t(
            'With two digits there is no zero to borrow across. If the class has met three digits, use three.',
            'दो अंकों में बीच का शून्य नहीं आता। अगर बच्चे तीन अंकों के सवाल कर चुके हैं, तो तीन चुनिए।',
          )}
        </p>
      )}
      {(
        [
          [p.cannotShow.map((id) => [id]), t('ways it cannot show', 'तरीके नहीं दिखते')],
          [p.lookAlike, t('sets it cannot tell apart', 'समूह अलग नहीं दिखते')],
          [
            p.showsOnce.map((id) => [id]),
            t('ways seen just once, too little to name', 'तरीके एक ही बार दिखते हैं, जो काफ़ी नहीं है'),
          ],
        ] as const
      ).map(
        ([sets, title]) =>
          sets.length > 0 && (
            <details key={title}>
              <summary>
                {n(sets.length)} {title}
              </summary>
              <ul>
                {sets.map((ids) => (
                  <li key={ids.join()}>{names(ids)}</li>
                ))}
              </ul>
            </details>
          ),
      )}
    </>
  );
}
function Maker() {
  const { lang, w, t, n } = useBook();
  const [digits, setDigits] = useState<Digits>(3),
    [count, setCount] = useState(10);
  const [custom, own] = useState(false),
    [text, set] = useState(''),
    [language, choose] = useState<Lang>();
  const [version, select] = useState<'A' | 'B'>('A');
  const current = sheet(digits, count, version);
  let sums = current.sums,
    error = '';
  if (custom)
    try {
      sums = parseSums(text);
    } catch (e) {
      sums = [];
      if (e instanceof ProblemError) error = e.problem.words[lang];
    }
  return (
    <>
      <div class="screen">
        <h1>{w('sheet')}</h1>
        <div class="row space">
          <button type="button" aria-pressed={!custom} onClick={() => own(false)}>
            {t('Matched sheets', 'मिलते-जुलते पर्चे')}
          </button>
          <button type="button" aria-pressed={custom} onClick={() => own(true)}>
            {t('Sums you have already given', 'पहले दिए हुए सवाल')}
          </button>
        </div>
        {custom ? (
          <>
            <label>
              {t(
                'Enter 5 to 20 sums, one per line or separated by commas.',
                '5 से 20 सवाल अलग-अलग पंक्तियों में या अल्पविराम लगाकर लिखिए।',
              )}
              <br />
              <textarea
                value={text}
                placeholder="253-118, 403-158, …"
                rows={5}
                onInput={(e) => set(e.currentTarget.value)}
              />
            </label>
            <p role="status" class="trouble">
              {text.trim() && error}
            </p>
          </>
        ) : (
          <>
            <div class="row">
              {sums.slice(0, 2).map((s, i) => (
                <Squares key={s.join()} index={i + 1} ink sum={s} />
              ))}
            </div>
            <div class="row">
              <label>
                {t('Digits', 'कितने अंक')}{' '}
                <select
                  value={digits}
                  onChange={(e) => {
                    const d = Number(e.currentTarget.value) as Digits;
                    setDigits(d);
                    if (d === 2 && count === 15) setCount(12);
                  }}
                >
                  {[2, 3, 4].map((d) => (
                    <option key={d} value={d}>
                      {n(d)}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                {t('Sums', 'कितने सवाल')}{' '}
                <select value={count} onChange={(e) => setCount(+e.currentTarget.value)}>
                  {[8, 10, 12, 15].map((x) => (
                    <option key={x} disabled={digits === 2 && x === 15} value={x}>
                      {n(x)}
                    </option>
                  ))}
                </select>
              </label>
              <NumberStyle />
              <label>
                {t('Language on paper', 'पर्चे की भाषा')}{' '}
                <select value={language ?? lang} onChange={(e) => choose(e.currentTarget.value as Lang)}>
                  <option value="en">English</option>
                  <option value="hi">हिंदी</option>
                </select>
              </label>
            </div>
          </>
        )}
        <Ways />
        {!error && (
          <>
            {!custom && (
              <div class="row space">
                <PrintButton mode="A">{t('Print version A', 'पर्चा “क” छापिए')}</PrintButton>
                <PrintButton mode="B">{t('Print version B', 'पर्चा “ख” छापिए')}</PrintButton>
                <PrintButton mode="both">{t('Print both', 'दोनों छापिए')}</PrintButton>
              </div>
            )}
            <div class="row">
              {!custom && (
                <label>
                  {t('Version', 'पर्चा')}{' '}
                  <select value={version} onChange={(e) => select(e.currentTarget.value as 'A' | 'B')}>
                    <option value="A">{t('A', 'क')}</option>
                    <option value="B">{t('B', 'ख')}</option>
                  </select>
                </label>
              )}
              <a
                class="button primary"
                href={`./class#${custom ? sums.map((s) => s.join('-')).join(',') : current.code}`}
              >
                {t('Enter answers for this sheet', 'इस पर्चे के उत्तर भरिए')}
              </a>
            </div>
            <details>
              <summary>
                {t('All sums', 'सभी सवाल')} · {custom ? n(sums.length) : current.code}
              </summary>
              {n(sums.map((s) => s.join(' − ')).join('　·　'))}
            </details>
            <Power sums={sums} />
          </>
        )}
      </div>
      <div class="print">
        {!custom &&
          (['A', 'B'] as const).map((v) => (
            <Paper key={v} {...sheet(digits, count, v)} lang={language ?? lang} />
          ))}
      </div>
    </>
  );
}
mount(Maker);
