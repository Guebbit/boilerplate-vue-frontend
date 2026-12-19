---
source: src/ui/composables/use-translation-tab-order.ts
source_sha256: c8cf1dd38e0bcf0ef8be87ce9ee2a186c8fb0403a702718a1c9e5c1ba3f5bf0e
context_sha256: 9cb42be5e0ea0b3a00fcd953dde022d5081fdb36028e83828251dd69889124ea
generated_at: 2026-12-19T06:24:29.513085+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/composables/use-translation-tab-order.ts

## Purpose
A Vue composable that derives the ordered list of open language tabs for per-locale translation screens. Several translation screens each read a different record (for example `form.translations` or `drafts`) but need the same ordering, so the logic lives here.

## Key elements
- **`useTranslationTabOrder(translations, fallbackTag)`**: the only export. It returns a `ComputedRef<string[]>` of locale tags.
  - `translations` is a `MaybeRefOrGetter<Record<string, unknown>>`. Each entry maps a locale tag to its content, or to `null` for a tab marked for removal.
  - `fallbackTag` is a `MaybeRefOrGetter<string | undefined>`, the deployment's fallback locale, once known.
  - The result contains every key whose value is not `null`. If the fallback tag is one of those keys, it is moved to the front.

## Relationships
- The graph lists `scripts/mutation/ci/merge.ts` as a neighbor. The file content shows no import or call linking the two, so I can't describe any interaction.
- The module doc says the consuming screens seed the fallback entry themselves when they want an always-open fallback tab. It doesn't say this file does that.

## Notes
- The composable never creates a fallback entry. If the fallback has no entry in the record, it is not added to the result. The module doc says this keeps a locale fetch that resolves before the entity's own data from producing a tab with nothing behind it.
- Entries set to `null` are excluded. Entries with any other value, including empty ones, count as open.
- The remaining tags keep the record's key order (`Object.keys`).
- Both inputs are read with `toValue` inside the `computed`, so refs and getters are tracked reactively and plain values work too.
