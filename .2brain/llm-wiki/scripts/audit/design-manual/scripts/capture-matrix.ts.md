---
source: scripts/audit/design-manual/scripts/capture-matrix.ts
source_sha256: 8a9966bd6310aa19c316b6bc0898054dbe1cdf77c3553b778c5cce985f8906cd
context_sha256: 0fa15cb62b1548888c9d82a303aba82fd74cfe3dec112d542bd322be01ab7699
generated_at: 2026-12-14T09:26:44.330344+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/audit/design-manual/scripts/capture-matrix.ts

## Purpose
A pure function module that decides which screenshots ("shots") each sweep case or action-table row becomes in capture mode. A full cross-product of cases × sizes × themes would produce more images than a reviewer can read, so each rule picks only the sizes and themes that show something useful. It has no Cypress and no disk access. The sweep calls it once per case at collection time.

## Key elements
- `CaptureCaseShape`: the slice of a sweep case the matrix needs (`name`, `hasPrepare`, optional pinned `viewport`, pinned `theme: 'dark'`, and `only` sizes).
- `PlannedShot`: one planned shot with `id`, `viewport`, `theme` and `locale`. Ids follow `<module>--<case>--<viewport>--<theme>[--<locale>]`.
- `DEFAULT_LOCALE`: `'en'`, the locale routes are written in.
- `slugOf(text)`: lowercases and joins words with single dashes.
- `moduleOfSpec(specRelative)`: returns the folder under `src/modules`, or `shell` for any other path.
- `withLocale(route, locale)`: rewrites the leading `/en` of a route to another locale prefix.
- `expandCase(shape, module, locales)`: returns the shots for one case:
  - A plain case gets phone·light, phone·dark, tablet·light and desktop·light.
  - A case with a pinned viewport or theme and no `prepare` gets no shots, because it is a layout variant of a plain case.
  - A `prepare` case gets phone·light and desktop·light, or only its pinned size. It also gets a dark shot when pinned to dark.
  - Each non-default locale adds phone·light for plain cases.
  - `only` filters out sizes where the case has nothing to click.
- `expandCaptureCases(shapes, module, locales)`: expands every case and throws `RangeError` if two shots share an id.
- `ActionState`, `ActionRowShape`, `PlannedActionShot`: types for action-table rows. The states are `loading`, `error` and `empty`. A row has an `index`, a `name` and a `kind`.
- `statesOfAction(kind)`: maps a row kind to its states:
  - `read` gives loading and error.
  - `empty` gives loading and empty.
  - `slow` gives none.
  - `form`, `dialog` and `row` give error only.
- `expandActionRow(shape, module)`: each state of a row at phone and desktop, light only. The id is `<module>--row-<index>-<slug>-<state>--<viewport>--light`.
- `expandActionRows(rows, module)`: assigns indexes, expands every row, and throws `RangeError` on duplicate ids.

## Relationships
- Imports the `ViewportName` type from `scripts/e2e/viewports.ts`.
- `tests/support/e2e/action-table.ts` defines `ActionKind`, which the row `kind` union mirrors. The comments describe the sweep as the caller of the matrix, and `tests/support/e2e/a11y-sweep.ts` and `tests/support/e2e/design-capture.ts` are its graph neighbors that consume it.
- `tests/unit/scripts/audit/capture-matrix.spec.ts` is the unit test for this file.
- `capture-scope.ts` sits beside it in the same scripts folder. This file does not import it.

## Notes
- Shot ids must be unique, because a duplicate would overwrite an earlier shot. Both expanders throw `RangeError` on a collision.
- Action-row ids carry the row index and cap the name slug at 48 characters (`ACTION_SLUG_LENGTH`). This keeps file names short while the index separates rows that open with the same words.
- Phone gets dark parity because that is where design breaks. Tablet and desktop only check that the layout adapts.
- `expandCase` applies `only` to plain and prepared cases without a pinned size. A prepared case with a pinned viewport ignores `only`.
