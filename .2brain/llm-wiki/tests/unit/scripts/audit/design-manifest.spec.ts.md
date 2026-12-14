---
source: tests/unit/scripts/audit/design-manifest.spec.ts
source_sha256: 503ddf00fb247ec339cbe4f54ca99b0c943d8c83e6501d38a249bbf8decaea91
context_sha256: 15a1df1f2abc92b88dbb35e21ff33b3d687b7713a733ce5d5602591f91213103
generated_at: 2026-12-14T09:14:07.700536+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/audit/design-manifest.spec.ts

## Purpose
Vitest unit tests for `mergeManifests` from the design-manual audit script. The function combines the manifest parts produced by one capture run into a single `DesignCaptureManifest`. The tests pin down ordering, header selection, unioning and error cases.

## Key elements
- `shotNamed(id)`: builds a `DesignShot` stub containing only an `id`, via `asStub`. The merge only looks at the id.
- `part(shots, extra)`: builds a minimal `DesignCaptureManifest` (version 1, `gitHead: 'abc'`, empty `dirty`, `viewports`, `chromeSources`, fixed `capturedAt`, empty `scope`) with the given shot ids. `extra` overrides any field.
- `describe('mergeManifests')` cases:
  - Shots keep run order across parts (`a, b, c`).
  - The header, checked here through `gitHead`, comes from the first part.
  - `viewports` and `chromeSources` are unioned. Duplicate chrome sources collapse, and the viewport keys are `desktop` and `phone`.
  - Two shots with the same id throw an error matching `/share the id a/`.
  - An empty array throws `RangeError`.

## Relationships
- `scripts/audit/design-manual/scripts/manifest.ts`: the module under test. The spec imports `mergeManifests` and the `DesignCaptureManifest` and `DesignShot` types from it.
- `tests/support/stub.ts`: supplies `asStub`, used to build partial `DesignShot` objects without constructing full ones.

## Notes
- Only `id` is set on the stubbed shots, so these tests don't cover any other shot fields.
- The header assertion only checks `gitHead`, so the other header fields (`capturedAt`, `scope`, `dirty`, `version`) are not tested here.
