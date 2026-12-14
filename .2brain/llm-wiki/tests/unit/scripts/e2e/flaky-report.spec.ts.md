---
source: tests/unit/scripts/e2e/flaky-report.spec.ts
generated_at: 2026-12-14T09:17:35.650670+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/e2e/flaky-report.spec.ts

## Purpose
Vitest unit tests for `scripts/e2e/flaky-report.ts`, which lists e2e tests that passed only on a retry. The tests protect the core filter: a first-attempt pass and a test that failed every attempt are both *not* flaky, and reporting either would bury the signal the report exists to surface. File I/O is exercised against temp directories, never the real `reports/` directory.

## Key elements
- **`reportFile()`**: helper that makes a fresh temp directory and returns a `nested/flaky.jsonl` path inside it. The nesting lets the tests check that the writer creates missing directories.
- **`scratch` + `afterEach`**: track the temp directories each case creates and remove them after the case.
- **`ENTRY`**: shared `FlakyTest` fixture (spec `tests/e2e/specs/a.cy.ts`, title `cart › adds`, 2 attempts). The spec path is only a string in the fixture, not a reference to a real file.
- **`flakyTestsIn` tests**:
  - A test that passed on a later attempt is kept, with its title array joined as `a › b` and its attempt count.
  - A first-attempt pass and an all-attempts failure are dropped.
- **Report file tests** (`recordFlakyTests`, `readFlakyTests`, `resetFlakyReport`):
  - Entries accumulate across writes, as concurrent shards append them.
  - Recording an empty list leaves the report empty when read back.
  - A reset returns the report to empty.
  - A malformed JSON line is skipped instead of throwing, and valid entries are still returned.
- **`formatFlakyReport` tests**:
  - No flaky tests produces no output lines.
  - In CI, the output is a header line (`[e2e] 1 test(s) passed only on a retry — flaky, not green:`) followed by a `::warning file=…,title=Flaky e2e test::…` GitHub annotation per test.
  - Outside CI, each test is listed as `  - <spec> › <title> (attempt N)`.

## Relationships
Imports `flakyTestsIn`, `formatFlakyReport`, `readFlakyTests`, `recordFlakyTests`, `resetFlakyReport` and the `FlakyTest` type from `scripts/e2e/flaky-report.ts`, the only module under test.

## Notes
- The file is `.jsonl`, with one entry per line. This is how the tests simulate concurrent shards appending to one report.
- The second argument of `formatFlakyReport` is a boolean that selects CI (GitHub annotation) or plain output.
- The "creates nothing" test title says no file is created. The assertion only checks that `readFlakyTests` returns `[]`, so it does not verify that no file exists.
