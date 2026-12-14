---
source: tests/unit/scripts/e2e/touch-findings.spec.ts
source_sha256: d28cb203b9cd78b9a172011c7e4b968b1a0fe8ce82f6ea535eee93c310264032
context_sha256: 62980b40a8b1bc7ab1d2973075a4fdd53c707bdcccc7e17026620d3661da3f6f
generated_at: 2026-12-14T09:19:56.420393+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/e2e/touch-findings.spec.ts

## Purpose
Vitest unit tests for `scripts/e2e/touch-findings.ts`. Each classification rule is covered by a "red" probe (should produce a finding) and a "green" probe (should pass). The tests also cover how findings are grouped and which of them gate a test run.

## Key elements
- `probe(overrides)`: factory that builds a `TouchProbe` for a plain, visible, interactive `button.save`, so no rule fires by default. Tests override individual fields.
- `describe('hidden-control')`: `opacity: 0` and `visibility: 'hidden'` are flagged. Fully visible and half-faded (`opacity: 0.5`) controls pass. Selection-control, file and field inputs are allowed to be hidden. Non-interactive elements are ignored.
- `describe('title-only-data')`: a `title` whose content is missing from the visible text is flagged when the text is clipped by CSS or truncated with an ellipsis. A title already contained in the visible text passes.
- `describe('title-only-hint')`: a non-control element whose title adds a hint, with nothing cut off, yields `title-only-hint`. An icon button whose title matches its accessible name passes.
- `describe('tooltip-on-non-control')`: `describedByTooltip` on a non-control is flagged. The same on a button passes.
- `describe('grouping and the gate')`: five identical hints collapse into one finding with `count: 5` and only the first three selectors. `gatedFindings` keeps `hidden-control` and drops `title-only-hint`.

## Relationships
Imports `classifyTouchProbes`, `gatedFindings` and the `TouchProbe` type from `scripts/e2e/touch-findings.ts`, which is the only module under test. Nothing else is imported besides vitest.

## Notes
- A finding has the shape `{ kind, detail, count, selectors }`. `detail` is the selector for `hidden-control`.
- Of the kinds exercised here, `hidden-control` is gated. `title-only-hint` is not, so it is recorded without failing a test. The gate status of `title-only-data` and `tooltip-on-non-control` is not asserted in this file.
- The tests use only synthetic `TouchProbe` objects, so no browser is needed.
