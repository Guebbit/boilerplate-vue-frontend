---
source: src/modules/site/components/PrivacyChecklist.vue
source_sha256: 7b3601c83fb4a6d332cfe43391822bdd2e56e867f8feede5d8b578f01a080773
context_sha256: 223e02502182674a532833b82864e99453d114f4fc060f5b55db40402786d9bc
generated_at: 2026-12-29T06:09:51.104764+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/site/components/PrivacyChecklist.vue

## Purpose
Renders the bulleted list inside the privacy page's red box. The list tells the operator which legal texts they still have to write. It starts with items that apply on every tier. These are the consent banner and the crash reports, which run everywhere. Each module that processes its own data then adds its own items, so a build without that module lists nothing about it.

## Key elements
- **Named `<script>` block**: sets `name: 'PrivacyChecklist'` for devtools and `<KeepAlive>`. `<script setup>` can't declare a name itself, so the name lives in this separate block.
- **`ITEMS`**: a `LegalChecklistText[]` with bilingual (`en`/`it`) entries. Each one describes the text to write, not the text itself. The entries cover:
  - the right to complain to the data-protection authority
  - the usage statistics the consent banner asks about
  - the crash reports sent from the browser
  - data-subject rights (copy, correction, deletion) and how to request them, also without an account
  - what the server records about a visit (logs, abuse and rate protection, the proxy in front), including why and for how long
- **`contributions`**: the result of `useSlot('privacy-sections')` from `@/kernel/slots.ts`. It holds the components other modules contribute.
- **Template**: a `<ul data-test="privacy-checklist">`. It renders one `LegalChecklistItem` per entry in `ITEMS`. After those it renders each contributed component with `<component :is>`, and each contribution can supply one or more list items.

## Relationships
- `src/modules/site/views/PrivacyPage.vue` is the neighbor in the dependency graph. The checklist is the content of the red box on that page.
- `@/ui/molecules/LegalChecklistItem.vue` renders each built-in item. This file also takes the `LegalChecklistText` type from it.
- `@/kernel/slots.ts` supplies `useSlot`. Other modules fill the `privacy-sections` slot to add their own checklist items.

## Notes
- The `[Legal text needed]` / `[Testo legale necessario]` prefixes mark placeholders. They are instructions to the operator and are not legal copy.
- The built-in items are indexed by position (`:key="index"`). Contributed items use `'c-' + index` keys.
