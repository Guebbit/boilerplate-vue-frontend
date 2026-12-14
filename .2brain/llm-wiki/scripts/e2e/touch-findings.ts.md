---
source: scripts/e2e/touch-findings.ts
source_sha256: 0ee7cbf827aa821de307bfac2e0ebd03023a603a04a02d07c7e7f8ef9d94ae95
context_sha256: 5a25bca0ee038a6f647a6c16618f91bb9260fe374d3a53d06ecc214e7297ea50
generated_at: 2026-12-14T07:50:34.021351+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/e2e/touch-findings.ts

## Purpose
A pure, DOM-free classifier for touch-reachability: given plain `TouchProbe` records describing a page, it reports what a finger cannot reach (hover-only or hidden controls, data only in `title` attributes, and so on). It is split from the DOM collector so the rules can be unit tested without a browser.

## Key elements
- `TouchProbe` — interface for what the collector read off one element: selector, control/interactive flags, effective opacity, visibility, Vuetify allowlist flags (`selectionControlInput`, `fileInput`, `fieldInput`), `title`, `text`, `clipped`, `accessibleName`, `describedByTooltip`.
- `TouchFindingKind` — `'hidden-control' | 'title-only-data' | 'title-only-hint' | 'tooltip-on-non-control'`.
- `TouchFinding` — a grouped hit: `kind`, `detail`, `count`, and up to three example `selectors`.
- `GATED_KINDS` — the kinds that fail a test: `hidden-control`, `title-only-data`, `tooltip-on-non-control`. `title-only-hint` is recorded but not gated.
- `classifyTouchProbes(probes)` — applies the rules to every probe and returns one finding per distinct (kind, detail), in first-seen order.
- `gatedFindings(findings)` — filters to the gated kinds.
- Internal helpers: `hitsOf` (rules per probe), `titleKind`, `holdsDataOnlyInTitle`, `isAllowlisted`, `addHit` (grouping and counting).

## Relationships
- `tests/support/e2e/touch.ts` — its `collectTouchProbes` reads the live page into `TouchProbe` records, which this module classifies.
- `tests/unit/scripts/e2e/touch-findings.spec.ts` — the unit spec for these rules.
- `tests/e2e/specs/touch.cy.ts` and `tests/support/e2e/touch-task.ts` — neighbors in the e2e touch flow. The file itself doesn't show how they call it, but `gatedFindings` and `GATED_KINDS` are the exports a gating test would use.

## Notes
- Rules:
  - `hidden-control`: an interactive element with effective opacity below `0.1` or `visibility: hidden`, unless it is allowlisted. The allowlist covers Vuetify selection-control inputs, file inputs and field inputs, where a visible stand-in takes the tap.
  - `title-only-data`: the title is not contained in the visible text and the element is CSS-clipped, or its text is the title cut with a trailing `...` or `…`. The ellipsis case matters because the truncation happens in JavaScript, where CSS clipping never sees it.
  - `title-only-hint`: any other title not shown in the text. Skipped for a control whose accessible name already contains the title.
  - `tooltip-on-non-control`: `describedByTooltip` is set on an element that is not a control.
- A single probe can produce several hits.
- Grouping uses a `kind\0detail` key, so many identical cells collapse into one finding with a count.
- For `hidden-control`, `detail` is the selector. For title findings it is the title text.
