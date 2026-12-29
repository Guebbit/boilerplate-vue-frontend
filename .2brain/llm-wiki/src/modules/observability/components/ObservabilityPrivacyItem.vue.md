---
source: src/modules/observability/components/ObservabilityPrivacyItem.vue
source_sha256: ee1d7a6852e81f33f399ee2004574ecb2393cbc02c39468a4fba07c11de0faae
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-29T06:07:32.700989+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/observability/components/ObservabilityPrivacyItem.vue

## Purpose
A small Vue component that the `observability` module contributes to the `privacy-sections` slot, as one list item in the red box on the privacy page. It describes the security history: sign-ins and other recorded actions, stored with the full address and the browser. Because the item is contributed by the module, a build without `observability` doesn't list any of it.

## Key elements
- `TEXT` (`LegalChecklistText`): holds the `en` and `it` placeholder strings. They begin with "[Legal text needed]" / "[Testo legale necessario]". They ask the operator to describe the security history, why it is kept and for how long. It is a description of the text to write, not the legal text itself.
- Template: renders a single `<LegalChecklistItem :text="TEXT" />`.

## Relationships
- Imports `LegalChecklistItem` and the `LegalChecklistText` type from `@/ui/molecules/LegalChecklistItem.vue`. It passes `TEXT` to that component, which does the rendering.
- The dependency graph lists no neighbors. The `privacy-sections` slot is mentioned only in the module doc comment, so how it gets registered is not visible in this file.

## Notes
- The strings are placeholders. The operator has to write the real legal text, covering why the data is kept and for how long.
- Add any new language to `TEXT` alongside `en` and `it`.
