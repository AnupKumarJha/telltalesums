import { useState } from 'preact/hooks';
import { fifth, opening, predictNext } from '../core/index.ts';
import { mount, useBook } from './book.tsx';
import { Game } from './game.tsx';
import { Squares } from './sums.tsx';
import './opening.css';

function Home() {
  const { w, t, n } = useBook();
  const [open, set] = useState(false);
  const [play, show] = useState(false);
  if (play) return <Game close={() => show(false)} />;
  return (
    <div class={open ? 'opening up' : 'opening'}>
      <h1>{w('heading')}</h1>
      <p>{w('line')}</p>
      <div class="exercises">
        {opening.map(({ sum, wrote }, i) => (
          <Squares key={sum[0]} sum={sum} index={i + 1} answer={wrote} rings={[[], [0], [0], [1, 0]][i]} />
        ))}
      </div>
      <div class="fifth">
        <Squares
          sum={fifth}
          index={5}
          big
          answer={predictNext(opening, fifth) ?? ''}
          flap={{ label: w('lift'), open, toggle: () => set(!open) }}
        />
        <div class="say">
          <p aria-live="polite">{w(open ? 'reveal' : 'prompt')}</p>
          {open && (
            <p class="note">
              {t('The right answer is ', 'सही उत्तर ')}
              {n(264)}
              {t('.', ' है।')}
            </p>
          )}
          <button
            type="button"
            class="primary"
            onClick={() => {
              show(true);
              window.scrollTo(0, 0);
            }}
          >
            {w('play')}
          </button>
        </div>
      </div>
      <p class="note">
        {t('This exercise book is invented. The method is real.', 'यह कॉपी काल्पनिक है। तरीका असली है।')}{' '}
        <a href="https://cbseacademic.nic.in/fln/pdf/Numeracy%20Compendium-Grade-2(Hindi).pdf">
          {t('CBSE’s Class 2 handbook', 'सीबीएसई की कक्षा 2 की पुस्तिका')}
        </a>{' '}
        {t('shows it with', 'में यही उदाहरण है')} {n('42 − 27 = 25')}.
      </p>
      <div class="paths">
        <a href="./sheet">{w('sheet')}</a> {t('Print two matched versions.', 'दो मिलते-जुलते पर्चे छापिए।')}
        <a href="./class">{w('class')}</a> {t('Type just the wrong answers.', 'सिर्फ़ ग़लत उत्तर भरिए।')}
        <a href="./proof">{w('proof')}</a>{' '}
        {t('Check our work against the reports.', 'रिपोर्टों से मिलान कीजिए।')}
      </div>
    </div>
  );
}
mount(Home);
