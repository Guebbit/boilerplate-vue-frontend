---
source: scripts/e2e/flaky-report.ts
source_sha256: f2ffa1d0ae05adc9bca01f5490231d8f5f700f49e044de6fff16c16948940e09
context_sha256: 31764a321f1344e83e5489a89e3d9586a913f831f9ca1e7b0922e78f12177793
generated_at: 2026-12-14T09:35:08.295350+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/e2e/flaky-report.ts

## Purpose
Collects and reports e2e tests that passed only after a retry. Cypress is configured to allow one retry in `cypress run`, which would otherwise let flaky tests go green silently. This module records each retry-pass to a shared file and prints the list at the end of the run. It is deliberately fail-soft: it surfaces warnings but never fails the run.

## Key elements
- `FLAKY_REPORT_FILE` — absolute path to `reports/e2e/flaky.jsonl` (under the gitignored `reports/`).
- `FlakyTest` — `{ spec, title, attempts }` for one retry-passed test (`attempts` is always at least 2).
- `TestResultLike` — the minimal slice of a Cypress test result the module reads (`title[]`, `state`, `attempts[]`).
- `flakyTestsIn(spec, tests)` — filters tests with `state === 'passed'` and more than one attempt. Titles are joined with ` › `.
- `recordFlakyTests(entries, file?)` — appends one JSON object per line to the report. It writes nothing, and creates no directory, for an empty list.
- `resetFlakyReport(file?)` — deletes the report so a run reports only its own retries.
- `readFlakyTests(file?)` — reads the report back, returning `[]` if the file is missing. Lines that fail to parse are skipped.
- `formatFlakyReport(entries, annotate)` — builds the output lines: a header plus one line per test. With `annotate` set, each line is a GitHub `::warning file=...,title=Flaky e2e test::...` annotation. Otherwise it is a plain `  - spec › title (attempt N)` list. It returns `[]` when there are no entries.
- `printFlakyReport(file?)` — reads the report, prints it with `console.warn` (annotations are enabled when `GITHUB_ACTIONS === 'true'`), and returns the entry count.

## Relationships
- `cypress.config.ts` — per the header comment, it allows the one retry. Its `after:spec` hook is what records retry-passes via `flakyTestsIn` and `recordFlakyTests`.
- `scripts/e2e/run-shards.ts` and `scripts/e2e/report-flaky.ts` — the header says "the runners print the list at the end of the run", with four shards writing to the same file. The code shows these are the intended consumers of `resetFlakyReport` and `printFlakyReport`.
- `tests/unit/scripts/e2e/flaky-report.spec.ts` — the unit tests for this module. The optional `file` parameters exist so tests can point elsewhere.
- `src/modules/locales/tests/use-dictionary-aggregation.spec.ts` — no direct interaction is visible in this file. It is presumably a spec whose results could be reported.

## Notes
- The report uses JSONL with short `appendFileSync` writes so that concurrent shards cannot interleave partial lines.
- A run must call `resetFlakyReport` first, or entries from the previous run will be reported.
- `readFlakyTests` casts parsed lines to `FlakyTest` without validating them. It relies on this module being the file's only writer.
- `printFlakyReport` writes with `console.warn` and returns only a count. Deciding what to do with that count is left to the caller.
