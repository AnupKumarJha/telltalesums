import { expect, it } from 'vitest';
import { lessons, methods } from '../src/core/index.ts';
import { notes } from '../src/proof/reference.ts';
import { words } from '../src/web/words.ts';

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
