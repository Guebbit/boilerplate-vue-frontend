---
source: src/modules/site/components/PrivacyChecklist.vue
source_sha256: e7d9770d456f9715745d0d596562702ad5e3bfc7c57a4fe0e41c10d9803a0cdb
context_sha256: 223e02502182674a532833b82864e99453d114f4fc060f5b55db40402786d9bc
generated_at: 2026-12-14T11:09:23.742573+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/site/components/PrivacyChecklist.vue

## Purpose
Renders the bulleted list inside the privacy page's red box. The list tells the operator which legal texts they still have to write. It starts with the items that apply on every tier, and then adds items contributed by other modules, so a build without a given module lists nothing for it.

## Key elements
- **Named script block**: a plain `<script>` that exports `name: 'PrivacyChecklist'`. This gives the SFC a stable name for devtools and `<KeepAlive>`, because `<script setup>` cannot declare one.
- **`ITEMS`**: a `LegalChecklistText[]` with bilingual (`en`/`it`) descriptions of the text to write. They are descriptions, never the legal text itself. The three items are:
  - the right to complain to the data-protection authority;
  - the usage statistics the consent banner asks about;
  - the crash reports sent from the browser.
- **`contributions`**: `useSlot('privacy-sections')`, the components other modules contribute.
- **Template**: a `<ul data-test="privacy-checklist">` that does two things.
  - It renders one `LegalChecklistItem` per entry in `ITEMS`.
  - It then renders each contributed component with `<component :is>`.

## Relationships
- `src/modules/site/views/PrivacyPage.vue` is the neighbor in the graph. This checklist is the list shown in that page's red box.

## Notes
- Each contributed component is rendered directly inside the `<ul>`, so it should output `<li>` items (one or more).
- Static items are keyed by index, and contributions use a `'c-' + index` key.
- The fixed items are tier-independent because the consent banner and crash reports run everywhere. Module-specific items belong in the `privacy-sections` slot, not in `ITEMS`.
