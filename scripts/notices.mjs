// Keep the upstream licence notices with the files served or installed.
import { readFileSync, writeFileSync } from 'node:fs';

export function notices(directory, packages) {
  const text = packages.map((name) => {
    // Retain the copyright holder and licence, omit the optional contact address.
    const licence = readFileSync(`node_modules/${name}/LICENSE`, 'utf8').replace(
      / \([^()\s]+@[^()\s]+\)/g,
      '',
    );
    return `${name}\n\n${licence}`;
  });
  writeFileSync(`${directory}/notices.txt`, text.join('\n\n'));
}
