---
source: src/ui/composables/use-translation-tab-order.ts
source_sha256: c8cf1dd38e0bcf0ef8be87ce9ee2a186c8fb0403a702718a1c9e5c1ba3f5bf0e
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:31:13.906000+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/composables/use-translation-tab-order.ts

## Purpose
Provides a shared Vue composable that derives which per-locale translation tabs are open, with the fallback locale placed first. Translation screens that read different per-locale records (for example `form.translations` or `drafts`) need the same ordering, so the logic lives here.

## Key elements
- `useTranslationTabOrder(translations, fallbackTag)` — the only export. Returns a `ComputedRef<string[]>` of open locale tags.
  - `translations`: `MaybeRefOrGetter<Record<string, unknown>>`, a map of locale tag to content, or to `null` for a tab marked for removal.
  - `fallbackTag`: `MaybeRefOrGetter<string | undefined>`, the deployment's fallback locale tag once known.
  - Behavior: takes every key whose value is not `null`. If the fallback is defined and already among them, it is moved to the front. Otherwise the keys are returned in their original order.

## Relationships
No graph neighbors. The only imports are `computed`, `toValue` and the types `ComputedRef` and `MaybeRefOrGetter` from `vue`.

## Notes
- The composable never creates a fallback tab. If the fallback has no entry in the record, it does not appear. A screen that wants an always-open fallback tab must seed the record itself.
- Per the module doc, this keeps an independent locale fetch that resolves before the entity's own data from producing a tab with nothing behind it.
- Only `null` values are filtered out. Other falsy values such as `''` or `undefined` still count as open tabs.
