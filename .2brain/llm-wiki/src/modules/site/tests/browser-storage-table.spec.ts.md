---
source: src/modules/site/tests/browser-storage-table.spec.ts
source_sha256: 4c230ef3248a734cdb2b4a61b5822dc7fd2e98fd78820e6b9d678f51482cdb51
context_sha256: ca23aa50a33081efeb3c701d2b211b85b1f2f23bba203d1d7fb78318e938f35b
generated_at: 2026-12-15T05:22:36.546115+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/site/tests/browser-storage-table.spec.ts

## Purpose
Vitest spec for the `BrowserStorageTable` component, which renders the privacy page's "Cookies and storage" section. It checks that the shell's own storage items appear as rows with translation-key cells, that some rows are conditional, and that modules can add their own `<tbody>` blocks through the `privacy-storage` slot.

## Key elements
- **`mountTable(slots = {})`**: helper that mounts `BrowserStorageTable` with the `vuetify` plugin. It provides the given `Slots` object under `SLOTS_KEY`.
- **Hoisted state (`analytics`, `faro`)**: mutable flags created with `vi.hoisted`. `beforeEach` resets both to `false`.
- **`vue-i18n` mock**: `useI18n().t` returns the key. If parameters are passed, it appends them as JSON. Assertions can therefore match on raw translation keys.
- **`@/infrastructure/analytics-consent.ts` mock**: `isAnalyticsConsentEnabled` returns `analytics.value`.
- **`@/infrastructure/observability/config.ts` mock**: `readFaroConfig` returns `{ url: 'https://faro.test' }` when `faro.value` is true, and `undefined` otherwise.
- **Test cases**:
  - The component renders `section#cookies`. It has a `storage-row-toursSeen` row whose text includes `toursSeen` and the `browser-storage.rows.toursSeen.purpose` and `.lifetime` keys.
  - The module-owned rows `storage-row-session` and `storage-row-guestCart` are absent when no module contributes them.
  - `storage-row-analyticsConsent` and `storage-row-faroNavigation` appear only when analytics consent and Faro config are enabled.
  - Two `privacy-storage` slot contributions render after the shell rows. With them, `findAll('tbody')` has length 3, and both contributed rows are found.

## Relationships
- Tests `src/modules/site/components/BrowserStorageTable.vue`, which it mounts directly.
- Mocks the analytics-consent and Faro config modules so the component's conditional rows can be toggled.

## Notes
- Rows are located by `data-test="storage-row-<name>"` attributes. Contributed test components must use the same convention.
- The expected `tbody` count of 3 means one shell `<tbody>` plus one per contributed module component.
- `SLOTS_KEY` is cast `as symbol` when used as a `provide` key.
