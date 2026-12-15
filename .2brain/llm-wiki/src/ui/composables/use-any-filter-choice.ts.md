---
source: src/ui/composables/use-any-filter-choice.ts
source_sha256: 0abcef7df5ac90c49c4823ff7333ab24086eeb8374554eeb23d5ffdbccc6e6d3
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T11:26:23.605443+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/composables/use-any-filter-choice.ts

## Purpose
Provides the mapping between a `v-select` and the store's filters object for "All / Any" admin filters. The "any" item uses `value: null` on screen, while the store's filters carry `undefined`. This file holds that conversion in one place, so the roughly eleven filters that need it don't each hand-copy it.

The reason for `null` is a Vuetify quirk. When `item-value` resolves to `undefined`, Vuetify falls back to the item's title as its value. An "any" item written as `{ value: undefined, title: '…' }` would therefore post the translated label to the API once picked. Vuetify returns `null` unchanged, so `null` is used instead.

## Key elements
- `useAnyFilterChoice<T>(get, set)` is the only export. It returns a `WritableComputedRef<T | null>` that a `v-select` can `v-model` onto directly.
  - `get`: `() => T | undefined` reads the filter field's current value.
  - `set`: `(value: T | undefined) => void` writes a new value back onto the filters object.
  - Reading returns `get() ?? null`.
  - Writing calls `set(choice ?? undefined)`.

## Relationships
None. The file imports only `computed` and the `WritableComputedRef` type from `vue`, and the dependency graph lists no neighbors. Callers pass in their own getter and setter.

## Notes
- The `null` ⇄ `undefined` mapping uses `??`, so any nullish value is normalized. Only `null` and `undefined` are affected.
- Every "any" select item should use `value: null`. Using `undefined` triggers the Vuetify title-as-value fallback described above.
