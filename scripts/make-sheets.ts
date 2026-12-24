// Rebuild the selected papers from their recorded seeds.
import rows from '../data/sheets.json' with { type: 'json' };
import { type Digits, designSheet } from '../src/core/index.ts';

console.log(
  JSON.stringify(
    rows.map(({ level, n, seed }) => {
      const { a: A, b: B } = designSheet({ digits: level as Digits, count: n, seed });
      return { level, n, seed, A, B };
    }),
  ),
);
