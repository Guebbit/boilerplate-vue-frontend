---
source: tests/unit/scripts/audit/design-manifest.spec.ts
source_sha256: 503ddf00fb247ec339cbe4f54ca99b0c943d8c83e6501d38a249bbf8decaea91
context_sha256: 15a1df1f2abc92b88dbb35e21ff33b3d687b7713a733ce5d5602591f91213103
generated_at: 2026-12-14T12:29:47.455859+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/audit/design-manifest.spec.ts

## Purpose
Unit tests for `mergeManifests` from the design-manual audit script. They check that the parts of one capture run are combined into a single `DesignCaptureManifest`.

## Key elements
- `shotNamed(id)`: builds a `DesignShot` stub that has only an `id`, using `asStub`. The merge only looks at `id`.
- `part(shots, extra?)`: builds a `DesignCaptureManifest` with fixed defaults. Those defaults are `version: 1`, `gitHead: 'abc'`, empty `dirty`, `viewports` and `chromeSources`, a fixed `capturedAt`, and an empty `scope`. It takes a list of shot ids, and `extra` overrides any field.
- `describe('mergeManifests')` cases:
  - Shots keep run order across parts (`a, b, c`).
  - The header (e.g. `gitHead`) comes from the first part.
  - `viewports` and `chromeSources` are unioned. Viewport keys come out as `desktop` and `phone`, and a chrome source listed in both parts appears once.
  - Two shots with the same id throw an error matching `/share the id a/`.
  - Merging an empty array throws a `RangeError`.

## Relationships
- Imports `mergeManifests` and the `DesignCaptureManifest` and `DesignShot` types from `scripts/audit/design-manual/scripts/manifest.ts`, which is the code under test.
- Imports `asStub` from `tests/support/stub.ts` to create partial `DesignShot` objects without filling in every field.

## Notes
- Only `id` is set on the shot stubs, so the tests do not cover how `mergeManifests` treats other shot fields.
- The viewport-and-chrome test compares the viewport keys after sorting them. It compares `chromeSources` in order and expects first-seen order.
