---
source: src/modules/site/components/PrivacyChecklist.vue
source_sha256: e7d9770d456f9715745d0d596562702ad5e3bfc7c57a4fe0e41c10d9803a0cdb
context_sha256: 223e02502182674a532833b82864e99453d114f4fc060f5b55db40402786d9bc
generated_at: 2026-12-14T08:27:03.576204+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/site/components/PrivacyChecklist.vue

## Purpose
Renders the bulleted list inside the privacy page's red box. It lists the legal texts the operator still has to write. It starts with items that apply to every tier, then adds items contributed by other modules, so a build without a given module lists nothing for it.

## Key elements
- **Named `<script>` block**: exports `name: 'PrivacyChecklist'`. This gives the SFC a stable name for devtools and `<KeepAlive>`, because `<script setup>` cannot declare one.
- **`ITEMS`**: a `LegalChecklistText[]` with bilingual (`en`/`it`) entries. Each one describes a text to write and is not the text itself. The three entries cover:
  - the right to complain to the data-protection authority;
  - the usage statistics the consent banner asks about;
  - the crash reports sent from the browser.
- **`contributions`**: the result of `useSlot('privacy-sections')`. It holds the components other modules register to add their own checklist items.
- **Template**: a `<ul data-test="privacy-checklist">`. It renders one `LegalChecklistItem` per entry in `ITEMS`, keyed by index. It then renders each slot contribution through `<component :is>`, with keys prefixed `c-`.

## Relationships
- Used by `src/modules/site/views/PrivacyPage.vue`, which is the privacy page that shows this checklist in its red box.

## Notes
- Contributed components sit directly inside the `<ul>`, so each should render one or more list items (`<li>`).
- Do not put legal text in `ITEMS`. The entries are descriptions, each prefixed `[Legal text needed]` / `[Testo legale necessario]`.
- Adding a new item for every tier means adding a bilingual entry to `ITEMS`. A module-specific item goes through the `privacy-sections` slot.
