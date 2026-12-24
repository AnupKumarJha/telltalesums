import { useMemo, useState } from 'preact/hooks';
import { defined } from '../core/defined.ts';
import {
  answerOf,
  type Book,
  byCode,
  lessons,
  levelOf,
  method,
  type Reading,
  readClass,
  rulesFor,
  sumText,
  tomorrow,
} from '../core/index.ts';
import { PrintButton, useBook } from './book.tsx';
import { Fold, Paper, Slips, Strip } from './prints.tsx';
import { Picture, Squares } from './sums.tsx';

function Changes() {
  const { w } = useBook();
  return (
    <p>
      {w('change')} <a href="https://files.eric.ed.gov/fulltext/ED245880.pdf">VanLehn 1982, p. 30</a>
    </p>
  );
}
function Warning() {
  const { w } = useBook();
  return (
    <p>
      <b>{w('warning')}</b>
    </p>
  );
}
function Evidence({ r, book }: { r: Reading; book: Book }) {
  const { n, t, lang, w } = useBook();
  const [chosen, pick] = useState(0);
  const fit = r.fits[chosen];
  const rules = fit && rulesFor(fit.methods);
  return (
    <>
      {r.verdict === 'named' ? (
        <>
          <h2>{w('fit')}</h2>
          {r.fits.length > 1 && <p>{w('tie')}</p>}
          {r.fits.map(({ methods: ids }, i) => {
            const text = n(ids.map((id) => method(id).words[lang]).join(' + '));
            return r.fits.length > 1 ? (
              <button type="button" key={ids.join()} aria-pressed={chosen === i} onClick={() => pick(i)}>
                {text}
              </button>
            ) : (
              <p key={ids.join()}>{text}</p>
            );
          })}
          {fit && (
            <p>
              {n(
                t(
                  `${fit.hits} of the ${fit.shows} sums where that shows, ${fit.hits} of ${r.wrong} wrong answers.`,
                  `जिन ${fit.shows} सवालों में यह तरीका दिख सकता था, उनमें से ${fit.hits} में दिखा। ${r.wrong} में से ${fit.hits} ग़लत उत्तर इसी से आए।`,
                ),
              )}
            </p>
          )}
        </>
      ) : r.verdict === 'unfinished' ? (
        <p>
          {n(
            t(
              `Right where answered. ${r.evidence.length - r.tried} left empty.`,
              `जो सवाल किए वे सही हैं। ${r.evidence.length - r.tried} ख़ाली छोड़े।`,
            ),
          )}
        </p>
      ) : (
        <p>{w(r.verdict)}</p>
      )}
      <div class="evidence up">
        {r.evidence.map(({ sum, wrote, right }) => {
          const p = rules ? answerOf(rules, sum, book.way) : null;
          const match = wrote && p === wrote && wrote !== right;
          const rings = match
            ? Array.from(wrote)
                .reverse()
                .flatMap((d, k) => (right.at(-k - 1) !== d ? [k] : []))
            : [];
          return (
            <div key={sumText(sum)} class="row">
              <Squares sum={sum} answer={wrote ?? ''} rings={rings} />
              <div>
                {wrote === null && <div>{w('empty')}</div>}
                {p !== null && (
                  <div>
                    {t('Method gives', 'तरीके से उत्तर')} <b>{n(p || '–')}</b>
                  </div>
                )}
                <div>
                  {t('Right answer', 'सही उत्तर')} {n(right)}
                </div>
                {p !== null && wrote && p !== wrote && <b>{t('This does not fit', 'यह मेल नहीं खाता')}</b>}
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
export function Report({
  book,
  sample,
  close,
  edit,
}: {
  book: Book;
  sample: boolean;
  close: () => void;
  edit: (i: number) => void;
}) {
  const { w, t, lang, n } = useBook();
  const [roll, open] = useState<number | null>(null);
  const r = useMemo(() => readClass(book), [book]);
  const rows = useMemo(() => tomorrow(book, r), [book, r]);
  // The fold strip compares a written prediction with what the child does. Without a prediction there is nothing to fold.
  const told = rows.filter((row) => row.expected !== null);
  const paper = book.code ? byCode(book.code.replace(/-[AB]$/, book.code.endsWith('A') ? '-B' : '-A')) : null;
  const show = (i: number | null) => {
    open(i);
    window.scrollTo(0, 0);
  };
  const heading = sample && <b>{w('sample')}</b>;
  if (roll !== null)
    return (
      <>
        {heading}
        <h1>
          {w('roll')} {n(roll)}
        </h1>
        <div class="row space">
          <button type="button" onClick={() => show(null)}>
            {w('back')}
          </button>
          {!sample && (
            <button type="button" onClick={() => edit(roll - 1)}>
              {t('Correct entry', 'उत्तर बदलें')}
            </button>
          )}
        </div>
        <Warning />
        {r.absent.includes(roll) ? (
          <p>{w('absent')}</p>
        ) : (
          <Evidence r={defined(r.readings[roll - 1])} book={book} />
        )}
        <Changes />
        {defined(rows[roll - 1]).expected !== null && (
          <>
            <h2>{w('tomorrow')}</h2>
            <p>
              {n(defined(rows[roll - 1]).sum.join(' − '))} · {w('unchanged')}{' '}
              {n(defined(rows[roll - 1]).expected ?? '')}
            </p>
          </>
        )}
      </>
    );
  const names = (ids: string[]) => n(ids.map((id) => method(id).words[lang]).join(' + '));
  const buttons = (ids: number[]) =>
    ids.map((i) => (
      <button type="button" key={i} onClick={() => show(i)}>
        {n(i)}
      </button>
    ));
  return (
    <>
      <div class="report">
        {heading}
        <h1>{w('classTitle')}</h1>
        <div>
          {book.code}　{w('date')} ________
        </div>
        <Warning />
        <div class="print">
          <Changes />
        </div>
        {book.way === 'equal-additions' && <p>{w('equal')}</p>}
        <div class="row space screen">
          <button type="button" onClick={close}>
            {w('back')}
          </button>
        </div>
        <div class="columns">
          <div class="print compact">
            {r.groups.map((g, i) => (
              <div key={g.lesson}>
                {n(i + 1)}. {defined(lessons.find((l) => l.id === g.lesson))[lang].title} ·{' '}
                {n(g.children.join(', '))}
              </div>
            ))}
          </div>
          <div class="teaching">
            {r.groups.map((g, index) => {
              const l = defined(lessons.find((l) => l.id === g.lesson))[lang];
              return (
                <section key={g.lesson} class="lesson">
                  <h2>
                    {n(index + 1)}. {l.title} ({n(g.children.length)})
                  </h2>
                  {g.methods.map(({ ids, children }) => {
                    const rules = rulesFor(ids);
                    const sum =
                      book.sums.find((s, i) =>
                        children.some((child) => {
                          const e = defined(defined(r.readings[child - 1]).evidence[i]);
                          return e.wrote !== e.right && e.wrote === answerOf(rules, s, book.way);
                        }),
                      ) ?? defined(g.check[0]);
                    return (
                      <div key={ids.join()}>
                        <p>{t(`${w('fit')} ${names(ids)}.`, `${w('fit')}: ${names(ids)}।`)}</p>
                        <div class="rolls">
                          {buttons(children)}
                          <span class="print">{n(children.join(', '))}</span>
                        </div>
                        {children.some((i) => defined(r.readings[i - 1]).fits.length > 1) && (
                          <p>{w('tie')}</p>
                        )}
                        <Picture sum={sum} rules={rules} way={book.way} />
                      </div>
                    );
                  })}
                  <h3>{t('What to say', 'क्या कहें')}</h3>
                  <p>{n(l.prompt)}</p>
                  <h3>{w('check')}</h3>
                  <p>{n(g.check.map((q) => q.join(' − ')).join('　·　'))}</p>
                  {g.check.some((s) => s[0] >= 10 ** levelOf(book.sums)) && (
                    <p>{t('This check needs one more digit.', 'इस जाँच में एक अंक ज़्यादा है।')}</p>
                  )}
                  {g.limited && (
                    <p>
                      {t(
                        'Some ways may show fewer than twice. Ask for the working.',
                        'कुछ तरीके दो बार से कम दिख सकते हैं। हल पूछिए।',
                      )}
                    </p>
                  )}
                </section>
              );
            })}
            <div class="screen">
              <Changes />
            </div>
            {(
              [
                ['slips', r.slips],
                ['no-pattern', r.noPattern],
                ['unfinished', r.unfinished],
                ['all-right', r.allRight],
                ['not-enough', r.notEnough],
                ['absent', r.absent],
              ] as const
            ).map(
              ([k, list]) =>
                list.length > 0 && (
                  <div key={k}>
                    <h3>{w(k)}</h3>
                    <div class="rolls">
                      {buttons(list)}
                      <span class="print">{n(list.join(', '))}</span>
                    </div>
                  </div>
                ),
            )}
          </div>
          <div>
            <h2>{t('Register', 'हाज़िरी रजिस्टर')}</h2>
            <p class="note">
              {t(
                'Open a roll number to see the evidence. Dot means right, dash means empty.',
                'उत्तर देखने के लिए क्रमांक छुइए। बिंदु सही उत्तर है और डैश ख़ाली ख़ाना।',
              )}
            </p>
            <div class="ledger">
              <table>
                <thead>
                  <tr>
                    <th>{t('Roll', 'क्र.')}</th>
                    {book.sums.map((s, i) => (
                      <th key={s.join()} title={n(s.join('−'))}>
                        {n(i + 1)}
                      </th>
                    ))}
                    <th>{t('Fit', 'मेल')}</th>
                  </tr>
                </thead>
                <tbody>
                  {book.children.map((row, i) => {
                    const reading = defined(r.readings[i]);
                    const label = row.absent
                      ? 'A'
                      : reading.fits.length
                        ? r.groups.findIndex((g) => g.children.includes(i + 1)) + 1
                        : '–';
                    return (
                      <tr key={i + 1}>
                        <th>
                          <button type="button" onClick={() => show(i + 1)}>
                            {n(i + 1)}
                          </button>
                          <span class="print">{n(i + 1)}</span>
                        </th>
                        {row.answers.map((x, j) => (
                          <td key={defined(book.sums[j]).join()}>
                            {row.absent ? (
                              'A'
                            ) : x === 'right' ? (
                              '·'
                            ) : x === null ? (
                              '–'
                            ) : (
                              <span class="pencil">
                                <span class="number">{n(x)}</span>
                                <span class="stroke" aria-label={n(x)} role="img">
                                  ╱
                                </span>
                              </span>
                            )}
                          </td>
                        ))}
                        <td>
                          {n(label)}
                          {reading.fits.length > 1 ? '?' : ''}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <p class="note">
              {t(
                'Fit gives the lesson number. A question mark means more than one method fits.',
                'मेल में पाठ का क्रम है। प्रश्नचिह्न का मतलब है कि कई तरीके मिलते हैं।',
              )}
            </p>
          </div>
        </div>
        <h2 class="screen">{t('Print', 'छापिए')}</h2>
        <div class="row space screen">
          <PrintButton mode="report">{t('Print class page', 'कक्षा का पन्ना छापिए')}</PrintButton>
          <PrintButton mode="lessons">{t('Print lesson notes', 'पाठ के सुझाव छापिए')}</PrintButton>
          <PrintButton mode="slips">{t('Print slips', 'पर्चियाँ छापिए')}</PrintButton>
          <PrintButton mode="fold">
            {w('tomorrow')} · {t('Print', 'छापिए')}
          </PrintButton>
          {paper && (
            <PrintButton mode="again">
              {t(
                `After teaching · print version ${paper.version}`,
                `पढ़ाने के बाद पर्चा “${paper.version === 'A' ? 'क' : 'ख'}” छापिए`,
              )}
            </PrintButton>
          )}
        </div>
        <details class="screen">
          <summary>
            {w('tomorrow')} · {t('Fold the answer strip', 'उत्तर वाली पट्टी मोड़िए')}
          </summary>
          <p>
            {t(
              'Ask each first sum before teaching. Unfold to compare. If the answer differs, ask how.',
              'पढ़ाने से पहले पहला सवाल पूछिए। पट्टी खोलकर मिलाइए। उत्तर अलग हो तो तरीका पूछिए।',
            )}{' '}
            {w('listed')}
          </p>
          <Strip rows={told} />
        </details>
      </div>
      <div class="print">
        <Fold rows={told} sample={sample} />
        <Slips rows={rows} sample={sample} />
        {paper && (
          <div class="again">
            <Paper {...paper} lang={lang} />
          </div>
        )}
      </div>
    </>
  );
}
