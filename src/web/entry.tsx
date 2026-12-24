import { useLayoutEffect, useRef, useState } from 'preact/hooks';
import { defined } from '../core/defined.ts';
import { type Book, type Key, latin, press, pressOn, rightAnswer } from '../core/index.ts';
import { useBook } from './book.tsx';
import { Pad } from './sums.tsx';
export function Entry({
  book,
  update,
  pause,
  end,
}: {
  book: Book;
  update: (b: Book) => void;
  pause: () => void;
  end: () => void;
}) {
  const { w, n, t, lang, language } = useBook();
  const { sums, at, open, children, draft } = book;
  const row = defined(children[at]),
    last = at === children.length - 1;
  const cols = sums.length > 15 ? 4 : sums.length > 10 ? 3 : 2;
  const [message, say] = useState('');
  const grid = useRef<HTMLDivElement>(null);
  function tap(key: Key, cell = open) {
    say('');
    if (key.type === 'digit' && cell === open && draft.length === 6) {
      say(t('Use at most six digits.', 'छह अंक तक लिखिए।'));
      return;
    }
    const b = cell === null ? press(book, key) : pressOn(book, cell, key);
    if (key.type === 'next') grid.current?.focus();
    if (key.type === 'next' && children.every((c) => c.done)) {
      update(b);
      end();
      return;
    }
    if (key.type === 'next' && last) {
      const index = b.children.findIndex((c) => !c.done);
      if (index >= 0) update(press(b, { type: 'goto', child: index }));
      else {
        update(b);
        end();
      }
    } else update(b);
  }
  const focus = (sum: number | null) =>
    grid.current?.querySelector<HTMLButtonElement>(`[data-cell="${sum}"]`)?.focus({ preventScroll: true });
  useLayoutEffect(() => {
    grid.current?.focus();
    window.scrollTo(0, 0);
  }, []);
  useLayoutEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement;
      // A key belongs to the sum that has the focus. The open sum gets it only when none has.
      // Focus alone does not open a sum, or the way to “Left empty” would open every sum it passes.
      const on = target.dataset.cell === undefined ? open : Number(target.dataset.cell);
      const arrows: Record<string, number> = {
        ArrowRight: 1,
        ArrowLeft: -1,
        ArrowUp: -cols,
        ArrowDown: cols,
      };
      if (/^\d$/.test(latin(e.key))) tap({ type: 'digit', digit: Number(latin(e.key)) }, on ?? 0);
      else if (Object.hasOwn(arrows, e.key)) {
        const sum = Math.min(sums.length - 1, Math.max(0, on === null ? 0 : on + defined(arrows[e.key])));
        tap({ type: 'open', sum });
        focus(sum);
      } else if (e.key === 'Backspace') tap({ type: 'erase' }, on);
      else if (
        e.key === 'Enter' &&
        (target.tagName !== 'BUTTON' || (target.dataset.cell !== undefined && on === open))
      )
        tap({ type: 'next' });
      else if (e.key === 'Escape') pause();
      else return;
      e.preventDefault();
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  });
  return (
    <div class="entry">
      <div class="toolbar">
        <h1 aria-live="polite">
          {n(t(`Child ${at + 1} of ${children.length}`, `बच्चा ${at + 1}, कुल ${children.length}`))}
        </h1>
        <button type="button" onClick={() => (at ? tap({ type: 'back' }) : pause())}>
          {w('back')}
        </button>
        <button type="button" aria-pressed={row.absent} onClick={() => tap({ type: 'absent' })}>
          {w('absent')}
        </button>
      </div>
      <div
        tabIndex={-1}
        ref={grid}
        class={`entries ${cols >= 3 ? 'dense' : ''}${sums.length > 15 ? ' longer' : ''}`}
      >
        {sums.map((s, i) => {
          const x = row.answers[i],
            selected = i === open;
          return (
            <button
              type="button"
              class={selected ? 'selected' : ''}
              key={s.join()}
              data-cell={i}
              aria-pressed={selected}
              onClick={() => tap({ type: 'open', sum: i })}
            >
              <span>{n(s.join('−'))}</span>
              <span class={selected || x !== 'right' ? 'pencil' : 'dot'}>
                {row.absent
                  ? 'A'
                  : selected
                    ? `${n(draft)}_`
                    : x === 'right'
                      ? `·${n(rightAnswer(s))}`
                      : n(x ?? '–')}
              </span>
            </button>
          );
        })}
      </div>
      <div class="keyarea">
        <Pad
          digit={(d) => tap({ type: 'digit', digit: d })}
          erase={() => tap({ type: 'erase' })}
          disabled={open === null}
        />
        <div>
          <button
            type="button"
            disabled={open === null}
            onClick={() => {
              tap({ type: 'empty' });
              // This button is about to be disabled, which would drop the focus and send the next digit to sum 1.
              focus(open);
            }}
          >
            {w('empty')}
          </button>
          <button type="button" class="primary" onClick={() => tap({ type: 'next' })}>
            {last || children.every((c) => c.done) ? t('See groups', 'समूह देखिए') : w('next')}
          </button>
        </div>
      </div>
      <div class="toolbar">
        <button type="button" onClick={pause}>
          {t('Pause', 'रुकिए')}
        </button>
        <span role="status">{message || book.code || t('Own sums', 'अपने सवाल')}</span>
        <button type="button" onClick={() => language(lang === 'hi' ? 'en' : 'hi')}>
          {t('हिंदी', 'English')}
        </button>
      </div>
      <p class="note">
        {t(
          'Tap a sum to replace its answer. Erase again to restore the dot.',
          'उत्तर बदलने के लिए सवाल छुइए। बिंदु वापस लाने के लिए फिर मिटाइए।',
        )}
      </p>
      <p class="note keys">
        {t(
          'On a keyboard, arrows or Tab choose a sum, digits fill it and Enter goes to the next child.',
          'कीबोर्ड पर तीर या Tab से सवाल चुनिए, अंक लिखिए और Enter से अगले बच्चे पर जाइए।',
        )}
      </p>
    </div>
  );
}
