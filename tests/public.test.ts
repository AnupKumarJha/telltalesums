// What a visitor reads before the tool runs: the page source, the README and the public notes.
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { words } from '../src/web/words.ts';

const read = (file: string) => readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');

it('gives a pasted link the same title the open page has', () => {
  for (const [file, key] of [
    ['index', 'home'],
    ['sheet', 'sheet'],
    ['class', 'class'],
    ['methods', 'methods'],
    ['proof', 'proof'],
    ['404', 'missing'],
  ] as const) {
    const title = `${words[key].en} · Telltale Sums`;
    expect(read(`${file}.html`)).toContain(`<title>${title}</title>`);
    expect(read(`${file}.html`)).toContain(`property="og:title" content="${title}"`);
  }
});
it('says on the first screen what the tool reads and who it is for', () => {
  expect(`${words.heading.en} ${words.purpose.en}`).toMatch(/wrong subtraction answers.*teachers.*lesson/i);
  expect(`${words.heading.hi} ${words.purpose.hi}`).toMatch(/घटाव के ग़लत उत्तर.*शिक्षकों.*पाठ/);
});
it('does not call a released version unreleased', () => {
  const { version } = JSON.parse(read('package.json'));
  expect(read('CHANGELOG.md')).toMatch(
    new RegExp(`^## ${version.replaceAll('.', '\\.')} · \\d{4}-\\d\\d-\\d\\d$`, 'm'),
  );
  expect(read('CITATION.cff')).toContain(`version: ${version}`);
  for (const file of ['README.md', 'docs/PROVENANCE.md', 'docs/DPG.md'])
    expect(read(file), file).not.toMatch(/unreleased|pending release|in preparation|is public\b/i);
});
