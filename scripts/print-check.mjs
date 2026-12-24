// Serve the built site, then pass its URL and optionally an output directory.
import { strict as assert } from 'node:assert';
import { join } from 'node:path';
import { chromium } from 'playwright-core';
import { sampleBook, sheets, toFile } from '../lib/index.js';

const [url, dir] = process.argv.slice(2);
const browser = await chromium.launch({ channel: 'chrome', headless: true });
let papers = 0;
try {
  for (const lang of ['en', 'hi'])
    for (const numerals of ['latin', 'devanagari']) {
      const p = await browser.newPage({ serviceWorkers: 'block' });
      p.setDefaultTimeout(5000);
      const book = sampleBook();
      book.children.push(...book.children.slice(0, 5));
      await p.addInitScript(
        (settings) => {
          for (const [key, value] of Object.entries(settings)) localStorage.setItem(`telltale.${key}`, value);
        },
        { lang, numerals, book: toFile(book) },
      );
      const pdf = async (mode, name) => {
        await p.evaluate(async (mode) => {
          document.body.dataset.print = mode;
          document.body.offsetHeight;
          await document.fonts.ready;
        }, mode);
        const bytes = await p.pdf({
          preferCSSPageSize: true,
          path: dir ? join(dir, `${name}-${lang}-${numerals}.pdf`) : undefined,
        });
        return (bytes.toString('latin1').match(/\/Type\s*\/Page\b/g) ?? []).length;
      };
      await p.goto(new URL('/sheet', url).href);
      await p.emulateMedia({ media: 'print' });
      for (const { digits, count, version, code } of sheets) {
        // Change the live controls even when the print stylesheet hides them.
        await p.evaluate(
          ([d, c]) => {
            const [digits, count] = document.querySelectorAll('.screen select');
            for (const [field, value] of [
              [digits, d],
              [count, c],
            ]) {
              field.value = String(value);
              field.dispatchEvent(new Event('change', { bubbles: true }));
            }
          },
          [digits, count],
        );
        await p.waitForFunction(
          ({ version, code }) => document.querySelector(`.paper.${version}`)?.textContent.includes(code),
          { version, code },
        );
        assert.equal(await p.locator(`.paper.${version} .problem`).count(), count);
        assert.equal(await pdf(version, code), 1, `${code} ${lang} ${numerals}`);
        papers++;
      }
      await p.emulateMedia({ media: 'screen' });
      await p.goto(new URL('/class', url).href);
      await p.locator('.row button').nth(1).click();
      await p.waitForSelector('.ledger');
      await p.emulateMedia({ media: 'print' });
      const count = await pdf('report', 'register');
      assert.equal(count, 1);
      assert.equal(await p.locator('.ledger tbody tr').count(), 40);
      assert.equal(await pdf('fold', 'fold'), 1, '40-roll fold');
      assert.equal(await pdf('slips', 'slips'), 7, 'six slips per sheet');
      console.log(lang, numerals, 'register pages', count, 'fold 1, slips 7');
      await p.close();
    }
} finally {
  await browser.close();
}
console.log(papers, 'individual sheets, one page each');
