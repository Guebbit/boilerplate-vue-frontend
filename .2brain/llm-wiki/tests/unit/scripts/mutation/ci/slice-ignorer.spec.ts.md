---
source: tests/unit/scripts/mutation/ci/slice-ignorer.spec.ts
source_sha256: c5683d4e6247c1e5aa302ac63570b9fb0d7c370a1354e8700090c8292342e0e1
context_sha256: f657b0049b2b144a3e533e04231c9b01db55590ef8fbc73d206c0082547f54b4
generated_at: 2026-12-19T04:47:08.385104+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/mutation/ci/slice-ignorer.spec.ts

## Purpose
Unit tests for `scripts/mutation/ci/slice-ignorer.ts`, the Stryker ignorer that narrows a mutation run to a line slice. Per the header comment, a real Stryker run showed the whole-file result equals the merged slices (2026-09-30). These tests pin the two decisions that proof rests on: a node that "touches" the slice stays in, and no slice means the ignorer does nothing.

## Key elements
- `node(start, end)`: helper that builds a location object `{ start: { line }, end: { line } }` with 1-based lines.
- `pluginWith(slice)`: helper that sets `MUTATION_SLICE` with `vi.stubEnv`, calls `vi.resetModules()`, dynamically re-imports the module, and returns `strykerPlugins[0].value.shouldIgnore`. The reset and re-import are needed because the module reads the variable once, at load. Passing `undefined` deletes the variable.
- `afterEach`: calls `vi.unstubAllEnvs()`.
- `describe('parseSlice')`:
  - `undefined` and `''` give `undefined`.
  - `'120-240'` and `' 7-7 '` parse to an inclusive `{ from, to }`.
  - `'abc'`, `'12'`, `'0-5'`, `'9-3'` and `'1-2-3'` throw an error matching `/MUTATION_SLICE/`. The test title says this is "rather than mutating the whole file".
- `describe('outsideSlice')`, using the slice 10–20:
  - A node that ends before the slice or starts after it is outside.
  - A node that touches the slice by a single line stays in.
  - A node that spans the whole slice stays in.
  - A missing location (`undefined` or `null`) is never ignored.
- `describe('the ci-slice plugin')`:
  - With `MUTATION_SLICE=10-20`, a node at lines 30–40 returns `SLICE_IGNORE_REASON`. A node at lines 15–16 returns `undefined`.
  - With `MUTATION_SLICE` unset, nothing is ignored.

## Relationships
- Imports `parseSlice`, `outsideSlice`, `SLICE_IGNORE_REASON`, `strykerPlugins` and the `IgnorerPath` type from `scripts/mutation/ci/slice-ignorer.ts`, which is the only module under test.

## Notes
- The plugin tests need fresh module copies. Without `resetModules`, the cached module would keep the first `MUTATION_SLICE` value.
- A test title calls `SLICE_IGNORE_REASON` the reason "`merge.ts` looks for". The test only asserts the constant is returned.
- The spanning-node case is described as the "edge node both neighbours test". A node at a slice boundary is therefore kept by both adjacent slices.
