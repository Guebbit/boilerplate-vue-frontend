---
source: tests/unit/scripts/e2e/live-shard.spec.ts
generated_at: 2026-12-14T09:18:05.714595+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/e2e/live-shard.spec.ts

## Purpose
Vitest spec for the nightly live-suite slicing logic. It checks that the slices together cover the whole suite exactly once, that heavy specs are spread across slices, and that invalid slice requests are rejected. It also runs the real `print-live-shard.ts` entry point to confirm the printed slices cover every existing spec.

## Key elements
- **`FILES` / `DURATIONS`**: Fixture of five fake spec file names with measured durations, heaviest first.
- **`liveShardFiles` tests**:
  - Every spec lands in exactly one slice.
  - The two heaviest specs go to different slices when splitting in two.
  - The partition is the same however the input is ordered.
  - With no durations, 5 files split 2 ways as 3 and 2.
  - Indexes `0`, `4` (of 3), `1.5`, and a total of `0` throw `RangeError`.
- **`liveShardSlices` tests**:
  - It returns the same partition as calling `liveShardFiles` for each index 1..N.
  - A total of `0` or `2.5` throws `RangeError`.
- **`parseSliceRequest` tests**:
  - `undefined`, `''`, and whitespace-only input give `undefined` ("no slicing").
  - `'antibot'` gives `{ kind: 'antibot' }`.
  - `' 3/5 '` gives `{ kind: 'slice', index: 3, total: 5 }`.
  - These inputs throw `RangeError`: `0/5`, `6/5`, `1/0`, `2`, `a/b`, `1/2/3`, `-1/5`, `Antibot`.
- **Entry-point test**: Runs `scripts/e2e/print-live-shard.ts all 8` through the repo's local `tsx` binary with `spawnSync`, once per `SESSION_MODES` entry via the `E2E_SESSION_MODE` env var. It expects exit status 0 and 8 output lines. The comma-joined files on those lines must equal the files that `globSync(FUNCTIONAL_SPEC_GLOBS)` finds in the repo root.

## Relationships
- `scripts/e2e/live-shard.ts`: Module under test. Provides `liveShardFiles`, `liveShardSlices`, and `parseSliceRequest`. The entry-point test also exercises the `print-live-shard.ts` script that sits alongside it.
- `scripts/e2e/cypress-spec-globs.ts`: Provides `FUNCTIONAL_SPEC_GLOBS`, which defines the "every spec" set the entry-point test compares against.
- `scripts/e2e/spec-durations.ts`: Provides `SESSION_MODES`, which parameterizes the entry-point test.

## Notes
- The entry-point test is an integration test. It needs the locally installed `tsx` binary and the real spec files on disk, and it resolves the repo root relative to the test file.
- Paths from `globSync` are normalized to `/` separators before comparison.
