---
source: src/ui/composables/use-translation-tab-order.ts
source_sha256: c8cf1dd38e0bcf0ef8be87ce9ee2a186c8fb0403a702718a1c9e5c1ba3f5bf0e
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T11:28:28.879202+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/composables/use-translation-tab-order.ts

## Purpose
A Vue composable that derives which per-locale language tabs are open, with the fallback locale first. Several translation screens each pass a different per-locale record but need the same ordering, so the logic lives here.

## Key elements
- `useTranslationTabOrder(translations, fallbackTag)`: the only export. It returns a `ComputedRef<string[]>` of open locale tags.
  - `translations` is a `MaybeRefOrGetter<Record<string, unknown>>`. Each key is a locale tag. A `null` value marks a tab for removal.
  - `fallbackTag` is a `MaybeRefOrGetter<string | undefined>`, the deployment's fallback locale once it is known.
  - It takes every key whose value is not `null`. If the fallback is among them, it moves to the front and the other tags keep their relative order.

## Relationships
The dependency graph shows no neighbors. The file only imports `computed`, `toValue` and the `ComputedRef` and `MaybeRefOrGetter` types from `vue`.

## Notes
- This composable never adds a fallback tag that has no entry in the record. If a screen wants an always-open fallback tab, it must seed the record itself.
- Seeding in the screen means a locale fetch that finishes before the entity's own data can't produce a tab with nothing behind it.
- Only `null` entries are filtered out. Other values, including `undefined`, count as present.
- If the fallback is undefined or empty, the result is just the filtered keys in record order.
