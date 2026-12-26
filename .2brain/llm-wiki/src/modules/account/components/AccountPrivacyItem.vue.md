---
source: src/modules/account/components/AccountPrivacyItem.vue
source_sha256: 0a02e5fbdb669cb6ea679aa3bff33236fc63e2672077eae929d2c0adddeac479
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-24T23:31:40.356730+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/components/AccountPrivacyItem.vue

## Purpose
A small Vue component that contributes the account-deletion entry to the red box on the privacy page. Account deletion waits out a grace period before it becomes final. The component is contributed to the `privacy-sections` slot as one list item, so a build without the `account` module omits it. It only describes the text the operator must write. It doesn't contain the final legal text.

## Key elements
- `TEXT` (`LegalChecklistText`): bilingual (`en`, `it`) placeholder strings. Both start with a "[Legal text needed]" marker. They ask the operator to describe what happens when someone deletes their account: the grace period, and what is kept.
- Template: renders a single `<LegalChecklistItem :text="TEXT" />`.

## Relationships
- The file has no graph neighbors.
- In the file itself, it imports `LegalChecklistItem` and the `LegalChecklistText` type from `@/ui/molecules/LegalChecklistItem.vue`. It passes `TEXT` to that component, which does the rendering.
- The module doc says it is contributed to the `privacy-sections` slot. The slot itself is not defined in this file.

## Notes
- The strings are placeholders. The operator has to replace them with real legal text.
- Locale coverage is English and Italian only.
