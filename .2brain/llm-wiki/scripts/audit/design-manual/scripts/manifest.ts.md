---
source: scripts/audit/design-manual/scripts/manifest.ts
source_sha256: 57e086025461730e32819deb7ecc97a14e4ff7366dcec6cfe984e42d6afc370e
context_sha256: a4323843182295c6e3869bfa23f92dfdbfc3a59860bcde726baffd11c6c53f3f
generated_at: 2026-12-14T07:39:55.767622+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/audit/design-manual/scripts/manifest.ts

## Purpose
Defines the manifest of one design capture: what was screenshotted, from which commit, at which viewport sizes. The capture (Cypress Node tasks) writes it, and the batch planner and citation check read it. The file is mostly pure types, plus one function that merges the partial manifests written by the specs of a single run.

## Key elements
- `CAPTURE_DIR` (`reports/audit/design-manual/capture`): where a run writes the tiles, `manifest.json` and the batches file. It is gitignored, so captures are disposable.
- `REPORT_DIR` (`reports/audit/design-manual`): where the review writes findings, verified findings and the final report.
- `InputFact`: a form control's label, `type`, `inputmode`, `autocomplete` and `enterkeyhint` (the last three may be null).
- `PageGeometry`: stitched height, `scrollWidth`/`clientWidth` of the scroll target, the fixed `bandTop`/`bandBottom` cut from segments, and a `stickyRepeats` flag.
- `DesignTile`: one model-sized slice of a stitched page. It holds the repo-relative PNG path, width, height, `offsetY` and `estimatedTokens` (w×h/750, for the planner).
- `DesignShot`: one screen in one state, at one size and theme.
  - Fields: stable `id` slug, `module` (the batch key), `spec`, `caseName`, `route`, `role`, `viewport`, `size`, `touch`, `theme`, `locale` and `state`.
  - `state` is one of `first-paint`, `prepared`, `loading`, `error` or `empty`.
  - It also carries `tiles`, `page`, non-band `fixed` elements, form `inputs` and an h1–h3 `headings` outline.
- `DesignCaptureManifest`: `version: 1`, `gitHead`, `dirty` paths, `capturedAt`, `scope` (empty means the whole app), the `viewports` table used, `chromeSources` and all `shots`.
- `mergeManifests(parts)`: joins the per-spec manifests into one.
  - The header comes from the first part.
  - `viewports` is a union, `chromeSources` is a deduplicated union, and shots keep run order.
  - It throws `RangeError` when `parts` is empty or when two shots share an `id`.

## Relationships
- Imports the `ViewportName` type from `scripts/e2e/viewports.ts`. The manifest's `viewports` field is a copy of that table.
- It is the shared contract for the sibling scripts in `scripts/audit/design-manual/scripts/`. `capture.ts` and `capture-task.ts` produce manifests, `plan.ts` and `plan-batches.ts` consume them to plan batches, and `check.ts` consumes them for the citation check. These roles come from the file's header comment and the neighbor names. The imports themselves are not visible here.
- `tests/support/e2e/design-capture.ts` is a graph neighbor, presumably the spec-side producer of the parts.
- Tested by `tests/unit/scripts/audit/design-manifest.spec.ts`. `capture-task.spec.ts` and `plan-batches.spec.ts` cover the neighbors that use it.

## Notes
- `mergeManifests` takes its header (`gitHead`, `capturedAt`, `scope`, `dirty`, `version`) from the first part. It does not check that later parts agree.
- Duplicate shot ids are rejected rather than overwritten. A collision means two cases produced the same slug.
- When `viewports` are merged, a later part wins for a repeated viewport name.
- `version` is the literal `1` and is bumped when a field changes meaning.
