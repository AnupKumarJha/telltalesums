import { useState } from 'preact/hooks';
import { defined } from '../core/defined.ts';
import {
  type Book,
  byCode,
  type Digits,
  fromFile,
  latin,
  newBook,
  ProblemError,
  parseSums,
  press,
  sampleBook,
  sheet,
  tapsNeeded,
  toCsv,
  toFile,
} from '../core/index.ts';
import { load, mount, NumberStyle, save, useBook, Ways } from './book.tsx';
import { Entry } from './entry.tsx';
import { Report } from './report.tsx';
import './class.css';

function initial() {
  try {
    const raw = load('book');
    return raw ? fromFile(raw) : null;
  } catch {
    return null;
  }
}
function Register() {
  const { t, n, lang, w, way } = useBook();
  const [mode, view] = useState<'start' | 'entry' | 'report' | 'sample'>(
    location.hash === '#sample' ? 'sample' : 'start',
  );
  const [book, set] = useState<Book | null>(initial);
  const [count, size] = useState('35'),
    [notice, tell] = useState('');
  const hash = location.hash.slice(1);
  const [code, pick] = useState(/^\d-\d+-[AB]$/.test(hash) ? hash : '3-10-A');
  const custom = hash.includes(',');
  const [saved, status] = useState(true);
  function update(b: Book) {
    set(b);
    status(save('book', toFile(b)));
  }
  function clear() {
    if (
      !confirm(
        t(
          'Clear this class from this device? This cannot be undone.',
          'इस फ़ोन से पूरी कक्षा के उत्तर मिटाएँ? ये वापस नहीं आएँगे।',
        ),
      )
    )
      return;
    if (!save('book', null)) {
      tell(t('Could not clear saved work. Check browser storage.', 'उत्तर मिट नहीं पाए। ब्राउज़र की सेटिंग देखिए।'));
      return;
    }
    set(null);
    view('start');
    tell('');
    window.scrollTo(0, 0);
  }
  function handle(e: unknown) {
    tell(
      e instanceof ProblemError
        ? e.problem.words[lang]
        : t('Check the paper code and class size.', 'पर्चा और बच्चों की संख्या जाँचिए।'),
    );
  }
  function start() {
    try {
      const sums = custom ? parseSums(hash) : byCode(code).sums;
      update(newBook(sums, Number(count), { code: custom ? null : code, way }));
      view('entry');
      window.scrollTo(0, 0);
    } catch (e) {
      handle(e);
    }
  }
  function download(csv = false) {
    if (!book) return;
    const a = document.createElement('a');
    const content = csv ? toCsv(press(book, { type: 'close' }), lang) : toFile(book);
    a.href = URL.createObjectURL(new Blob([content], { type: csv ? 'text/csv' : 'application/json' }));
    a.download = `class-${book.code?.replace('-', 'x') ?? 'exercise'}.${csv ? 'csv' : 'json'}`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  const warning = !saved && (
    <p role="alert">
      {t(
        'This browser could not save. Pause and save a copy before leaving.',
        'ब्राउज़र ने उत्तर नहीं रखे। जाने से पहले रुककर प्रति रखिए।',
      )}
    </p>
  );
  const tools = (
    <div class="row space screen">
      <button type="button" onClick={() => download()}>
        {t('Save a copy', 'एक प्रति रखिए')}
      </button>
      {book?.children.every((c) => c.done) && (
        <button type="button" onClick={() => download(true)}>
          {t('Save answers as CSV', 'उत्तर CSV में रखिए')}
        </button>
      )}
      <button type="button" onClick={clear}>
        {t('Clear this class', 'यह कक्षा मिटाइए')}
      </button>
    </div>
  );
  if (mode === 'entry' && book)
    return (
      <>
        {warning}
        <Entry
          book={book}
          update={update}
          pause={() => view('start')}
          end={() => {
            view('report');
            window.scrollTo(0, 0);
          }}
        />
      </>
    );
  if (mode === 'sample' || (book && mode === 'report'))
    return (
      <>
        {warning}
        <Report
          sample={mode === 'sample'}
          book={mode === 'sample' ? sampleBook() : defined(book)}
          close={() => view('start')}
          edit={(child) => {
            if (book) {
              update(press(book, { type: 'goto', child }));
              view('entry');
              window.scrollTo(0, 0);
            }
          }}
        />
        {mode !== 'sample' && tools}
      </>
    );
  const bad = !book && load('book') !== null;
  const matched = (() => {
    try {
      return byCode(code);
    } catch {
      return sheet(3, 10, 'A');
    }
  })();
  return (
    <>
      <h1>{w('class')}</h1>
      <p>{w('privacy')}</p>
      {warning}
      {bad && (
        <>
          <p>
            {t(
              'The saved class could not be opened. Clear it to start again.',
              'रखी हुई कक्षा खुल नहीं पाई। नई कक्षा के लिए इसे मिटाइए।',
            )}
          </p>
          <button class="space" type="button" onClick={clear}>
            {t('Clear this class', 'यह कक्षा मिटाइए')}
          </button>
        </>
      )}
      {book ? (
        <>
          <h2>
            {book.code ?? t('Your sums', 'आपके सवाल')} ·{' '}
            {n(
              t(
                `Child ${book.at + 1} of ${book.children.length}`,
                `बच्चा ${book.at + 1}, कुल ${book.children.length}`,
              ),
            )}
          </h2>
          <div class="row space">
            <button type="button" class="primary" onClick={() => view('entry')}>
              {t('Carry on', 'आगे बढ़िए')}
            </button>
            {book.children.every((c) => c.done) && (
              <button
                type="button"
                onClick={() => {
                  update(press(book, { type: 'close' }));
                  view('report');
                }}
              >
                {w('classTitle')}
              </button>
            )}
          </div>
          <p>
            {t(
              'To change sheets, save a copy and clear this class first.',
              'पर्चा बदलने से पहले एक प्रति रखिए और यह कक्षा मिटाइए।',
            )}
          </p>
          {tools}
        </>
      ) : (
        !bad && (
          <>
            <p>
              {t(
                'Every answer starts as right. Tap only the wrong ones.',
                'हर उत्तर पहले से सही माना गया है। सिर्फ़ ग़लत वाले छुइए।',
              )}
            </p>
            <div class="row space">
              <label>
                {t('How many children?', 'कितने बच्चे?')}{' '}
                <input
                  class="count"
                  value={n(count)}
                  inputMode="numeric"
                  maxLength={2}
                  onInput={(e) => {
                    const x = latin(e.currentTarget.value);
                    if (/^\d{0,2}$/.test(x)) size(x);
                    else e.currentTarget.value = n(count);
                  }}
                />
              </label>
              {custom ? (
                <span>
                  {t('Your sums', 'आपके सवाल')} · {n(hash.split(',').length)}
                </span>
              ) : (
                <label>
                  {t('Sheet', 'पर्चा')}{' '}
                  <select value={matched.code} onChange={(e) => pick(e.currentTarget.value)}>
                    {[2, 3, 4].flatMap((d) =>
                      [8, 10, 12, 15]
                        .filter((c) => d !== 2 || c !== 15)
                        .flatMap((c) =>
                          (['A', 'B'] as const).map((v) => {
                            const s = sheet(d as Digits, c, v);
                            return (
                              <option key={s.code} value={s.code}>
                                {s.code}
                              </option>
                            );
                          }),
                        ),
                    )}
                  </select>
                </label>
              )}
              <NumberStyle />
            </div>
            <Ways />
            <div class="row space">
              <button type="button" class="primary" onClick={start}>
                {t('Start entering', 'उत्तर भरना शुरू करें')}
              </button>
              <a href="./sheet">{w('sheet')}</a>
            </div>
            <label>
              {t('Open a saved copy', 'रखी हुई प्रति खोलिए')}{' '}
              <input
                type="file"
                accept=".json"
                onChange={async (e) => {
                  const file = e.currentTarget.files?.[0];
                  if (!file) return;
                  try {
                    const b = fromFile(file.size > 100000 ? '' : await file.text());
                    update(b);
                    tell('');
                  } catch (err) {
                    handle(err);
                  }
                }}
              />
            </label>
          </>
        )
      )}
      {notice && <p role="alert">{notice}</p>}
      <h2>{t('Try the register', 'रजिस्टर आज़माइए')}</h2>
      <p>
        {n(
          t(
            `An invented class of 35 took ${tapsNeeded(sampleBook())} taps for ten sums. Yours will differ.`,
            `35 बच्चों की काल्पनिक कक्षा के 10 सवाल भरने में ${tapsNeeded(sampleBook())} बार छूना पड़ा। आपकी कक्षा में संख्या अलग होगी।`,
          ),
        )}
      </p>
      <button
        type="button"
        class="space"
        onClick={() => {
          view('sample');
          window.scrollTo(0, 0);
        }}
      >
        {t('See an example class', 'कक्षा का उदाहरण देखिए')}
      </button>
    </>
  );
}
mount(Register);
