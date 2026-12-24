import { useRef, useState } from 'preact/hooks';
import { type Rules, rightAnswer, type Sum, type Way, work } from '../core/index.ts';
import { useBook } from './book.tsx';

type Exercise = {
  sum: Sum;
  answer?: string;
  index?: number;
  rings?: number[];
  big?: boolean;
  ink?: boolean;
  flap?: { label: string; open: boolean; toggle: () => void };
};
export function Squares({ sum, answer = '', index, rings = [], big = false, ink = false, flap }: Exercise) {
  const { n, t } = useBook();
  const down = useRef(0);
  const c = big ? 48 : 32,
    width = Math.max(4, String(sum[0]).length + 1, answer.length);
  const label = n(sum.join(' − ') + (answer && (!flap || flap.open) ? ' = ' + answer : ''));
  return (
    <div
      class={`sum ${big ? 'big' : ''} ${ink ? 'ink' : ''} ${flap?.open ? 'up' : ''}`}
      style={{ width: width * c + 1 + 'px' }}
    >
      <span role="img" aria-label={label}>
        {index && (
          <span class="no" aria-hidden="true">
            {n(index)})
          </span>
        )}
        {[String(sum[0]), String(sum[1]), answer].map((line, y) =>
          Array.from(
            n(line).padStart(width),
            (digit, x) =>
              digit !== ' ' && (
                <i
                  key={y * width + x}
                  class={big && y === 2 ? 'said' : ''}
                  style={{
                    left: x * c + 'px',
                    top: y * c + (y === 2 ? 4 : 1) + 'px',
                    '--r': (((x * 5 + y * 7 + (index ?? 0)) % 7) - 3) * 0.45 + 'deg',
                  }}
                >
                  {digit}
                </i>
              ),
          ),
        )}
        <i style={{ left: 0, top: c + 'px' }}>−</i>
        <span class="bar" style={{ top: 2 * c + 'px' }} />
        <svg aria-hidden="true" width={width * c} height={3 * c}>
          {rings.map((k) => {
            const x = (width - k - 0.5) * c;
            return (
              <ellipse
                key={k}
                pathLength="1"
                cx={x}
                cy={1.5 * c}
                rx={c * 0.46}
                ry={c * 1.55}
                transform={`rotate(4 ${x} ${1.5 * c})`}
              />
            );
          })}
        </svg>
      </span>
      {flap && (
        <button
          type="button"
          class="flap"
          aria-expanded={flap.open}
          aria-label={flap.open ? t('Close the flap', 'पर्ची बंद कीजिए') : flap.label}
          onClick={() => {
            if (down.current !== Infinity) flap.toggle();
            down.current = 0;
          }}
          onPointerDown={(e) => {
            down.current = e.clientY;
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerUp={(e) => {
            if (e.clientY - down.current >= 40 && !flap.open) {
              flap.toggle();
              down.current = Infinity;
            }
          }}
        >
          <span class="leaf">
            <span>{flap.label}</span>
            <span class="back">
              {t('The right answer is ', 'सही उत्तर ')}
              {n(rightAnswer(sum))}
              {t('.', ' है।')}
            </span>
          </span>
        </button>
      )}
    </div>
  );
}
export function Picture({ rules, sum, way = 'regrouping' }: { rules: Rules; sum: Sum; way?: Way }) {
  const { t, n } = useBook();
  const r = work(rules, sum, way);
  const [step, set] = useState(0);
  return (
    <div class="working">
      <Squares sum={sum} answer={r.answer} ink />
      <div>
        <ol>
          {r.steps.map((x, i) => (
            <li key={x.column} hidden={i > step}>
              {n(
                t('Ones,Tens,Hundreds,Thousands,Ten thousands', 'इकाई,दहाई,सैकड़ा,हज़ार,दस हज़ार').split(',')[
                  x.column
                ] ?? '',
              )}{' '}
              · {n(x.top)} − {x.bottom === null ? '·' : n(x.bottom)}
              {x.changes.map((a) => (
                <span key={a.column}>
                  {' '}
                  · {t('column', 'कॉलम')} {n(a.column + 1)} (
                  {a.row === 'top' ? t('top', 'ऊपर') : t('bottom', 'नीचे')}) {n(a.from)} → {n(a.to)}
                </span>
              ))}
              {x.top !== x.used && (
                <>
                  {' '}
                  · {n(x.used)} − {n(x.bottom ?? 0)}
                </>
              )}{' '}
              · <b>{x.stopped ? t('Stop', 'रुकिए') : t('Write ', 'लिखिए ') + n(x.wrote || '–')}</b>
            </li>
          ))}
        </ol>
        <button type="button" onClick={() => set(step >= r.steps.length - 1 ? 0 : step + 1)}>
          {step >= r.steps.length - 1 ? t('Replay', 'फिर देखिए') : t('Next column', 'अगला कॉलम')}
        </button>{' '}
        {t('Right answer', 'सही उत्तर')} {n(rightAnswer(sum))}
      </div>
    </div>
  );
}
export function Pad({
  digit,
  erase,
  disabled = false,
}: {
  digit: (d: number) => void;
  erase: () => void;
  disabled?: boolean;
}) {
  const { t, n } = useBook();
  return (
    <div class="pad">
      {[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((x) => (
        <button type="button" key={x} disabled={disabled} onClick={() => digit(x)}>
          {n(x)}
        </button>
      ))}
      <button type="button" aria-label={t('Erase', 'मिटाइए')} disabled={disabled} onClick={erase}>
        ⌫
      </button>
    </div>
  );
}
