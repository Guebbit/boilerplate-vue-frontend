---
source: tests/unit/scripts/e2e/live-shard.spec.ts
generated_at: 2026-12-14T12:34:05.189976+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/e2e/live-shard.spec.ts

## Purpose
Vitest unit tests for the nightly live-suite splitting logic. They check that the slices together cover the whole Cypress suite exactly once, and that malformed slice requests are rejected. The last block also runs the real CLI entry point (`print-live-shard.ts`) as a subprocess.

## Key elements
- **`FILES` / `DURATIONS`**: fixtures of five fake spec file names (`a.cy.ts` through `e.cy.ts`) with measured durations, heaviest first. They are not real files.
- **`liveShardFiles` tests**:
  - Every spec lands in exactly one slice.
  - The two heaviest specs go to different slices.
  - The partition is the same whatever order the input is in.
  - A suite with no recorded durations still splits (3 files and 2 files for 2 slices).
  - Slice index or total values of `0`, out of range, non-integer, or total `0` throw `RangeError`.
- **`liveShardSlices` tests**: it equals calling `liveShardFiles` once per slice, and it throws `RangeError` for a count that isn't a positive integer (`0`, `2.5`).
- **`parseSliceRequest` tests**:
  - `undefined`, `''` and whitespace-only input give `undefined`, meaning no slicing.
  - `'antibot'` gives `{ kind: 'antibot' }`.
  - `' 3/5 '` gives `{ kind: 'slice', index: 3, total: 5 }`.
  - Malformed values throw `RangeError`: `0/5`, `6/5`, `1/0`, `2`, `a/b`, `1/2/3`, `-1/5`, `Antibot`.
- **Entry-point test**: for each mode in `SESSION_MODES`, it spawns the `tsx` binary from the repository's installed dependencies, running the `print-live-shard.ts` script in `scripts/e2e` with arguments `all 8` and `E2E_SESSION_MODE` set. It then checks the following:
  - The exit status is 0.
  - There are 8 output lines.
  - The comma-separated files printed across all lines equal the files `globSync(FUNCTIONAL_SPEC_GLOBS)` finds on disk.

## Relationships
- `scripts/e2e/live-shard.ts`: the module under test. It supplies `liveShardFiles`, `liveShardSlices` and `parseSliceRequest`. The entry-point script it is paired with is run through `tsx` in the last block but is not imported.
- `scripts/e2e/cypress-spec-globs.ts`: supplies `FUNCTIONAL_SPEC_GLOBS`, the ground truth for which specs exist on disk.
- `scripts/e2e/spec-durations.ts`: supplies `SESSION_MODES`, which parametrizes the entry-point test.

## Notes
- The entry-point test needs the installed `tsx` binary and the real repository spec files. It depends on the working tree, not only on fixtures.
- Windows path separators in glob results are normalized to `/` before comparison.
- Output is compared sorted, so the test checks coverage and uniqueness, not ordering.
