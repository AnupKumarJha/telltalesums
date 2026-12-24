// Keep the upstream licence notices with the files served or installed.
import { readFileSync, writeFileSync } from 'node:fs';

export function notices(directory, packages) {
  const text = packages.map((name) => `${name}\n\n${readFileSync(`node_modules/${name}/LICENSE`, 'utf8')}`);
  writeFileSync(`${directory}/notices.txt`, text.join('\n\n'));
}
