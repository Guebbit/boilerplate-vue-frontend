---
source: src/modules/account/components/AccountPrivacyItem.vue
generated_at: 2026-12-14T10:06:20.079556+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/components/AccountPrivacyItem.vue

## Purpose
A small Vue single-file component that contributes the account-deletion entry to the red box on the privacy page. It is registered in the `privacy-sections` slot as one list item. A build without the `account` module therefore shows none of it. The component holds only a description of the legal text the operator must write, not the text itself.

## Key elements
- `TEXT` (`LegalChecklistText`): bilingual (`en`, `it`) placeholder strings beginning `[Legal text needed]` / `[Testo legale necessario]`. They ask the operator to describe what happens on account deletion: the grace period and what is kept.
- Template: renders a single `<LegalChecklistItem :text="TEXT" />`.

## Relationships
- The graph lists no neighbors for this file.
- It imports `LegalChecklistItem` and the `LegalChecklistText` type from `@/ui/molecules/LegalChecklistItem.vue`, and passes `TEXT` to it for rendering.
- The module comment says it is contributed to the `privacy-sections` slot. The slot registration is not in this file.

## Notes
- The strings are placeholders, so the operator must replace them with real legal copy.
- The `LegalChecklistText` type is keyed by locale (`en` and `it` here).
- The deletion it describes has a grace period before it becomes final.
