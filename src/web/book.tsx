import { type ComponentChildren, type ComponentType, createContext, render } from 'preact';
import { useContext, useState } from 'preact/hooks';
import { defined } from '../core/defined.ts';
import { type Lang, type Numerals, toNumerals, type Way } from '../core/index.ts';
import { hindiNote, words } from './words.ts';
import './paper.css';
export function load(key: string) {
  try {
    return localStorage.getItem(`telltale.${key}`);
  } catch {
    return null;
  }
}
export function save(key: string, value: string | null) {
  try {
    if (value === null) localStorage.removeItem(`telltale.${key}`);
    else localStorage.setItem(`telltale.${key}`, value);
    return true;
  } catch {
    return false;
  }
}
// A choice made here wins. Before any choice, a phone set to Hindi opens in Hindi.
function firstLanguage(): Lang {
  const chosen = load('lang');
  if (chosen === 'hi' || chosen === 'en') return chosen;
  return navigator.languages.some((l) => /^hi\b/i.test(l)) ? 'hi' : 'en';
}
function settings() {
  const [lang, setLang] = useState<Lang>(firstLanguage);
  const [nums, setNums] = useState<Numerals>(load('numerals') === 'devanagari' ? 'devanagari' : 'latin');
  const [way, setWay] = useState<Way>(load('way') === 'equal-additions' ? 'equal-additions' : 'regrouping');
  const t = (en: string, hi: string) => (lang === 'en' ? en : hi);
  const n = (text: string | number) => toNumerals(String(text), nums);
  const w = (k: keyof typeof words) => n(words[k][lang]);
  return {
    lang,
    nums,
    way,
    w,
    t,
    n,
    language: (l: Lang) => {
      setLang(l);
      save('lang', l);
    },
    numerals: (v: Numerals) => {
      setNums(v);
      save('numerals', v);
    },
    borrow: (v: Way) => {
      setWay(v);
      save('way', v);
    },
  };
}
const Context = createContext<ReturnType<typeof settings> | null>(null);
export const useBook = () => defined(useContext(Context));
export function NumberStyle() {
  const { w, nums, numerals } = useBook();
  return (
    <label>
      {w('nums')}{' '}
      <select value={nums} onChange={(e) => numerals(e.currentTarget.value as Numerals)}>
        <option value="latin">1 2 3</option>
        <option value="devanagari">१ २ ३</option>
      </select>
    </label>
  );
}
export function Ways() {
  const { w, way, borrow, t, n } = useBook();
  return (
    <fieldset>
      <legend>{w('way')}</legend>
      <div class="row">
        {(['regrouping', 'equal-additions'] as const).map((v, i) => (
          <button type="button" key={v} aria-pressed={way === v} onClick={() => borrow(v)} class="way">
            <span class="mini">
              {i ? (
                <>
                  {n(5)} <b>{n(12)}</b>
                  <br />− <s>{n(2)}</s>
                  <b>{n(3)}</b> {n(7)}
                </>
              ) : (
                <>
                  <s>{n(5)}</s>
                  <b>
                    {n(4)} {n(12)}
                  </b>
                  <br />− {n(2)}　{n(7)}
                </>
              )}
            </span>
            {i
              ? t('Add ten above and one below', 'ऊपर दस और नीचे एक जोड़कर')
              : t('Open a ten from the next digit', 'पड़ोस की दहाई खोलकर')}
          </button>
        ))}
      </div>
      {way === 'equal-additions' && <p>{w('equal')}</p>}
    </fieldset>
  );
}
export function mount(Page: ComponentType, base = './', fallback: 'home' | 'missing' = 'home') {
  const pages = ['sheet', 'class', 'methods', 'proof'] as const;
  const here = pages.find((k) => location.pathname.endsWith(`/${k}`)) ?? fallback;
  function App() {
    const v = settings(),
      { lang, w, language, t } = v;
    document.documentElement.lang = lang;
    document.title = `${words[here][lang]} · Telltale Sums`;
    return (
      <Context.Provider value={v}>
        <header>
          <a class="brand" href={base}>
            <img src={`${base}icon.svg`} width="28" height="28" alt="" />
            Telltale Sums
          </a>
          <nav>
            {pages.map((k) => (
              <a key={k} aria-current={here === k ? 'page' : undefined} href={base + k}>
                {w(k)}
              </a>
            ))}
          </nav>
          <button
            type="button"
            class="language"
            lang={t('hi', 'en')}
            onClick={() => language(lang === 'hi' ? 'en' : 'hi')}
          >
            {t('हिंदी', 'English')}
          </button>
        </header>
        <main class="page">
          <div>
            <Page />
          </div>
          <div class="rest" aria-hidden="true" />
        </main>
        <footer>
          {lang === 'hi' && <p>{hindiNote}</p>}
          <NumberStyle /> <a href={`${base}proof`}>{t('How we know', 'हमें कैसे पता चला')}</a>
        </footer>
      </Context.Provider>
    );
  }
  const app = defined(document.getElementById('app'));
  app.replaceChildren();
  render(<App />, app);
}
export function PrintButton({ children, mode }: { children: ComponentChildren; mode: string }) {
  return (
    <button
      type="button"
      onClick={() => {
        document.body.dataset.print = mode;
        window.print();
      }}
    >
      {children}
    </button>
  );
}
