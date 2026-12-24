# Provenance

The code was written by AI coding assistants Claude from Anthropic and Codex from OpenAI under the maintainer’s direction in December 2026. Anup Kumar Jha is the maintainer. No domain expert has reviewed it yet. The Hindi was machine-drafted and still needs review by a native-speaking primary teacher.

The assistants used published descriptions, report scans, research notes, transcriptions and experimental implementations. The [source ledger](../data/SOURCES.md) distinguishes published observations, new rules, generated sheets and invented examples. No pupil records were collected. Page images were consulted for uncertain digits, including the two examples on pp. 39 and 41 of the 1985 catalogue. The complete transcription has not been independently checked by a person.

## Checks performed by machine

- The shared [proof list](../src/proof/checks.ts) compares the engine with printed answers and claims. [Validation](VALIDATION.md) records the differences, the frozen Python comparison and simulated errors. Agreement on examples used to build a rule says little about unseen work.
- Tests exercise ordinary arithmetic, borrowing, ties, blank cells, Hindi digits, damaged files, seeded sheets, predictions, entry corrections and recovery. The CLI can repeat the simulations. Simulated children are not real children.
- Two assistant reviews followed the build, one reading as a subject specialist and one as a teacher entering a class in Hindi. Cited pages of the 1982 report were re-read on the page images, which corrected two page references. Each cut-off of the reading rule was changed on purpose to see whether a test noticed; five changes went unnoticed, and [tests](../tests/thresholds.test.ts) now fail on each. A review by an assistant is not a review by a teacher or a researcher.
- Browser automation checked keyboard entry, correction and reload of an invented class, accessibility rules, layouts and PDF page counts. Screenshots and PDF renders were inspected by an assistant. This is a software check. No physical printer, classroom trial or evaluation with assistive technology users is represented.

The release is still in preparation. There is no claim of teaching effectiveness, adoption, endorsement or certification.
