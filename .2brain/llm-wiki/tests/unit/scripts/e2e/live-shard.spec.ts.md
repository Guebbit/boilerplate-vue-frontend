---
source: tests/unit/scripts/e2e/live-shard.spec.ts
source_sha256: fec3a847b4d5170ac9143b893b6c2d9fad389f230d168eea89c5075af4b0c1c5
context_sha256: bd0795056faa044434d8a2315154767f4ec91478a346b6d7e426b98bde05b557
generated_at: 2026-12-15T05:39:02.023310+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/e2e/live-shard.spec.ts

## Purpose
Vitest spec for the nightly live-test sharding logic. It checks that the slices together cover the whole Cypress suite exactly once, that the split is deterministic and balanced by duration, and that invalid slice requests are rejected.

## Key elements
- **`liveShardFiles` tests**:
  - Every spec lands in exactly one slice.
  - The two heaviest fixture specs (durations 100 and 60) go to different slices.
  - The partition doesn't depend on input order.
  - A suite with no recorded durations still splits (3 files and 2 files for 2 slices).
  - Slice indexes and totals that are out of range or non-integer (`0/3`, `4/3`, `1.5/3`, `1/0`) throw `RangeError`.
- **`liveShardSlices` tests**:
  - The result equals calling `liveShardFiles` for each index in turn.
  - A slice count that is zero or non-integer throws `RangeError`.
- **`parseSliceRequest` tests**:
  - `undefined`, an empty string, or whitespace returns `undefined`, meaning no slicing.
  - `'antibot'` returns `{ kind: 'antibot' }`.
  - `' 3/5 '` returns `{ kind: 'slice', index: 3, total: 5 }`.
  - Malformed values throw `RangeError`: `0/5`, `6/5`, `1/0`, `2`, `a/b`, `1/2/3`, `-1/5`, and `Antibot`.
- **Entry-point test**: runs the `print-live-shard.ts` script with `all 8` through the `tsx` binary using `spawnSync`, once for each mode in `SESSION_MODES` (set through `E2E_SESSION_MODE`). It expects exit status 0, 8 output lines, and the comma-joined files to equal the files globbed from `FUNCTIONAL_SPEC_GLOBS`.
- **Fixtures**: `FILES` (five fake specs) and `DURATIONS` (100, 60, 50, 10, 5).

## Relationships
- `scripts/e2e/live-shard.ts`: the module under test. It supplies `liveShardFiles`, `liveShardSlices` and `parseSliceRequest`.
- `scripts/e2e/cypress-spec-globs.ts`: supplies `FUNCTIONAL_SPEC_GLOBS`. The entry-point test globs these patterns to get the real spec list it compares against.
- `scripts/e2e/spec-durations.ts`: supplies `SESSION_MODES`, which parametrizes the entry-point test.

## Notes
- The entry-point test is an integration check. It runs the real script against the real repo spec files, so it depends on the `tsx` binary being installed in the repo's `node_modules`. Glob results are normalized to `/` separators before comparison.
- It uses `toSorted`, `toReversed`, `fs.globSync` and `import.meta.dirname`, so it needs a recent Node version.
