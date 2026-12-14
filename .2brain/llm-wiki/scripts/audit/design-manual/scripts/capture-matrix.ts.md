---
source: scripts/audit/design-manual/scripts/capture-matrix.ts
source_sha256: 8a9966bd6310aa19c316b6bc0898054dbe1cdf77c3553b778c5cce985f8906cd
context_sha256: 0fa15cb62b1548888c9d82a303aba82fd74cfe3dec112d542bd322be01ab7699
generated_at: 2026-12-14T07:38:53.007370+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/audit/design-manual/scripts/capture-matrix.ts

## Purpose
A pure function module that decides which screenshots ("shots") a sweep case or action-table row becomes in capture mode. A full cross-product of cases, sizes and themes would produce twice as many images as a reviewer can read. Each rule therefore says what a given size or theme is there to show. It uses no Cypress and no disk access, and the sweep calls it once per case at collection time.

## Key elements
- `DEFAULT_LOCALE` (`'en'`): the locale routes are written in.
- `CaptureCaseShape`: the slice of a sweep case the matrix needs (`name`, `hasPrepare`, optional pinned `viewport`, pinned `theme: 'dark'`, and `only` sizes).
- `PlannedShot`: one planned shot with a stable `id` (`<module>--<case>--<viewport>--<theme>[--<locale>]`), `viewport`, `theme` and `locale`.
- `slugOf(text)`: lowercases and joins words with single dashes.
- `moduleOfSpec(specRelative)`: returns the folder under `src/modules`, or `shell` for any other path.
- `withLocale(route, locale)`: rewrites the leading `/en` prefix to another locale. It is a no-op for the default locale.
- `expandCase(shape, module, locales)`: the main rule set:
  - **Plain case:** phone·light, phone·dark, tablet·light, desktop·light. Each non-default locale adds phone·light under that prefix.
  - **Case with a pinned size or theme and no `prepare`:** no shots, because it is treated as a layout variant of a plain case.
  - **Case with `prepare`:** the pinned size, or phone and desktop if none is pinned. Each size is shot in light, plus dark when the theme is pinned to dark.
  - **`only`:** filters out sizes the case can't be shot at.
- `expandCaptureCases(shapes, module, locales)`: expands all cases and throws `RangeError` if two shot ids collide.
- `ActionState` (`'loading' | 'error' | 'empty'`), `ActionRowShape` and `PlannedActionShot`: types for action-table rows and their shots.
- `statesOfAction(kind)`:
  - `read` gives loading and error.
  - `empty` gives loading and empty.
  - `slow` gives nothing.
  - `form`, `dialog` and `row` give error only.
- `expandActionRow(shape, module)`: each state is shot at phone and desktop, light only. Ids look like `<module>--row-<index>-<slug>-<state>--<viewport>--light`.
- `expandActionRows(rows, module)`: assigns indexes, expands every row, and throws `RangeError` on duplicate ids.

## Relationships
- Imports the `ViewportName` type from `scripts/e2e/viewports.ts`.
- The `kind` union in `ActionRowShape` mirrors `ActionKind` in `tests/support/e2e/action-table.ts`.
- The sweep and capture support code consume it. These are `tests/support/e2e/a11y-sweep.ts`, `tests/support/e2e/design-capture.ts` and `tests/support/e2e/action-table.ts`. The file says the sweep calls it per case, and the action-table rows have their own expanders here.
- `scripts/audit/design-manual/scripts/capture-scope.ts` is a neighbouring capture script.
- `tests/unit/scripts/audit/capture-matrix.spec.ts` is its unit test.

## Notes
- Phone gets dark parity because that is where design breaks. Tablet and desktop only check that the layout adapts.
- Action-row ids include the row index plus a slug truncated to 48 characters, because row names are long sentences. A trailing dash is trimmed after the cut.
- The duplicate-id check exists because a repeated id would make one shot overwrite another.
- `PREPARED_SIZES` (phone, desktop) is reused for action rows. A dialog is fullscreen on a phone and floats on a desktop, so the two look different.
