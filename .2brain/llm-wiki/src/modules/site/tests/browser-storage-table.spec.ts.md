---
source: src/modules/site/tests/browser-storage-table.spec.ts
generated_at: 2026-12-14T08:27:41.515216+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/site/tests/browser-storage-table.spec.ts

## Purpose
Vitest spec for the `BrowserStorageTable` component, the privacy page's "Cookies and storage" section. It checks that the section lists the browser-storage items the shell itself sets, shows config-dependent rows only when configured, and renders extra `<tbody>` blocks that modules contribute through the `privacy-storage` slot.

## Key elements
- **`mountTable(slots)`**: helper that mounts `BrowserStorageTable` with the Vuetify plugin and provides `slots` under `SLOTS_KEY`. It defaults to `{}`, meaning no module contributes anything.
- **Hoisted `analytics` / `faro` flags**: mutable `{ value: boolean }` objects that control the mocked `isAnalyticsConsentEnabled()` and `readFaroConfig()`. `readFaroConfig()` returns `{ url: 'https://faro.test' }` when its flag is true and `undefined` otherwise. `beforeEach` resets both to `false`.
- **`vue-i18n` mock**: `useI18n().t` returns the translation key unchanged. If parameters are passed, it appends them as JSON. The tests therefore assert on raw keys such as `browser-storage.rows.toursSeen.purpose`.
- **Test cases**:
  - The root is `section#cookies`. The `storage-row-toursSeen` row shows the item name plus its purpose and lifetime keys.
  - With no module contributions, `storage-row-session` and `storage-row-guestCart` are absent.
  - `storage-row-analyticsConsent` appears only when analytics is enabled. `storage-row-faroNavigation` appears when Faro is configured.
  - Two stub components in the `privacy-storage` slot render after the shell rows, giving 3 `<tbody>` elements in total.

## Relationships
- Tests `src/modules/site/components/BrowserStorageTable.vue`. It mounts the component and relies on its `data-test="storage-row-<name>"` attributes and `section#cookies` id.

## Notes
- Rows are identified by `data-test` attributes: `storage-row-<key>`.
- The component's shell rows are one `<tbody>`, and each slot contribution adds another. The test therefore expects `1 + 2 = 3`.
- `SLOTS_KEY` is cast `as symbol` when used as a computed `provide` key.
- The Vuetify plugin (`@/ui/vuetify`), the slots key (`@/kernel/slots.ts`), and the analytics-consent and Faro config modules (mocked) are imported by the spec but are not among this file's graph neighbors.
