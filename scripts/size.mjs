// Count each cached script once, including the catalogue, sheets and worker.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';

const files = readdirSync('dist', { recursive: true });
const bytes = files
  .filter((name) => name.endsWith('.js'))
  .reduce((n, name) => n + gzipSync(readFileSync(join('dist', name))).length, 0);
console.log(`All JavaScript including service worker, gzip · ${bytes} bytes`);
// Raised from 60 kB on 25 December 2026, to say on the first screen who the tool is for and to explain the keys.
if (bytes >= 61_000) throw new Error('JavaScript reached the 61 kB budget.');
