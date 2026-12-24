import { createHash } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';

const sources = [
  [
    'v85',
    'https://archive.org/download/DTIC_ADA169361/DTIC_ADA169361.pdf',
    '7578b8f16b883cf51a3a6d63f2400b5ffd7f36c9246b0d5214f7a32126106517',
  ],
  [
    'b77',
    'https://archive.org/download/DTIC_ADA043271/DTIC_ADA043271.pdf',
    '191b727efa49305e6b6e98aee5d3fe928d672dc34765788cdfa9fcf6eb5d3d5f',
  ],
  [
    'v82',
    'https://files.eric.ed.gov/fulltext/ED245880.pdf',
    'aa5d23a4eed89c7b0b07576d146c4a2bd4b4f7e4689633c96b4d20c3e308788e',
  ],
  [
    'tiwari',
    'https://ejournals.ncert.gov.in/index.php/pp/article/download/5336/5084/9861',
    '0b6cc42d96f68284c67e9f24674fc2dca8eef1a81cdd3fd0dbf129c698d5fa0c',
  ],
  [
    'cbse-hi',
    'https://cbseacademic.nic.in/fln/pdf/Numeracy%20Compendium-Grade-2(Hindi).pdf',
    '9dfb183659413e5980f3f73eb0219fe3c77b25a52ccdea18265eb250ded95ef5',
  ],
  [
    'cbse-en',
    'https://cbseacademic.nic.in/fln/pdf/Numeracy%20Compendium-Grade-2.pdf',
    'c095a05742e34eb119ec40d7584a28d1e3ff83d4336df16ed542f321be029fd1',
  ],
  [
    'ncert',
    'https://ncert.nic.in/textbook/pdf/chmm112.pdf',
    '383f10bb5e64ffe0ad70e8e99cb6bd6b09bf5bc81ee6e330d9beba52df998c18',
  ],
];
await mkdir('.sources', { recursive: true });
for (const [id, url, expected] of sources) {
  if (id.startsWith('cbse') && !process.argv.includes('--big')) continue;
  const r = await fetch(url);
  if (!r.ok) throw new Error(id + ' HTTP ' + r.status);
  const bytes = Buffer.from(await r.arrayBuffer());
  if (createHash('sha256').update(bytes).digest('hex') !== expected)
    throw new Error(id + ' differs from the recorded source');
  await writeFile('.sources/' + id + '.pdf', bytes);
  console.log(id, 'verified');
}
