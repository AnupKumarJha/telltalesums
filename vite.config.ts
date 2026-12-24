import { resolve } from 'node:path';
import preact from '@preact/preset-vite';
import { defineConfig, type Plugin } from 'vite';
import catalogue from './data/catalogue.json' with { type: 'json' };
import * as reference from './src/proof/reference.ts';

// Keep published tables readable in the page source. No extra requests or generated source files.
const siteData: Plugin = {
  name: 'site-data',
  apply: 'build',
  load(id) {
    // Leave the full bibliography in the original download (?url). The site needs
    // page references and counts, but not another copy of the published answers.
    if (id === resolve(import.meta.dirname, 'data/catalogue.json')) {
      const methods = catalogue.methods.map((m) => ({
        ...m,
        // The right answer is top − bottom. No page reads it from here.
        example: { top: m.example.top, bottom: m.example.bottom, written: m.example.written },
        sources: m.sources.map((source) => ({
          report: source.report,
          page: source.page,
          seen: source.seen,
          examplePage: 'examplePage' in source ? source.examplePage : undefined,
        })),
      }));
      return JSON.stringify({ lessons: catalogue.lessons, methods });
    }
    if (id !== resolve(import.meta.dirname, 'src/proof/reference.ts')) return;
    return `export const { ${Object.keys(reference).join(', ')} } = JSON.parse(document.getElementById('references').textContent);`;
  },
  transformIndexHtml(_, context) {
    if (context.path !== '/proof.html') return;
    return [
      {
        tag: 'script',
        attrs: { type: 'application/json', id: 'references' },
        children: JSON.stringify(reference).replaceAll('<', '\\u003c'),
        injectTo: 'body',
      },
    ];
  },
};

export default defineConfig({
  base: './',
  plugins: [preact(), siteData],
  build: {
    target: 'es2022',
    assetsInlineLimit: 0,
    rollupOptions: {
      input: {
        index: resolve(import.meta.dirname, 'index.html'),
        class: resolve(import.meta.dirname, 'class.html'),
        sheet: resolve(import.meta.dirname, 'sheet.html'),
        methods: resolve(import.meta.dirname, 'methods.html'),
        '404': resolve(import.meta.dirname, '404.html'),
        proof: resolve(import.meta.dirname, 'proof.html'),
      },
    },
  },
  test: { include: ['tests/**/*.test.ts'], environment: 'node', pool: 'threads', maxWorkers: 2 },
} as import('vite').UserConfig);
