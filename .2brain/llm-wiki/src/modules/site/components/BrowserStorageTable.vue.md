---
source: src/modules/site/components/BrowserStorageTable.vue
generated_at: 2026-12-14T08:26:34.230053+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/site/components/BrowserStorageTable.vue

## Purpose
Renders the "Cookies and storage" section (`#cookies`) of the privacy page: a table listing every cookie and storage key the app leaves in the browser, one row per item. The content is generated from code (`src/infrastructure/browser-storage.ts`) rather than written by hand, so it remains even when the operator replaces the placeholder text above it. Purpose and lifetime cells are translation keys, so admins can override them at runtime.

## Key elements
- **Named `<script>` block**: exports `name: 'BrowserStorageTable'` for devtools and `<KeepAlive>`, since `<script setup>` cannot declare a name.
- **`items`**: the shell's own storage items, computed once from `browserStorageFor({ analytics, faro })` and filtered to `owner === 'shell'`.
  - `analytics` comes from `isAnalyticsConsentEnabled()`.
  - `faro` is true when `readFaroConfig()` returns something other than `undefined`.
  - Items tied to analytics or crash reports are therefore omitted when the site configured neither.
- **`contributions`**: `useSlot('privacy-storage')`. Each entry is a component that renders a `<tbody>` of rows contributed by another module.
- **Template**: a `<section id="cookies" data-test="browser-storage">` with a translated title and intro, and a `v-table` with seven column headers (name, kind, setter, party, purpose, lifetime, necessity). The first `<tbody>` renders one `BrowserStorageRow` per shell item. After it, each slot contribution is rendered via `<component :is>`.
- **`v-focusable-scroll`**: applied to the table with the translated title as its label (from `@/ui/directives/focusable-scroll`).

## Relationships
- **`src/modules/site/views/PrivacyPage.vue`**: hosts this component as the page's cookies section.
- **`src/modules/site/index.ts`**: the site module's entry point, a graph neighbor of this file.
- **`src/modules/site/tests/browser-storage-table.spec.ts`**: tests this component. The `data-test="browser-storage"` hook is on the root section.

## Notes
- The component owns only the shell's rows (defined in `shared/rules/browser-storage.yaml`). Rows for storage set by other modules arrive via the `privacy-storage` slot, so a build without that module lists none of its storage.
- `items` is computed once at setup and is not reactive.
- Contributed rows are keyed by array index.
- Each shell row is rendered by `BrowserStorageRow` (`@/ui/molecules/BrowserStorageRow.vue`), and the `privacy-storage` slot comes from `@/kernel/slots.ts`.
