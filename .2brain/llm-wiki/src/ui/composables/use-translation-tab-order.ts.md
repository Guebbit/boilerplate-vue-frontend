---
source: src/ui/composables/use-translation-tab-order.ts
source_sha256: c8cf1dd38e0bcf0ef8be87ce9ee2a186c8fb0403a702718a1c9e5c1ba3f5bf0e
context_sha256: 9cb42be5e0ea0b3a00fcd953dde022d5081fdb36028e83828251dd69889124ea
generated_at: 2026-12-19T04:33:05.162575+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/composables/use-translation-tab-order.ts

## Purpose
A Vue composable that derives the ordered list of open language tabs for per-locale translation screens. Several screens read different per-locale records but need the same ordering. This file holds that ordering in one place.

## Key elements
- **`useTranslationTabOrder(translations, fallbackTag)`** is the only export. It returns a `ComputedRef<string[]>`.
  - `translations` is a `MaybeRefOrGetter<Record<string, unknown>>`. It maps a locale tag to its content, or to `null` for a tab marked for removal.
  - `fallbackTag` is a `MaybeRefOrGetter<string | undefined>`. It is the deployment's fallback locale tag, once known.
  - The result contains every key whose value is not `null`. If the fallback tag is one of those keys, it moves to the front. The other keys keep their original order.

## Relationships
- The only graph neighbor is `scripts/mutation/ci/merge.ts`. Nothing in this file shows an import from it or any other interaction with it.
- The file imports only `computed`, `toValue` and the related types from `vue`.

## Notes
- The composable never creates a fallback tab. If the fallback has no entry in the record, or its entry is `null`, the fallback is not added and the result has no fallback-first tab.
- A screen that wants an always-open fallback tab must seed the record itself. The module doc says this stops an independent locale fetch from getting ahead of the entity's data and producing a tab with nothing behind it.
- Only `null` values are filtered out. Other falsy values, such as `undefined` or an empty string, still count as present.
