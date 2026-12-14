---
source: tests/unit/app/analytics-consent-banner.spec.ts
source_sha256: 26bafff7416689bf2a6519e729793755d12a11b96bbffc2f478a02f0893d9ad7
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:54:22.013511+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/analytics-consent-banner.spec.ts

## Purpose
Vitest unit tests for `AppAnalyticsConsentBanner`. They cover its visibility states (hidden when analytics is not enabled, shown while a prompt is open, hidden after an answer), the explanatory text it shows, and the Accept and Decline buttons.

## Key elements
- **Mocked consent store** (`src/infrastructure/analytics-consent.ts`): `useAnalyticsConsentStore` returns getters for `choice` and `promptOpen`, plus the spies `grant` and `deny`. `isAnalyticsConsentEnabled` returns the `flagEnabled` variable.
- **Mocked observability config** (`src/infrastructure/observability/config.ts`): `readFaroConfig` returns a collector URL only when `faroConfigured` is true. `readUmamiConfig` always returns `undefined`.
- **Mocked `vue-i18n`**: `useI18n().t` returns the key unchanged, so assertions match on keys such as `analytics-consent.usage` and `analytics-consent.crash-reports`.
- **`mountBanner()`**: mounts the component with a real Pinia and the real Vuetify plugin from `@/ui/vuetify`.
- **`beforeEach`**: resets `flagEnabled = true`, `faroConfigured = false`, `choice = 'unknown'`, `promptOpen = true`, and resets both spies.
- **Test cases**:
  - Nothing renders when the flag is off.
  - The crash-reports sentence appears only when Faro is configured.
  - The usage sentence always appears, with or without Faro.
  - The banner shows while the choice is `unknown`.
  - The banner shows again for a `granted` visitor when `promptOpen` is true.
  - The banner is hidden when `promptOpen` is false, after either `granted` or `denied`.
  - Clicking Accept calls `grant()` once and not `deny()`. Clicking Decline calls `deny()` once and not `grant()`.
  - Decline and Accept have the same visual weight.

## Relationships
No dependency-graph neighbors. The file imports the `AppAnalyticsConsentBanner` component and `@/ui/vuetify` directly, and replaces the consent store, observability config and `vue-i18n` with mocks.

## Notes
- Elements are found through `data-test` attributes: `analytics-consent-banner`, `analytics-consent-accept` and `analytics-consent-decline`.
- The store mock exposes `choice` and `promptOpen` as getters over mutable holder objects, so tests change state before mounting.
- Visibility is driven by `promptOpen` (reopening shows the banner even after an answer), not by `choice` alone.
- The test titled "renders nothing when neither Umami nor Faro is configured" sets `flagEnabled = false`. It does not change the Umami or Faro config mocks.
- The button-parity test compares only classes starting with `v-btn--variant` or `bg-`. It requires both buttons to use the `v-btn--variant-tonal` class and Accept not to have `bg-primary`.
- The click tests return the promise from `trigger('click')` instead of using `async`/`await`.
