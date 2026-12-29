---
source: src/modules/site/components/PrivacyChecklist.vue
source_sha256: 7b3601c83fb4a6d332cfe43391822bdd2e56e867f8feede5d8b578f01a080773
context_sha256: 223e02502182674a532833b82864e99453d114f4fc060f5b55db40402786d9bc
generated_at: 2026-12-29T05:12:17.885061+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/site/components/PrivacyChecklist.vue

## Purpose
Renders the list shown inside the privacy page's red box. It lists the legal texts the operator still has to write. It starts with items that apply to every tier (the consent banner and the crash reports run everywhere). It then appends items contributed by other modules through the `privacy-sections` slot. A build without a given module therefore doesn't list that module's item.

## Key elements
- **Named script block**: a plain `<script>` that exports `name: 'PrivacyChecklist'`. It gives the SFC a stable name for devtools and `<KeepAlive>`, because `<script setup>` can't declare one.
- **`ITEMS`**: a `LegalChecklistText[]` of five bilingual (`en`/`it`) descriptions of the text to write. Each is a "[Legal text needed]" prompt, not the legal text itself. The topics are:
  - the right to complain to the data-protection authority
  - the usage statistics the consent banner asks about
  - the crash reports sent from the browser
  - data rights (copy, correction, deletion) and how to request them, including without an account
  - what the server records about a visit (logs, abuse and repeat-request protection, the proxy in front), why, and for how long
- **`contributions`**: the result of `useSlot('privacy-sections')`. It holds the components other modules register, each adding one or more list items.
- **Template**: a `<ul data-test="privacy-checklist">`. It renders one `LegalChecklistItem` per entry in `ITEMS`, then each contributed component through `<component :is>`.

## Relationships
- Used by `src/modules/site/views/PrivacyPage.vue`, which shows this checklist in its red box.
- Imports `useSlot` from `@/kernel/slots.ts` to read the `privacy-sections` slot.
- Imports `LegalChecklistItem` and the `LegalChecklistText` type from `@/ui/molecules/LegalChecklistItem.vue` to render each item.

## Notes
- Contributed components are rendered directly inside the `<ul>`. They should therefore output list items, as the doc comment says ("one or more list items each").
- `ITEMS` are keyed by index, and contributions by `'c-' + index`.
