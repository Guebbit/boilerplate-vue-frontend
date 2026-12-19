---
source: src/modules/site/components/BrowserStorageTable.vue
source_sha256: d0a7767f0ab62721b730e1660739c3078367e9a7d9a8ceb64573f01fc36f1d58
context_sha256: 0a141af22584ccf80ffa06af2e9c9cd5b7cd229e6979b9fc62504d4991a33d33
generated_at: 2026-12-19T06:21:55.145488+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/site/components/BrowserStorageTable.vue

## Purpose
Renders the "Cookies and storage" section (`#cookies`) of the privacy page. It lists every cookie and storage key the app leaves in the browser, one table row each, generated from `src/infrastructure/browser-storage.ts`. Because it is generated from code, it stays on the page when an operator replaces the placeholder text above it. The purpose and lifetime cells are translation keys, so admins can override them at runtime like other text.

## Key elements
- **Named script block**: a plain `<script>` exporting `name: 'BrowserStorageTable'`. `<script setup>` cannot declare a name, so this gives the component a stable name for devtools and `<KeepAlive>`.
- **`items`**: the result of `browserStorageFor({ analytics: isAnalyticsConsentEnabled(), faro: readFaroConfig() !== undefined })`, filtered to `owner === 'shell'`. Items tied to analytics or crash reports are left out when the site has configured neither, so the page never lists a cookie the site cannot set.
- **`contributions`**: `useSlot('privacy-storage')`. Each entry is a `<tbody>` supplied by another module.
- **Template**:
  - A `<section id="cookies" data-test="browser-storage">` with a translated title and intro.
  - A `v-table` with seven translated column headers: name, kind, setter, party, purpose, lifetime and necessity.
  - A first `<tbody>` with one `BrowserStorageRow` per shell item, keyed by `item.id`.
  - After it, one dynamic `<component :is>` per slot contribution.
- The table uses the `vFocusableScroll` directive, labelled with the section title.

## Relationships
- **`src/modules/site/views/PrivacyPage.vue`**: the page that hosts this section. The `#cookies` anchor and the "stays when the placeholder is replaced" behaviour refer to it.
- **`src/modules/site/index.ts`**: the site module's entry point and a graph neighbour. The file content doesn't show how the two connect.
- **`src/modules/site/tests/browser-storage-table.spec.ts`**: the spec for this component, which can target it through `data-test="browser-storage"`.

## Notes
- Only the shell's own rows (from `shared/rules/browser-storage.yaml`) are rendered directly. Rows for any other module's storage come in through the `privacy-storage` slot. A build without that module therefore lists none of its rows.
- `items` is computed once at setup and is not reactive.
- Slot contributions are keyed by their array index.
