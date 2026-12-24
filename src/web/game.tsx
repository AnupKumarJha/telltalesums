import { useState } from 'preact/hooks';
import {
  answerOf,
  deal,
  method,
  parseAnswer,
  readerFor,
  type Sum,
  sumText,
  type Turn,
} from '../core/index.ts';
import { useBook } from './book.tsx';
import { Pad, Squares } from './sums.tsx';

const options = [
  'smaller-from-larger',
  'no-reduce',
  'stops-at-zero',
  'across-zero',
  'zero-take-n-is-n',
  'quit-at-blank',
];
function fresh(turns: Turn[], skipped: Sum[] = []) {
  const salt = Array.from(crypto.getRandomValues(new Uint8Array(3)), (x) =>
    x.toString(16).padStart(2, '0'),
  ).join('');
  return deal(turns, salt, skipped);
}
export function Game({ close }: { close: () => void }) {
  const { t, n, w, lang } = useBook();
  const [choice, pick] = useState<string | null>(null);
  const [turns, record] = useState<Turn[]>([]);
  const [card, set] = useState(() => fresh([]));
  const [skipped, skip] = useState<Sum[]>([]);
  const [input, type] = useState('');
  const [result, finish] = useState<string | null>(null);
  const [hits, hit] = useState(0),
    [total, count] = useState(0);
  const { sum, prediction, seal, salt } = card;
  const reset = () => {
    pick(null);
    record([]);
    skip([]);
    set(fresh([]));
    type('');
    finish(null);
    hit(0);
    count(0);
  };
  if (choice === null)
    return (
      <>
        <h1>{t('Pick a way of going wrong, or invent one', 'ग़लत करने का कोई तरीका चुनिए, या अपना बनाइए')}</h1>
        <div class="choices">
          {options.map(method).map((m) => (
            <button type="button" key={m.id} onClick={() => pick(m.id)}>
              {n(m.words[lang])}
              <b>{n(`${m.example.top} − ${m.example.bottom} = ${m.example.written}`)}</b>
            </button>
          ))}
          <button type="button" onClick={() => pick('')}>
            {t('Invent your own way', 'अपना तरीका बनाइए')}
          </button>
        </div>
        <button type="button" onClick={close}>
          {w('back')}
        </button>
      </>
    );
  function done(a: string) {
    if (result !== null) return;
    const wrote = parseAnswer(a);
    if (!wrote || typeof wrote !== 'string') return;
    record([...turns, { sum, wrote }]);
    finish(wrote);
    if (prediction) {
      count(total + 1);
      if (wrote === prediction) hit(hits + 1);
    }
  }
  const exposed = result !== null;
  const looked = result === '';
  const last = turns.length + skipped.length >= 8;
  const reading = readerFor(turns.map((x) => x.sum)).read(turns.map((x) => x.wrote));
  return (
    <>
      <h1>
        {w('play')} · {n(turns.length + skipped.length + (exposed ? 0 : 1))} / {n(8)}
      </h1>
      {choice && <p>{n(method(choice).words[lang])}</p>}
      <div class="fifth game">
        <Squares
          key={sumText(sum)}
          sum={sum}
          answer={prediction ?? ''}
          big
          flap={
            prediction
              ? {
                  open: exposed,
                  label:
                    t('Written before you answered. Seal ', 'आपके उत्तर से पहले लिखा गया। मुहर ') +
                    seal?.slice(0, 8),
                  toggle: () => {
                    if (!exposed) {
                      skip([...skipped, sum]);
                      finish('');
                    }
                  },
                }
              : undefined
          }
        />
        <div class="say">
          {!prediction && (
            <p>{t('Nothing written yet. Two or three more sums.', 'अभी कुछ नहीं लिखा है। दो-तीन सवाल और।')}</p>
          )}
          {!exposed ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                done(input);
              }}
            >
              <input
                aria-label={t('Your answer', 'आपका उत्तर')}
                inputMode="none"
                value={n(input)}
                maxLength={6}
                onInput={(e) => {
                  const a = parseAnswer(e.currentTarget.value);
                  if (typeof a !== 'object' || a === null) type(a ?? '');
                  else e.currentTarget.value = n(input);
                }}
              />
              <Pad digit={(d) => type((input + d).slice(0, 6))} erase={() => type(input.slice(0, -1))} />
              <div class="row">
                <button type="submit" class="primary" disabled={!input}>
                  {t('Done', 'हो गया')}
                </button>
                {choice && (
                  <button type="button" onClick={() => done(answerOf(method(choice).rules, sum))}>
                    {t('Do it for me', 'मेरी जगह आप कीजिए')}
                  </button>
                )}
              </div>
            </form>
          ) : (
            <>
              <p aria-live="polite">
                {looked
                  ? t(
                      'You looked first, so this one is not counted.',
                      'आपने पहले देख लिया, इसलिए यह नहीं गिना गया।',
                    )
                  : n(
                      prediction === result
                        ? t(
                            `You wrote ${result}. So did we, before you did.`,
                            `आपने ${result} लिखा। हमने भी यही लिखा था, आपसे पहले।`,
                          )
                        : t(
                            `${prediction ? `We wrote ${prediction}. ` : ''}You wrote ${result}.`,
                            `${prediction ? `हमने ${prediction} लिखा था। ` : ''}आपने ${result} लिखा।`,
                          ),
                    )}
              </p>
              {total > 0 && (
                <p>
                  {n(
                    t(
                      `Written beforehand and right · ${hits} of ${total}`,
                      `पहले से लिखे हुए सही निकले · ${total} में से ${hits}`,
                    ),
                  )}
                </p>
              )}
              {!last && (
                <button
                  class="primary space"
                  type="button"
                  onClick={() => {
                    set(fresh(turns, skipped));
                    type('');
                    finish(null);
                  }}
                >
                  {t('Next sum', 'अगला सवाल')}
                </button>
              )}
              {seal && (
                <details>
                  <summary>{t('What is the seal?', 'मुहर क्या है?')}</summary>
                  <p>
                    {t(
                      'Hash this exact text with SHA-256. Compare its first eight characters with the closed flap.',
                      'इस पूरे पाठ का SHA-256 निकालिए और पहले आठ अक्षर मुहर से मिलाइए।',
                    )}
                  </p>
                  <code>
                    {sumText(sum)}|{prediction}|{salt}
                  </code>{' '}
                  · {seal.slice(0, 8)}
                </details>
              )}
            </>
          )}
        </div>
      </div>
      {last && !total && !skipped.length && (
        <p>
          {t(
            'We see no clear pattern in these eight answers. Your way may be missing from our list.',
            'इन आठ उत्तरों में कोई साफ़ तरीका नहीं दिखता। शायद आपका तरीका हमारी सूची में नहीं है।',
          )}
        </p>
      )}
      {(hits >= 3 || last) && reading.fits.length > 0 && (
        <>
          <h2>{w('fit')}</h2>
          {reading.fits.map((f) => (
            <p key={f.methods.join()}>{n(f.methods.map((id) => method(id).words[lang]).join(' + '))}</p>
          ))}
          <table class="trail">
            <thead>
              <tr>
                <th>{w('sum')}</th>
                <th>{t('You wrote', 'आपने लिखा')}</th>
                <th>{t('Method gives', 'तरीके से उत्तर')}</th>
              </tr>
            </thead>
            <tbody>
              {reading.evidence.map((e) => (
                <tr key={sumText(e.sum)}>
                  <td>{n(e.sum.join(' − '))}</td>
                  <td>{n(e.wrote ?? '–')}</td>
                  <td>{n(e.expected || '–')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
      <div class="row space">
        <button type="button" onClick={reset}>
          {t('Try another way', 'दूसरा तरीका आज़माइए')}
        </button>
        <button type="button" onClick={close}>
          {w('back')}
        </button>
      </div>
    </>
  );
}
