---
source: src/modules/site/components/BrowserStorageTable.vue
generated_at: 2026-12-14T11:08:52.699486+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/site/components/BrowserStorageTable.vue

## Purpose
Renders the "Cookies and storage" section (`#cookies`) of the privacy page: a table listing every cookie and storage key the app leaves in the browser, one row per item. The content is generated from code (`src/infrastructure/browser-storage.ts`), not placeholder text, so it remains even when the operator replaces the placeholder privacy text above it. Purpose and lifetime cells are translation keys, so admins can override them at runtime.

## Key elements
- **Named component block** (`<script lang="ts">`): exports `name: 'BrowserStorageTable'` for devtools and `<KeepAlive>`, since `<script setup>` cannot declare a name.
- **`items`**: the shell's own storage items, computed once via `browserStorageFor({ analytics, faro })` and filtered to `owner === 'shell'`. `analytics` comes from `isAnalyticsConsentEnabled()` and `faro` from `readFaroConfig() !== undefined`. Items tied to analytics or crash reports are therefore omitted when the site configures neither.
- **`contributions`**: `useSlot('privacy-storage')`, an array of components that each render a `<tbody>` of rows from other modules.
- **Template**: a `<section id="cookies" data-test="browser-storage">` with a title and intro text, then a `v-table` with seven column headers (name, kind, setter, party, purpose, lifetime, necessity). The first `<tbody>` renders one `BrowserStorageRow` (imported from `@/ui/molecules/BrowserStorageRow.vue`) per shell item, keyed by `item.id`. Each slot contribution follows through `<component :is>`.
- **`v-focusable-scroll`** directive: applied to the table and labelled with the section title.
- All visible text uses `t('browser-storage.*')` keys via `vue-i18n`.

## Relationships
- **`src/modules/site/views/PrivacyPage.vue`**: the consumer. The page hosts this section as the `#cookies` block.
- **`src/modules/site/index.ts`**: the module entry. It is a graph neighbor of this component.
- **`src/modules/site/tests/browser-storage-table.spec.ts`**: tests for this component. The `data-test="browser-storage"` attribute is a hook for them.

## Notes
- The shell owns only its own rows (`shared/rules/browser-storage.yaml`). Rows from other modules arrive through the `privacy-storage` slot, so a build without such a module lists nothing of it.
- `items` is computed once at setup and is not reactive. Changes to the analytics or Faro configuration after setup will not update the table.
- Contributed slot entries must render a `<tbody>`, because they are placed directly inside the `v-table`.
