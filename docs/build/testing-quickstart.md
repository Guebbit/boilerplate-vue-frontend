---
type: task
audience: [developer]
---

# Testing — Quick Start

Everything you can run, what each answers, and what it costs. Start here; the pages linked from
each row go deeper.

## The 30-second version

```bash
npm run test:unit -- src/modules/notes        # one module, unit-level, seconds
npm run test:unit                             # every unit test
npm run test:report                           # WHERE the time and the failures are, per module
npm run complete                              # the whole gate, exactly as CI runs it
```

If you change one module, the first line is the loop you want. If a build went red and you want to
know _which domain_, the third line is the one.

## Every command, and when to reach for it

| Command                        | Answers                                                   | Gate?             |
| ------------------------------ | --------------------------------------------------------- | ----------------- |
| `test:unit -- <path>`          | Did I break the module I'm editing?                       | —                 |
| `test:unit`                    | Did I break a unit anywhere?                              | ✅                |
| `test:unit:ci` + `test:report` | Which module owns the failure, and where did the time go? | ✅ (prints in CI) |
| `test:mutation`                | Do the tests **notice** when the source is wrong?         | ❌ nightly        |
| `complete`                     | All of the gate, in CI's order                            | —                 |

What each costs, dated: [Test timings](./testing-and-docs-gates.md#test-timings).

`test:unit:ci` is what the `test-unit` CI job actually runs — the unit run with two reporters (the
log and the JSON report) in one vitest invocation. Reach for the individual commands above locally.

## Running one thing

**One module's unit tests** — the path is the filter:

```bash
npm run test:unit -- src/modules/notes
npm run test:unit -- src/modules/notes/tests/publication.spec.ts
```

**Watch mode** — the runners' own flags, no script needed:

```bash
npx vitest                          # watches everything
npx vitest src/modules/notes        # watches one module
```

## Reading a failure

`npm run test:report` reads the JSON a run wrote and answers the two questions a raw log cannot:

```
[test-report] 1094 tests in 72 suites — 1094 passed, 0 failed (8.6s of suite time)

  module           suites  tests  failed     time
  admin-key             1      5       0     0.1s
  notes                 4     34       0     0.1s
  (infrastructure)     30    771       0     6.1s

  slowest suites
      3.2s  tests/unit/app/router/router.spec.ts


  failures
  ✖ [notes] publication marks the note published
      src/modules/notes/tests/publication.spec.ts
      Error: expected 2 to be 3
```

It needs a JSON report to read, which `test:unit:ci` produces.

## Per-module suites

A module's unit specs live inside it, so deleting the module deletes them:

```
src/modules/notes/tests/
  provided.spec.ts           unit — vitest
  publication.spec.ts        unit
  record-targets.spec.ts     unit
```

The tier has no browser suite, so there is no a11y sweep or visual baseline to add.

## Related

- [Testing](./testing-and-docs.md) — the layers and why each exists
- [Mutation Testing](./mutation-testing.md)
