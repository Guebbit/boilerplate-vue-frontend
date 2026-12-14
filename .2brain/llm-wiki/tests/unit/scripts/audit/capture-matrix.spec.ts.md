---
source: tests/unit/scripts/audit/capture-matrix.spec.ts
source_sha256: 92d5eab245d434fc5d706e154c4cc3bc7347431ea6a46f9606ea569e4003a67e
context_sha256: ee0f5a95631bea8ee2de84e3ee2feee73a608893f41908c3b3c1ba84201a8c09
generated_at: 2026-12-14T09:13:22.906703+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/audit/capture-matrix.spec.ts

## Purpose
Vitest unit tests for `scripts/audit/design-manual/scripts/capture-matrix.ts`, which decides which screenshots ("shots") a design-audit sweep case or action row turns into. The tests pin down the viewport, theme, locale and id rules of that expansion.

## Key elements
- **`expandCase` tests**
  - A plain case yields `phone·light`, `phone·dark`, `tablet·light` and `desktop·light`.
  - A case that only pins a viewport or a theme, without a prepare step, yields no shots.
  - A prepared case pinned to a viewport yields one shot at that viewport in light. If it is also pinned to dark, it adds a dark shot.
  - A prepared case with no viewport yields `phone` and `desktop`.
  - `only` narrows the viewports.
  - Extra locales add one phone-light shot per locale to a plain case (id like `cart--cart--phone--light--it`). They are skipped when `only` excludes phone and for prepared cases.
- **`expandCaptureCases` tests**
  - Shot ids are stable and unique, e.g. `cart--cart-page--phone--light`.
  - Two cases whose names slug to the same value throw a `RangeError`.
- **`slugOf`, `moduleOfSpec`, `withLocale` tests**
  - `slugOf` produces lowercase dash-separated words.
  - `moduleOfSpec` returns the module name for `src/modules/<name>/...` paths, otherwise `shell`.
  - `withLocale` rewrites only the leading locale path segment.
- **`statesOfAction` tests**
  - Maps action kinds to the states that get photographed:
    - `read`: loading, error
    - `empty`: loading, empty
    - `form`, `dialog`, `row`: error
    - `slow`: none
- **`expandActionRow` tests**
  - Each state is shot at phone and desktop, light only.
  - Ids have the form `<module>--row-<index>-<slug>-<state>--<viewport>--<theme>`.
  - The name slug is cut at 48 characters, and a trailing dash left by the cut is dropped.
  - A `slow` row yields no shots.
- **`expandActionRows` tests**
  - Rows with identical long names still get unique ids, because the index is part of the id.

## Relationships
Imports `expandCase`, `expandCaptureCases`, `expandActionRow`, `expandActionRows`, `statesOfAction`, `slugOf`, `moduleOfSpec` and `withLocale` from `scripts/audit/design-manual/scripts/capture-matrix.ts`. That module is the only one under test, and nothing is mocked.

## Notes
- Shot order matters: several assertions use `toEqual` on ordered lists, such as `phone·light` before `phone·dark`, and the locale shot last.
- The 48-character test builds its input so that the cut lands exactly on a dash.
