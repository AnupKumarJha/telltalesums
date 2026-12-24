import type { Lang, Sum, Tomorrow } from '../core/index.ts';
import { useBook } from './book.tsx';
import { hindiNote, words } from './words.ts';
import './print.css';
export function Paper({
  sums,
  version,
  code,
  lang,
}: {
  sums: Sum[];
  version: string;
  code: string;
  lang: Lang;
}) {
  const { n } = useBook();
  return (
    <section class={`paper ${version}`} lang={lang}>
      <div>
        {words.roll[lang]} __________　{words.date[lang]} __________
      </div>
      <div>
        {lang === 'hi'
          ? 'हर सवाल ख़ानों में कीजिए। कुछ मिटाइए मत।'
          : 'Do each sum in the boxes. Do not rub anything out.'}
      </div>
      <div class={`problems ${sums.length > 10 ? 'three' : 'two'}`}>
        {sums.map(([a, b], i) => {
          const width = String(a).length + 1;
          return (
            <div key={`${a}-${b}`} class="problem">
              <small>{n(i + 1)})</small>
              <div class="boxes" style={{ gridTemplateColumns: `repeat(${width},9mm)` }}>
                {['', String(a), String(b), ''].flatMap((line, y) =>
                  Array.from(n(line).padStart(width), (x, j) => (
                    <span class={y === 2 ? 'subtract' : ''} key={y * width + j}>
                      {y === 2 && !j ? '−' : x}
                    </span>
                  )),
                )}
              </div>
            </div>
          );
        })}
      </div>
      <div>
        {code}　{lang === 'hi' ? (version === 'A' ? 'पर्चा क' : 'पर्चा ख') : `Version ${version}`}
        {' · telltalesums.vercel.app'}
      </div>
      {lang === 'hi' && <small>{hindiNote}</small>}
    </section>
  );
}
export function Slips({ rows, sample }: { rows: Tomorrow[]; sample: boolean }) {
  const { w, t, n } = useBook();
  return (
    <div class="slips">
      {rows.map((row) => (
        <section key={row.child} class="slip">
          <div>
            {w('roll')} {n(row.child)} {sample && <small> · {w('sample')}</small>}
          </div>
          <div>
            {t('First do this one', 'पहले यह कीजिए')}　<b>{n(row.sum.join(' − '))}</b>
          </div>
          <div>{t('Then these', 'फिर ये')}</div>
          {row.then.map((s) => (
            <div key={s.join()}>{n(s.join(' − '))} = _______</div>
          ))}
        </section>
      ))}
    </div>
  );
}
/** The fold table: roll, sum, the answer written beforehand, the right answer. Used on screen and on paper. */
export function Strip({ rows }: { rows: Tomorrow[] }) {
  const { w, n, t } = useBook();
  return (
    <table>
      <colgroup>
        <col />
        <col />
        <col />
        <col />
      </colgroup>
      <thead>
        <tr>
          <th>{w('roll')}</th>
          <th>{w('sum')}</th>
          <th>{w('unchanged')}</th>
          <th>{t('Right', 'सही')}</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.child}>
            <td>{n(r.child)}</td>
            <td>{n(r.sum.join(' − '))}</td>
            <td>{n(r.expected ?? '')}</td>
            <td>{n(r.right)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
export function Fold({ rows, sample }: { rows: Tomorrow[]; sample: boolean }) {
  const { w, t } = useBook();
  return (
    <div class="folds">
      {Array.from({ length: Math.max(1, Math.ceil(rows.length / 40)) }, (_, i) => (
        <section class="fold" key={i * 40}>
          <div>
            <b>{w('tomorrow')}</b> {sample && w('sample')} · {w('date')} ______
          </div>
          <div>
            {t('Fold this strip back before class.', 'कक्षा से पहले यह पट्टी पीछे मोड़ लीजिए।')} {w('listed')}
          </div>
          <div class="strip">
            <Strip rows={rows.slice(i * 40, i * 40 + 40)} />
          </div>
          <div>
            {t(
              'If right, move on. If predicted, check the working. Otherwise ask how.',
              'सही हो तो आगे बढ़िए। अनुमान मिले तो कॉपी देखिए। अलग हो तो तरीका पूछिए।',
            )}
          </div>
          <div>{w('change')} (VanLehn 1982, p. 30)</div>
          <div>{t('Written beforehand and right　___ of ___', 'पहले लिखे अनुमान सही निकले　___ में से ___')}</div>
        </section>
      ))}
    </div>
  );
}
