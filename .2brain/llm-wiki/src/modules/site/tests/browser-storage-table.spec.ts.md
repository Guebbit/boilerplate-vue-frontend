---
source: src/modules/site/tests/browser-storage-table.spec.ts
source_sha256: 4c230ef3248a734cdb2b4a61b5822dc7fd2e98fd78820e6b9d678f51482cdb51
context_sha256: ca23aa50a33081efeb3c701d2b211b85b1f2f23bba203d1d7fb78318e938f35b
generated_at: 2026-12-19T06:22:15.100369+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/site/tests/browser-storage-table.spec.ts

## Purpose
Vitest spec for the `BrowserStorageTable` component, the privacy page's "Cookies and storage" section. It checks that the table lists the items the shell itself sets, hides rows that belong to modules, shows analytics-related rows only when configured, and renders module-contributed `<tbody>` blocks from the `privacy-storage` slot.

## Key elements
- **`mountTable(slots)`**: mounts `BrowserStorageTable` with the Vuetify plugin. It provides `slots` under `SLOTS_KEY`, defaulting to `{}`.
- **`vi.hoisted` flags (`analytics`, `faro`)**: mutable booleans that drive the mocked config. `beforeEach` resets both to `false`.
- **`vue-i18n` mock**: `useI18n().t` returns the key unchanged. If parameters are passed, it appends their JSON. Assertions therefore match on translation keys, not translated text.
- **`@/infrastructure/analytics-consent.ts` mock**: `isAnalyticsConsentEnabled` returns `analytics.value`.
- **`@/infrastructure/observability/config.ts` mock**: `readFaroConfig` returns `{ url: 'https://faro.test' }` when `faro.value` is true, otherwise `undefined`.
- **Test cases**:
  - The root is `section#cookies`. The `toursSeen` row (`data-test="storage-row-toursSeen"`) contains its name plus the `browser-storage.rows.toursSeen.purpose` and `.lifetime` keys.
  - With no slot contributions, the `session` and `guestCart` rows are absent.
  - `analyticsConsent` and `faroNavigation` rows appear only when both analytics and Faro are enabled.
  - Two `privacy-storage` slot entries render their own `<tbody>`, giving 3 `tbody` elements in total (the shell's plus the two modules').

## Relationships
- Tests `src/modules/site/components/BrowserStorageTable.vue`, mounting it directly.
- Uses the `@/ui/vuetify` plugin and `SLOTS_KEY` plus the `Slots` type to simulate module contributions. These are imported dependencies, not graph neighbors.

## Notes
- Rows are located with `data-test="storage-row-<id>"` selectors.
- `SLOTS_KEY` is cast `as symbol` when used as a `provide` key.
- Slot contributions are inline component definitions with a `template` string. They are not real module components.
