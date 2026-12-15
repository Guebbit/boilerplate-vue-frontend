---
source: tests/unit/scripts/e2e/touch-findings.spec.ts
source_sha256: d28cb203b9cd78b9a172011c7e4b968b1a0fe8ce82f6ea535eee93c310264032
context_sha256: 62980b40a8b1bc7ab1d2973075a4fdd53c707bdcccc7e17026620d3661da3f6f
generated_at: 2026-12-14T12:36:03.586542+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/e2e/touch-findings.spec.ts

## Purpose
Vitest unit tests for `scripts/e2e/touch-findings.ts`. They check that each touch-usability rule has a "red" probe (the rule fires) and a "green" probe (the rule stays quiet). They also check how findings are grouped and which findings gate a test.

## Key elements
- `probe(overrides)`: builds a `TouchProbe` for a plain, visible, interactive `button.save` that triggers no rule. Each test overrides only the fields it needs.
- `describe('hidden-control')`: `opacity: 0` and `visibility: 'hidden'` are flagged as `hidden-control`. Fully visible and half-faded (`opacity: 0.5`) controls pass. Hidden selection-control, file and field inputs pass, because something beside or around them takes the tap. Non-interactive hidden things are ignored.
- `describe('title-only-data')`: flags a `title` that carries information the visible text lacks, when the text was either clipped by CSS (`clipped: true`) or cut short with an ellipsis by JavaScript. A title already contained in the visible text passes.
- `describe('title-only-hint')`: records a `title` that adds a hint on a non-control with nothing cut off. An icon button whose title is its own accessible name passes.
- `describe('tooltip-on-non-control')`: flags `describedByTooltip` on a non-control. A tooltip on a button passes, since the label is also its name.
- `describe('grouping and the gate')`:
  - Five identical hints collapse into one finding with `count: 5` and only the first three selectors.
  - `gatedFindings` keeps `hidden-control` and drops `title-only-hint`.

## Relationships
Imports `classifyTouchProbes`, `gatedFindings` and the `TouchProbe` type from `scripts/e2e/touch-findings.ts`. The tests exercise only these pure functions, with hand-built probe objects.

## Notes
- A finding has the shape `{ kind, detail, count, selectors }`. For `hidden-control`, `detail` is the selector.
- The tests show `title-only-hint` as recorded but not gated, while `hidden-control` is gated.
- The `title-only-data` tests only assert the finding's `kind`.
