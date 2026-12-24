# Sources and rights

The project transcribed facts from the following PDFs on 24 December 2026. No source PDF, report prose or page image is distributed. Public access does not grant a reuse licence. Run `node scripts/fetch-sources.mjs` to download and verify local copies. Add `--big` for CBSE.

| Source | URL | Bytes | SHA-256 | Status |
|---|---|---|---|---|
| VanLehn 1985, ISL-12 | https://archive.org/download/DTIC_ADA169361/DTIC_ADA169361.pdf | 3,821,317 | `7578b8f16b883cf51a3a6d63f2400b5ffd7f36c9246b0d5214f7a32126106517` | copyright Xerox, "approved for public release": do not ship text |
| J. S. Brown, R. R. Burton, C. Hausmann, I. Goldstein, B. Huggins, M. Miller, *Aspects of a Theory for Automated Student Modelling*, BBN Report 3549, May 1977 | https://archive.org/download/DTIC_ADA043271/DTIC_ADA043271.pdf | 43,841,880 | `191b727efa49305e6b6e98aee5d3fe928d672dc34765788cdfa9fcf6eb5d3d5f` | do not ship text |
| VanLehn 1982, ED245880 | https://files.eric.ed.gov/fulltext/ED245880.pdf | 2,953,156 | `aa5d23a4eed89c7b0b07576d146c4a2bd4b4f7e4689633c96b4d20c3e308788e` | do not ship text |
| Tiwari, "प्राथमिक विद्यालय के तीसरी कक्षा के बच्चों द्वारा पूर्ण संख्या घटाव का त्रुटि पैटर्न", *Prathmik Shikshak* (NCERT), Oct 2025, pp. 106 to 113 | https://ejournals.ncert.gov.in/index.php/pp/article/download/5336/5084/9861 | 244,528 | `0b6cc42d96f68284c67e9f24674fc2dca8eef1a81cdd3fd0dbf129c698d5fa0c` | cite; do not ship |
| CBSE, *Numeracy Compendium*, Grade 2, Hindi (lesson G2.37, PDF p. 92) and English (PDF p. 90) | https://cbseacademic.nic.in/fln/pdf/Numeracy%20Compendium-Grade-2(Hindi).pdf and https://cbseacademic.nic.in/fln/pdf/Numeracy%20Compendium-Grade-2.pdf | 106,736,289 and 101,710,099 | `9dfb183659413e5980f3f73eb0219fe3c77b25a52ccdea18265eb250ded95ef5` and `c095a05742e34eb119ec40d7584a28d1e3ff83d4336df16ed542f321be029fd1` | cite; do not ship; the fetch script skips these unless `--big` |
| NCERT, *Ganit Mela* Class 3 (Hindi), ch. 12, pp. 152 to 153 | https://ncert.nic.in/textbook/pdf/chmm112.pdf | 6935855 | `383f10bb5e64ffe0ad70e8e99cb6bd6b09bf5bc81ee6e330d9beba52df998c18` | all rights reserved; used only to check words |


## Original files

Anup Kumar Jha and contributors license the original data and descriptions under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The rules and examples in [catalogue.json](catalogue.json) use new identifiers, lesson groupings and bilingual descriptions. Its source rows give the printed page, any different example page and counts where available. [observed-1982.json](observed-1982.json) records Appendix 2, pp. 43–46. The printed entries sum to 416 despite the heading of 417.

The proof [transcription](../src/proof/published.ts) uses printed page numbers. See also BBN Appendix 4 pp. 108–109, VanLehn 1982 pp. 2, 4, 5, 12 and 15–19 and the [three SHA-256 examples](https://csrc.nist.gov/projects/cryptographic-standards-and-guidelines/example-values). Only numerical facts and our own descriptions are used. NCERT and CBSE informed the Hindi terms. Hindi is machine-drafted and awaits teacher review.

[sheets.json](sheets.json) is reproducible with `node scripts/make-sheets.ts` on Node 24. [accuracy.json](accuracy.json) is the CLI's `check --json` output. [sample-class.json](sample-class.json) is invented with seed 35. The second engine is our independently written Python implementation. Its frozen outputs come from `python3 -I research/second-engine/freeze.py`.

[Proof notes](proof-text.json) are our own bilingual explanation of the simulations and published comparisons. Their figures are documented in [Validation](../docs/VALIDATION.md).

No code, translations or data from MalruleLib (non-commercial) or Malrule-Diagnose (no licence found) were used.

## Packaged software

The [lockfile](../package-lock.json) gives exact npm registry origins, versions and SHA-512 integrities. Preact and @noble/hashes are MIT licensed. Martel Sans and Kalam are self-hosted Fontsource packages under OFL 1.1. The build uses unchanged Latin and Devanagari WOFF2 subsets. These are their SHA-256 digests as installed on 24 December 2026.

```
38dbf8658c164cbed0cfa643fc3ec0ec4992e2eb7ae645e6d14fca49c4074e1a  node_modules/@fontsource/martel-sans/files/martel-sans-devanagari-400-normal.woff2
181c739febed9c1cf8c5fe0c197a35893b71b99f281f981a02a233141dd5da8e  node_modules/@fontsource/martel-sans/files/martel-sans-devanagari-700-normal.woff2
96336833e17c47e2d99aa3023d8e5ad74cd20a8e075e8783de0d8b37c02d6449  node_modules/@fontsource/martel-sans/files/martel-sans-latin-400-normal.woff2
4118181949d71ea29311a8717370c0dae74f3fad3af5926710102209e61a174b  node_modules/@fontsource/martel-sans/files/martel-sans-latin-700-normal.woff2
b79d6614aac600d3bf950ae2d6924f72725366d9b5cfb8e9ff88dbc5152044c0  node_modules/@fontsource/kalam/files/kalam-devanagari-400-normal.woff2
954410601a823f37e219f7930b7446f86afa15621326a7078d56fb9c910135cb  node_modules/@fontsource/kalam/files/kalam-latin-400-normal.woff2
```
