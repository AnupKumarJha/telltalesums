# Contributing

Use invented examples only. Never upload pupil work, class files, roll numbers or screenshots from a real class.

1. **A case where the tool is wrong.** Open an issue with the input, what you expected and where the right answer is
   published. If it is right, it becomes a permanent check on the Proof page.
2. **Domain review.** If you work in this field, read `docs/VALIDATION.md` and `docs/LIMITS.md` and tell us what we missed.
3. **Language review.** Hindi text was drafted by machine and needs native readers.
4. Code. Pick an item from `ROADMAP.md` or an open issue and say you are taking it.

## Set up

```sh
npm ci
npm run dev      # the site, with live reload
npm run verify   # lint, types, tests, build and proof: what a pull request must pass
```

Use Node 24. There is no server, database or API key.

## Rules for changes

- A change in behaviour needs a test. A change to a formula needs a check in `src/proof/checks.ts` with the published
  source of the expected value.
- Never widen a tolerance to make a check pass. Find out why it differs.
- `src/core/` stays free of the DOM, the network and the clock.
- Do not add trackers, remote fonts or anything that sends a user's data off their device.
- Data files need an entry in `data/SOURCES.md` with origin and licence.

By contributing you agree that your code is licensed under Apache-2.0 and original data and documentation under CC BY 4.0.
