---
source: src/modules/site/components/BrowserStorageTable.vue
source_sha256: d0a7767f0ab62721b730e1660739c3078367e9a7d9a8ceb64573f01fc36f1d58
context_sha256: 0a141af22584ccf80ffa06af2e9c9cd5b7cd229e6979b9fc62504d4991a33d33
generated_at: 2026-12-15T05:21:56.049249+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/site/components/BrowserStorageTable.vue

## Purpose
Renders the "Cookies and storage" section (`#cookies`) of the privacy page. It lists every cookie and storage key the app leaves in the browser, one table row each, generated from code in `src/infrastructure/browser-storage.ts`. Because it is generated content rather than placeholder text, it stays when an operator replaces the placeholder text above it. Purpose and lifetime cells are translation keys, so admins can override them at runtime.

## Key elements
- **Named component block**: a plain `<script>` block exports `{ name: 'BrowserStorageTable' }`. This gives devtools and `<KeepAlive>` a stable name, since `<script setup>` cannot declare one.
- **`items`**: the result of `browserStorageFor({ analytics, faro })`, filtered to `owner === 'shell'`.
  - `analytics` comes from `isAnalyticsConsentEnabled()`.
  - `faro` is true when `readFaroConfig()` is not `undefined`.
  - Items tied to analytics or crash reports are therefore left out when the site configures neither, so the page never lists a cookie the site cannot set.
- **`contributions`**: `useSlot('privacy-storage')`. Each entry is a `<tbody>` supplied by another module, rendered with `<component :is>`.
- **Template**: a `<section id="cookies" data-test="browser-storage">` with a title and intro from `browser-storage.*` i18n keys. It contains a `v-table` with seven columns: name, kind, setter, party, purpose, lifetime and necessity. It has one `<tbody>` of `BrowserStorageRow` entries for the shell's items, followed by the contributed `<tbody>`s.
- **`v-focusable-scroll`**: applied to the table and labelled with the section title.

## Relationships
- **`src/modules/site/views/PrivacyPage.vue`**: the host page. This component supplies its `#cookies` section.
- **`src/modules/site/index.ts`**: the site module's entry point, a neighbor in the graph.
- **`src/modules/site/tests/browser-storage-table.spec.ts`**: the spec for this component.

## Notes
- This component owns only the shell's own rows, which are defined in `shared/rules/browser-storage.yaml`. Every other row belongs to the module that sets it and arrives through the `privacy-storage` slot. A build without that module lists nothing of it.
- `items` is computed once at setup and is not reactive. Changes to analytics or Faro configuration after the component is set up won't update it.
