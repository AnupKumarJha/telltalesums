import { readdirSync, readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { lessons, methods } from '../src/core/index.ts';
import { notes } from '../src/proof/reference.ts';
import { words } from '../src/web/words.ts';

it('leaves no wide space at the end of a line, where the compiler drops it and joins two words', () => {
  const dir = new URL('../src/web/', import.meta.url);
  for (const file of readdirSync(dir).filter((f) => f.endsWith('.tsx')))
    expect(readFileSync(new URL(file, dir), 'utf8'), file).not.toMatch(/[\u3000\u00a0]\n/);
});
it('keeps bilingual wording about the work', () => {
  for (const pair of [
    ...Object.values(words),
    ...Object.values(notes),
    ...methods.map((m) => m.words),
    ...lessons.flatMap((l) => [
      { en: l.en.title, hi: l.hi.title },
      { en: l.en.prompt, hi: l.hi.prompt },
    ]),
  ]) {
    expect(pair.en).toBeTruthy();
    expect(pair.hi).toMatch(/[अ-ह]/);
    expect(`${pair.en} ${pair.hi}`).not.toMatch(
      /\b(bug|weak|poor|fail|misconception|diagnosis|deficit)\b|error pattern|गलती करने वाला|कमज़ोर/i,
    );
  }
  for (const m of methods) {
    expect(m.words.en.length).toBeLessThanOrEqual(110);
    expect(m.words.en).not.toContain('.');
    expect(lessons.some((l) => l.id === m.lesson)).toBe(true);
  }
});
