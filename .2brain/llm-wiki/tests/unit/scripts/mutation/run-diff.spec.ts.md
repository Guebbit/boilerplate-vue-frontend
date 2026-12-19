---
source: tests/unit/scripts/mutation/run-diff.spec.ts
source_sha256: c0549cb0d98b2cbd7b75732d90ad9b4b6651ccb2e33c855e90f071c6c8e273af
context_sha256: c47aa9a4e8eea1a8257bb52fcaffcba87c97c86cc2609ec888d4dd177fd96eba
generated_at: 2026-12-19T04:47:39.019611+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/mutation/run-diff.spec.ts

## Purpose
Unit tests for `runDiff` in `scripts/mutation/run-diff.ts`. They check which changed files a pull request's mutation run measures and how the result is judged. Git, Stryker and the ratchet are injected boundaries, so the tests start none of them.

## Key elements
- `mutableFile`: the first entry of `mutableFiles()`, with `'src/kernel/registry.ts'` as the fallback. The tests use it as a file that is known to be in scope.
- `boundaries(changed, overrides?)`: test helper. It builds a `DiffBoundaries` object with these defaults:
  - `changedSince` is a `vi.fn` that returns `changed`.
  - `mutate` is a `vi.fn` that resolves `true`.
  - `grade` returns `0`.
  - `overrides` replaces any of these. The helper returns `{ io, changedSince, mutate }` so tests can inspect the calls.
- Test cases in `describe('runDiff')`:
  - Only changed files that are in the mutation scope are passed to `mutate`. `README.md` and a `tests/unit/...` spec are excluded.
  - The base ref (e.g. `origin/core`) is passed through to `changedSince`.
  - If nothing in scope changed, `runDiff` resolves `0` and never calls `mutate`.
  - `runDiff` resolves with the ratchet's verdict, so `grade` returning `1` gives `1`.
  - If `mutate` resolves `false` (Stryker wrote no report), `runDiff` resolves `1` and `grade` is never called.

## Relationships
- `scripts/mutation/run-diff.ts`: the unit under test. The spec imports `runDiff` and the `DiffBoundaries` type.
- `scripts/mutation/mutate-scope.ts`: the spec imports `mutableFiles()` to pick a real in-scope file. That keeps the scope test tied to the actual scope list instead of a hard-coded path.

## Notes
- `runDiff` returns an exit-code-style number: `0` means pass and `1` means fail.
- Because of the fallback path, the first case relies on `src/kernel/registry.ts` being in scope if `mutableFiles()` is empty.
