// Chrome integration paths for the built site, including the actual teacher keypad.
import { strict as assert } from 'node:assert';
import { readFile } from 'node:fs/promises';
import { chromium } from 'playwright-core';
import { fromCsv, fromFile, readClass, sampleBook } from '../lib/index.js';

const url = process.argv[2];
const browser = await chromium.launch({ channel: 'chrome', headless: true });
try {
  const p = await browser.newPage({
    viewport: { width: 360, height: 640 },
    serviceWorkers: 'block',
    reducedMotion: 'reduce',
  });
  p.setDefaultTimeout(4000);
  const errors = [];
  p.on('pageerror', (e) => errors.push(e.message));
  const go = (path) => p.goto(new URL(path, url).href);
  const btn = (text) => p.getByRole('button', { name: text, exact: true });
  const key = (k) => p.keyboard.press(k);
  const tabTo = async (selector) => {
    for (let i = 0; i < 120; i++) {
      if (
        await p
          .locator(selector)
          .first()
          .evaluate((el) => document.activeElement === el)
      )
        return;
      await key('Tab');
    }
    throw Error(`Could not reach ${selector}`);
  };
  await go('/proof');
  const totals = { total: 286, match: 272, differs: 14, fail: 0 };
  const checkProof = async () => {
    await p.waitForFunction(() => document.documentElement.dataset.proof);
    assert.deepEqual(JSON.parse(await p.locator('html').getAttribute('data-proof')), totals);
    assert.equal(await p.locator('.proof tbody tr').count(), 22);
  };
  await checkProof();
  await btn('Run again').click();
  await checkProof();
  await p.locator('.language').click();
  await p.reload();
  await checkProof();
  assert.equal(await p.locator('html').getAttribute('lang'), 'hi');
  await p.evaluate(() => localStorage.clear());
  console.log('Browser Proof and rerun in English and Hindi agree with all published totals');
  await go('/');
  await tabTo('.flap');
  await key('Enter');
  assert.equal(await p.locator('.flap').getAttribute('aria-expanded'), 'true');
  await tabTo('.say button');
  await key('Enter');
  await tabTo('.choices button');
  await key('Enter');
  for (let i = 0; i < 4; i++) {
    if (i >= 2) assert.match(await p.locator('.leaf').innerText(), /Seal [a-f0-9]{8}/);
    await tabTo('form .row button:last-child');
    await key('Enter');
    if (i < 3) {
      await tabTo('.game .primary');
      await key('Enter');
    }
  }
  assert.match(await p.locator('.game').innerText(), /2 of 2/);
  await tabTo('a[href="./sheet"]');
  await key('Enter');
  await p.waitForURL('**/sheet');
  await tabTo('a.primary');
  await key('Enter');
  await p.waitForURL('**/class#*');
  await tabTo('.count');
  await key('ControlOrMeta+a');
  await key('3');
  await tabTo('.primary');
  await key('Enter');
  await p.waitForSelector('.entry');
  await key('Enter');
  await key('1');
  await key('2');
  await key('Backspace');
  await key('4');
  await key('Enter');
  await key('Enter');
  await p.waitForSelector('.ledger');
  await tabTo('.language');
  await key('Enter');
  assert.equal(await p.locator('html').getAttribute('lang'), 'hi');
  assert.equal(await p.locator('.ledger tbody tr').count(), 3);
  const saved = async () => fromFile(await p.evaluate(() => localStorage.getItem('telltale.book')));
  assert.equal((await saved()).children[1].answers[0], '14');
  console.log('Keyboard through four turns, sheet, three rolls and Hindi groups');
  // Digits go where the focus is, and Enter opens a focused sum before it ends the child.
  await p.evaluate(() => localStorage.clear());
  await go('/class');
  await btn('Start entering').click();
  await p.locator('[data-cell="0"]').focus();
  await p.keyboard.type('125');
  await key('Tab');
  await p.keyboard.type('913');
  await key('Tab');
  await key('Enter');
  assert.deepEqual((await saved()).children[0].answers.slice(0, 3), ['125', '913', 'right']);
  assert.equal((await saved()).open, 2);
  await tabTo('.keyarea > div + div button');
  await key('Enter');
  await key('ArrowRight');
  await p.keyboard.type('7');
  await key('ArrowLeft');
  await key('ArrowLeft');
  await key('Backspace');
  await key('Enter');
  assert.deepEqual((await saved()).children[0].answers.slice(0, 5), ['125', 'right', null, '7', 'right']);
  assert.equal((await saved()).at, 1);
  console.log('Type, Tab, type keeps two answers. Left empty and arrows stay on their own sums');
  await p.evaluate(() => localStorage.clear());
  await go('/class');
  await btn('Start entering').click();
  const sample = sampleBook();
  let taps = 0;
  const tap = async (loc) => {
    await loc.click();
    taps++;
  };
  for (const [i, row] of sample.children.entries()) {
    if (i === 0)
      assert.ok(
        await p.evaluate(
          () => document.querySelector('.entry').getBoundingClientRect().bottom <= innerHeight,
        ),
      );
    if (row.absent) await tap(btn('Absent'));
    else
      for (const [j, x] of row.answers.entries()) {
        if (x === 'right') continue;
        await tap(p.locator(`[data-cell="${j}"]`));
        if (!x) {
          await tap(btn('Left empty'));
          continue;
        }
        if (i % 5 === 2) {
          await p.locator('.pad button').first().click();
          await btn('Erase').click();
        }
        for (const d of x) await tap(p.locator('.pad').getByText(d, { exact: true }));
        if (i === 6 && j === 5) {
          await p.reload();
          await btn('Carry on').click();
          assert.equal((await saved()).draft, x);
        }
      }
    await tap(btn(i === 34 ? 'See groups' : 'Next child'));
  }
  await p.waitForSelector('.ledger');
  assert.equal(taps, 520);
  const actual = await saved();
  assert.deepEqual(readClass(actual), readClass(sample));
  assert.equal(await p.locator('.slip').count(), 35);
  for (const slip of await p.locator('.slip').allTextContents())
    assert.doesNotMatch(slip, /lesson|method|fit|borrow|slip|score|rank/i);
  await p.locator('.ledger button').nth(6).click();
  assert.equal(await p.locator('.evidence .sum').count(), 10);
  assert.match(await p.locator('main').innerText(), /3 of 4 wrong answers/);
  await btn('Back').first().click();
  await btn('Back').first().click();
  await btn('Carry on').click();
  await p.locator('[data-cell="0"]').click();
  await key('9');
  await key('Escape');
  const [csv] = await Promise.all([p.waitForEvent('download'), btn('Save answers as CSV').click()]);
  const rows = fromCsv(await readFile(await csv.path(), 'utf8'));
  assert.equal(rows.children[34].answers[0], '9');
  await p.locator('main .row.space button').nth(1).click();
  await p.waitForSelector('.ledger');
  assert.equal((await saved()).children[34].answers[0], '9');
  p.on('dialog', (d) => d.accept());
  await btn('Clear this class').click();
  assert.equal(await p.evaluate(() => localStorage.getItem('telltale.book')), null);
  await go('/sheet');
  await btn('Sums you have already given').click();
  await p.locator('textarea').fill('२५३-११८, ४०३-१५८, ६२-२८, ८१-३८, १०२-८');
  await p.locator('a.primary').click();
  await btn('Start entering').click();
  assert.equal((await saved()).sums.length, 5);
  assert.deepEqual(errors, []);
  console.log('35 rolls, 520 base taps plus corrections, reload, evidence, clearing and own sums passed');
} finally {
  await browser.close();
}
