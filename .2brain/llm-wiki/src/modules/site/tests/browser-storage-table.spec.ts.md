---
source: src/modules/site/tests/browser-storage-table.spec.ts
generated_at: 2026-12-14T11:10:04.431046+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/site/tests/browser-storage-table.spec.ts

## Purpose
Vitest spec for the `BrowserStorageTable` component, the privacy page's "Cookies and storage" section. It checks that the section lists one row per storage item the shell itself sets, shows config-dependent rows only when enabled, and renders extra `<tbody>` blocks that modules contribute through the `privacy-storage` slot.

## Key elements
- **`mountTable(slots)`**: mounts `BrowserStorageTable` with the Vuetify plugin. It provides `slots` under `SLOTS_KEY` (default `{}`) to simulate module contributions.
- **`analytics` / `faro` (via `vi.hoisted`)**: mutable flags that drive the mocked config. Both are reset to `false` in `beforeEach`.
- **Mocks**:
  - `vue-i18n`: `useI18n().t` returns the key itself. When parameters are passed, it appends them as JSON. This lets tests assert on translation keys.
  - `src/infrastructure/analytics-consent.ts`: `isAnalyticsConsentEnabled` returns the `analytics` flag.
  - `src/infrastructure/observability/config.ts`: `readFaroConfig` returns `{ url: 'https://faro.test' }` when `faro` is set, otherwise `undefined`.
- **Test cases**:
  - Renders `section#cookies` and a `storage-row-toursSeen` row. The row contains the `toursSeen` name plus the `browser-storage.rows.toursSeen.purpose` and `.lifetime` keys.
  - `storage-row-session` and `storage-row-guestCart` are absent when no module contributes them.
  - `storage-row-analyticsConsent` and `storage-row-faroNavigation` appear only when analytics and faro are enabled.
  - Two `privacy-storage` slot components each render their own `<tbody>`, giving 3 `<tbody>` elements in total (the shell's plus 2).

## Relationships
- Tests `src/modules/site/components/BrowserStorageTable.vue`, which is the only graph neighbor and the component under test. Rows are located by `data-test="storage-row-<name>"` attributes.

## Notes
- Cell text is asserted as raw translation keys, not translated strings, because `t` is mocked to return the key.
- The slot contributions in the test are plain `{ template: ... }` component definitions that each render a `<tbody>`.
- Besides the component, the spec imports `SLOTS_KEY` and the `Slots` type from `@/kernel/slots.ts` and the Vuetify instance from `@/ui/vuetify`.
