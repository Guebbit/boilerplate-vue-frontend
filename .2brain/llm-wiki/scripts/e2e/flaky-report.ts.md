---
source: scripts/e2e/flaky-report.ts
source_sha256: f2ffa1d0ae05adc9bca01f5490231d8f5f700f49e044de6fff16c16948940e09
context_sha256: e268aef91719a63f3febca80b227a9c63ba24ee22c6f70dc004a0ec36c8bb45f
generated_at: 2026-12-14T07:47:28.958803+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/e2e/flaky-report.ts

## Purpose
Collects and reports e2e tests that passed only after a retry. `cypress.config.ts` allows one retry in `cypress run`, which would otherwise let flaky tests go green silently. This module records those retry-passes to a shared file during the run and prints them at the end. It is deliberately fail-soft: flaky tests are surfaced as warnings and never fail the run.

## Key elements
- `FLAKY_REPORT_FILE`: the default report path, `reports/e2e/flaky.jsonl` at the repo root (under the gitignored `reports/`).
- `FlakyTest`: an entry with `spec`, `title` (full title, levels joined with ` › `) and `attempts` (at least 2).
- `TestResultLike`: the slice of a Cypress test result this module reads (`title[]`, `state`, `attempts[]`).
- `flakyTestsIn(spec, tests)`: keeps tests whose `state` is `passed` and that have more than one attempt, mapped to `FlakyTest`.
- `recordFlakyTests(entries, file?)`: appends one JSON object per line. It does nothing for an empty list, and otherwise creates the directory if needed.
- `resetFlakyReport(file?)`: deletes the previous report (`rmSync` with `force`) so a run reports only its own retries.
- `readFlakyTests(file?)`: parses the file back. It returns `[]` if the file is missing and silently skips lines that fail to parse.
- `formatFlakyReport(entries, annotate)`: builds the output lines, a header plus one line per test. With `annotate` set, each line is a GitHub `::warning file=...,title=Flaky e2e test::...` annotation. Otherwise it is a plain `  - spec › title (attempt N)` line. It returns `[]` for no entries.
- `printFlakyReport(file?)`: reads the report, writes the lines with `console.warn`, and returns the entry count. It enables annotations when `GITHUB_ACTIONS === 'true'`.

## Relationships
- `cypress.config.ts`: the header comment names its `after:spec` hook as the producer, using `flakyTestsIn` and `recordFlakyTests`. The same comment says the config's one-retry setting is what this module compensates for.
- `scripts/e2e/run-shards.ts` and `scripts/e2e/report-flaky.ts`: these are consumers. The header says "the runners print the list at the end of the run", and the exports (`resetFlakyReport`, `printFlakyReport`) suit that role. This file does not import them.
- `tests/unit/scripts/e2e/flaky-report.spec.ts`: unit tests for this module. The `file` parameters on the functions exist so tests can point at another path.

## Notes
- Four shards append to the same file at once. Each write is a single short `appendFileSync` of whole lines, which is what stops one shard's half-line from interleaving with another's.
- `readFlakyTests` casts parsed lines to `FlakyTest` without validating them, on the assumption that this module is the file's only writer.
- Retry-passes are warnings only, so they never turn a run red.
