---
source: tests/unit/scripts/audit/capture-matrix.spec.ts
source_sha256: 92d5eab245d434fc5d706e154c4cc3bc7347431ea6a46f9606ea569e4003a67e
context_sha256: ee0f5a95631bea8ee2de84e3ee2feee73a608893f41908c3b3c1ba84201a8c09
generated_at: 2026-12-14T12:28:52.883652+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/audit/capture-matrix.spec.ts

## Purpose
Vitest unit tests for `scripts/audit/design-manual/scripts/capture-matrix.ts`. They pin down how a sweep case or action row expands into a list of screenshot "shots". The shot count, viewport, theme, locale, state and id all come from that expansion.

## Key elements
- **`expandCase`**
  - A plain case yields four shots: `phone·light`, `phone·dark`, `tablet·light`, `desktop·light`.
  - A case that only pins a viewport or a theme yields no shots.
  - A prepared case (`hasPrepare: true`) pinned to a viewport yields one light shot at that size. If it is also pinned to `dark`, it yields light and dark.
  - A prepared case with no viewport yields `phone` and `desktop`.
  - `only` narrows the viewports.
  - A third argument lists locales. A plain case gets one extra phone/light shot per non-default locale, such as `cart--cart--phone--light--it`. This applies only when `phone` is kept. Prepared cases get no locale shots.
- **`expandCaptureCases`**
  - Gives every shot a stable, unique id, for example `cart--cart-page--phone--light`.
  - Throws `RangeError` when two case names slug to the same value.
- **`slugOf`** lowercases a label and turns it into dash-separated words.
- **`moduleOfSpec`** returns the module name from a `src/modules/<name>/...` spec path, or `shell` for other paths.
- **`withLocale`** rewrites only the leading locale path segment. For example, `/en/en-things` becomes `/it/en-things`.
- **`statesOfAction`** maps an action kind to the states that get photographed:
  - `read`: loading, error
  - `empty`: loading, empty
  - `form`, `dialog` and `row`: error
  - `slow`: none
- **`expandActionRow`**
  - Shoots each state at phone and desktop, light theme only.
  - Ids look like `orders--row-3-a-failed-edit-error--phone--light`.
  - The name slug is cut at 48 characters, and a trailing dash left by the cut is dropped.
  - A `slow` row yields no shots.
- **`expandActionRows`** expands a list of rows. The row index in the id keeps ids unique when names share the same opening words.

## Relationships
It imports `expandActionRow`, `expandActionRows`, `expandCase`, `expandCaptureCases`, `moduleOfSpec`, `slugOf`, `statesOfAction` and `withLocale` from `scripts/audit/design-manual/scripts/capture-matrix.ts`. That module is the only code under test, and the file calls it directly without mocks.

## Notes
- Id uniqueness is asserted in two places. Case ids are checked after slugging, and action-row ids are checked by index.
- The 48-character cut test builds a name with 47 letters followed by a space, so the cut lands exactly on the dash.
