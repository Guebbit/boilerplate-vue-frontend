---
source: tests/unit/scripts/e2e/flaky-report.spec.ts
source_sha256: 5e1d166395b8791ebeb78b4564b833e3e52a2156eba114a17eedac8017c96a9b
context_sha256: c7966cebd456bedc10bf542150ab88ee0471532e7b003627e5ca06983cf88f5b
generated_at: 2026-12-14T12:33:35.694291+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/e2e/flaky-report.spec.ts

## Purpose
Vitest unit tests for `scripts/e2e/flaky-report.ts`, which produces the list of e2e tests that passed only on a retry. The tests pin down the filter (a first-attempt pass and a final failure are both *not* flaky) and the file round trip. File I/O runs against temp paths, never the real `reports/` directory.

## Key elements
- `scratch` / `reportFile()` — helper that creates a fresh temp directory and returns a path to `nested/flaky.jsonl` inside it. An `afterEach` hook removes every directory it created.
- `ENTRY` — a sample `FlakyTest` (a spec path, title `cart › adds`, 2 attempts) shared by the cases.
- `flakyTestsIn` tests:
  - A test that passed on a later attempt is kept. Its title array is joined with ` › `, and `attempts` is the attempt count.
  - A first-attempt pass and an all-attempts failure are both dropped.
- Report file tests (`recordFlakyTests`, `readFlakyTests`, `resetFlakyReport`):
  - Entries accumulate across writes, which models concurrent shards appending.
  - Recording an empty list leaves nothing to read back.
  - After a reset, the file reads back as empty.
  - A line that can't be parsed (`{not json`) is skipped rather than thrown on.
- `formatFlakyReport` tests:
  - Returns `[]` when nothing was flaky.
  - In CI, returns a header line (`[e2e] 1 test(s) passed only on a retry — flaky, not green:`) plus one `::warning file=...,title=Flaky e2e test::` GitHub annotation per test.
  - Outside CI, each test is a plain `  - spec › title (attempt N)` line.

## Relationships
Imports `flakyTestsIn`, `formatFlakyReport`, `readFlakyTests`, `recordFlakyTests`, `resetFlakyReport` and the `FlakyTest` type from `scripts/e2e/flaky-report.ts`. That file is the only module under test.

## Notes
- The file format is JSON Lines. Because `readFlakyTests` skips bad lines, a partially written or corrupt line does not break reporting.
- `recordFlakyTests` writes into a `nested/` subdirectory that doesn't exist beforehand. The tests therefore cover the parent directory being created on write.
- The second argument to `formatFlakyReport` is a CI flag. It switches between GitHub annotations and plain output.
