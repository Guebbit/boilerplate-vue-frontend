---
source: scripts/e2e/touch-findings.ts
source_sha256: 0ee7cbf827aa821de307bfac2e0ebd03023a603a04a02d07c7e7f8ef9d94ae95
context_sha256: 5a25bca0ee038a6f647a6c16618f91bb9260fe374d3a53d06ecc214e7297ea50
generated_at: 2026-12-14T09:38:21.506788+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/e2e/touch-findings.ts

## Purpose
A pure, DOM-free classifier for touch reachability: it takes plain `TouchProbe` records describing a page's elements and returns findings for things a finger cannot reach (no hover on touch). The collector that reads the live page lives in `tests/support/e2e/touch.ts`. Splitting the two keeps the rules unit-testable.

## Key elements
- `TouchProbe` (interface): data the collector reads per element. Fields are `selector`, `isControl`, `interactive`, `opacity`, `visibility`, `title`, `text`, `clipped`, `accessibleName`, `describedByTooltip`, plus three allowlist flags (`selectionControlInput`, `fileInput`, `fieldInput`).
- `TouchFindingKind`: `'hidden-control' | 'title-only-data' | 'title-only-hint' | 'tooltip-on-non-control'`.
- `TouchFinding` (interface): `kind`, `detail`, `count`, and up to three example `selectors`.
- `GATED_KINDS`: the kinds that fail a test: `hidden-control`, `title-only-data` and `tooltip-on-non-control`. `title-only-hint` is recorded but not gated, so someone triages it.
- `classifyTouchProbes(probes)`: applies the four rules to every probe. It groups hits by kind and detail and returns one finding per distinct pair, in first-seen order.
- `gatedFindings(findings)`: filters findings to those whose kind is in `GATED_KINDS`.

Rules (internal helpers):
- **hidden-control**: the probe is `interactive`, its opacity is below 0.1 or its visibility is `hidden`, and it is not allowlisted. `detail` is the selector.
- **title-only-data / title-only-hint**: the probe has a `title` that its visible text does not contain. It is `title-only-data` if the element is `clipped`, or if its text is the title cut short with a trailing `...` or `…`. Otherwise it is `title-only-hint`, unless the element is a control whose accessible name already contains the title. `detail` is the title text.
- **tooltip-on-non-control**: `describedByTooltip` is set on an element that is not a control. `detail` is the selector.

## Relationships
- `tests/support/e2e/touch.ts` provides `collectTouchProbes`, which builds the `TouchProbe` records this file consumes.
- `tests/unit/scripts/e2e/touch-findings.spec.ts` unit-tests the classifier without a DOM.
- `tests/e2e/specs/touch.cy.ts` and `tests/support/e2e/touch-task.ts` are graph neighbors. The file itself shows no direct interaction with them, but the gating exports (`gatedFindings`, `GATED_KINDS`) are the ones that decide test failure.

## Notes
- The allowlist exists for controls hidden on purpose, where a visible stand-in takes the tap. Examples are Vuetify selection-control inputs, file inputs, and field inputs under a resting label.
- The ellipsis check exists because truncation done in JavaScript is invisible to CSS clipping detection.
- Grouping avoids repeating the same hint for many identical elements, such as dictionary cells.
- Per the module doc, the reason a finger cannot hover is explained in `docs/understand/design-system.md`.
