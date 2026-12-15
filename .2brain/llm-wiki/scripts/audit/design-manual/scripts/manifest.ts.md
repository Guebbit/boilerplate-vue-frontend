---
source: scripts/audit/design-manual/scripts/manifest.ts
source_sha256: 57e086025461730e32819deb7ecc97a14e4ff7366dcec6cfe984e42d6afc370e
context_sha256: a4323843182295c6e3869bfa23f92dfdbfc3a59860bcde726baffd11c6c53f3f
generated_at: 2026-12-14T09:27:49.211297+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/audit/design-manual/scripts/manifest.ts

## Purpose
Defines the manifest of one design capture: what was shot, from which commit, and at which sizes. The capture (Cypress Node tasks) writes it. The batch planner and the citation check read it. The file holds only types, two directory constants, and the `mergeManifests` function, which combines the parts of one run.

## Key elements
- `CAPTURE_DIR` (`reports/audit/design-manual/capture`): where a run writes its tiles and its manifest and batch files. It is gitignored, so captures are disposable.
- `REPORT_DIR` (`reports/audit/design-manual`): where the review writes findings, verified findings and the final report.
- `InputFact`: a form control's label, `type`, `inputmode`, `autocomplete` and `enterkeyhint`. The last three may be null.
- `PageGeometry`: stitched height, `scrollWidth`/`clientWidth`, the fixed `bandTop`/`bandBottom` cut from segments, and `stickyRepeats`.
- `DesignTile`: one model-sized PNG slice with `path`, size, `offsetY` and `estimatedTokens` (w×h/750, for the planner).
- `DesignShot`: one screen in one state at one size and theme. It records:
  - identity and origin: `id` slug, `module`, `spec`, `caseName`, `route`, `role`;
  - environment: `viewport`, `size`, `touch`, `theme`, `locale`, `state` (`first-paint`, `prepared`, `loading`, `error` or `empty`);
  - captured data: `tiles`, `page`, `fixed` elements (shown in the first segment only), `inputs` and `headings` (h1–h3).
- `DesignCaptureManifest`: the run-level record, with `version: 1`, `gitHead`, `dirty` paths, `capturedAt`, `scope` (empty means the whole app), `viewports`, `chromeSources` and `shots`.
- `mergeManifests(parts)`: merges the manifests the specs of a run wrote into one.
  - The header comes from the first part.
  - `viewports` are merged into one object, and `chromeSources` are de-duplicated.
  - `shots` are concatenated in run order.
  - It throws `RangeError` if `parts` is empty or two shots share an id.

## Relationships
- `scripts/e2e/viewports.ts` supplies the `ViewportName` type used for each shot's viewport and for the manifest's viewport table. The table is copied from that file.
- `capture.ts`, `capture-task.ts` and `tests/support/e2e/design-capture.ts` form the capture side that produces manifests. The source describes the writer as Cypress' Node tasks.
- `plan.ts` and `plan-batches.ts` read the manifest to plan batches. `check.ts` reads it for the citation check.
- `design-manifest.spec.ts`, `capture-task.spec.ts` and `plan-batches.spec.ts` are the unit tests in `tests/unit/scripts/audit/` that cover this area.

## Notes
- Duplicate shot ids are a hard error. Two cases colliding on one slug would otherwise silently overwrite each other.
- `viewports` merging uses `Object.fromEntries`, so on a key collision the later part wins. Every other header field, such as `gitHead`, `capturedAt` and `scope`, is taken from the first part only.
- `version` is a literal `1` and is bumped when a field changes meaning.
