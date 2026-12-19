---
source: src/modules/account/components/AccountPrivacyItem.vue
generated_at: 2026-12-19T06:10:59.284385+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/components/AccountPrivacyItem.vue

## Purpose
A small Vue single-file component that adds the account-deletion entry to the red box on the privacy page. Deletion waits out a grace period before it becomes final. The component is contributed to the `privacy-sections` slot as one list item, so a build without the `account` module shows none of it. It holds only a description of the text the operator must write, not the final legal text.

## Key elements
- `TEXT` (`LegalChecklistText`): a constant with `en` and `it` placeholder strings. Both start with a "[Legal text needed]" marker and ask the operator to describe what happens on account deletion: the grace period and what is kept.
- Template: renders a single `<LegalChecklistItem :text="TEXT" />`.

## Relationships
- The file has no graph neighbors.
- It imports `LegalChecklistItem` and the `LegalChecklistText` type from `@/ui/molecules/LegalChecklistItem.vue` and passes `TEXT` to it.
- The module doc says it is contributed to the `privacy-sections` slot. The registration is not in this file.

## Notes
- The strings are placeholders. The operator has to replace them with the real legal wording.
- Both `en` and `it` locales are provided.
- The component has no props, state, or logic.
