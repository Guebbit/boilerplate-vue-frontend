---
source: src/ui/composables/use-any-filter-choice.ts
source_sha256: 0abcef7df5ac90c49c4823ff7333ab24086eeb8374554eeb23d5ffdbccc6e6d3
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:29:16.080125+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/composables/use-any-filter-choice.ts

## Purpose
Provides a single composable that maps an "All / Any" `v-select` choice onto a store filter field. The select's "any" item uses `value: null`, while the store's filters object carries `undefined` for an unset filter. This file owns that conversion in one place.

The reason for `null` is that Vuetify falls back to an item's title as its value when `item-value` resolves to `undefined`. An "any" item written with `value: undefined` would therefore post its translated label to the API. Vuetify's lookup returns `null` unchanged, so `null` is safe.

## Key elements
- `useAnyFilterChoice<T>(get, set)` is the only export.
  - `get: () => T | undefined` reads the filter field's current value.
  - `set: (value: T | undefined) => void` writes a new value back onto the filters object.
  - It returns a `WritableComputedRef<T | null>` that a `v-select` can `v-model` directly.
  - Reading returns `get() ?? null`.
  - Writing calls `set(choice ?? undefined)`.

## Relationships
None. The file imports only `computed` and the `WritableComputedRef` type from `vue`. The module doc says eleven admin filters need this mapping, but no consumers are listed among the graph neighbors.

## Notes
- Every filter's "any" item must use `value: null`. Using `undefined` triggers the Vuetify title-as-value fallback described above.
- `??` treats only `null` and `undefined` as empty, so falsy values such as `0`, `''` and `false` pass through unchanged in both directions.
