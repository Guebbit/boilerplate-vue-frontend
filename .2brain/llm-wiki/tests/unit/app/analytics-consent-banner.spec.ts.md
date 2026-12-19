---
source: tests/unit/app/analytics-consent-banner.spec.ts
source_sha256: 26bafff7416689bf2a6519e729793755d12a11b96bbffc2f478a02f0893d9ad7
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-19T06:32:34.675664+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/analytics-consent-banner.spec.ts

## Purpose
Vitest unit spec for `AppAnalyticsConsentBanner`. It covers the banner's three states: hidden when neither Umami nor Faro is configured, shown while the guest's choice is `unknown` (or the prompt is reopened), and hidden once Accept or Decline is pressed.

## Key elements
- **Mocked `@/infrastructure/analytics-consent.ts`**: `useAnalyticsConsentStore` returns getters for `choice` and `promptOpen`, plus the `grant` and `deny` spies. `isAnalyticsConsentEnabled` returns the mutable `flagEnabled`.
- **Mocked `@/infrastructure/observability/config.ts`**: `readFaroConfig` returns a config only when `faroConfigured` is true. `readUmamiConfig` always returns `undefined`.
- **Mocked `vue-i18n`**: `useI18n().t` returns the key unchanged, so the tests assert on keys such as `analytics-consent.usage` and `analytics-consent.crash-reports`.
- **`mountBanner()`**: mounts the component with a real Pinia and the real Vuetify plugin.
- **`beforeEach`**: resets the flag to enabled, Faro to not configured, choice to `unknown`, `promptOpen` to true, and clears the `grant` and `deny` spies.
- **Tests** (selectors are `data-test` attributes):
  - **Visibility:** the banner is absent when the flag is off. It shows for `unknown`. It shows again for an already-answered visitor when `promptOpen` is true. It hides when `promptOpen` is false after `granted` or `denied`.
  - **Copy:** the usage text always appears. The crash-reports text appears only when Faro is configured.
  - **Buttons:** clicking `analytics-consent-accept` calls `grant` once and never `deny`. Clicking `analytics-consent-decline` does the reverse.
  - **Styling:** Accept and Decline carry the same `v-btn--variant*` and `bg-*` classes. That variant is `tonal`, and Accept has no `bg-primary`.

## Relationships
None. The graph lists no neighbors for this file, so it is a standalone spec.

## Notes
- The mocked store's `choice` and `promptOpen` are getters over the mutable `consentChoice` and `promptOpen` objects. Tests can therefore change them before mounting.
- Visibility follows `promptOpen`, not only `choice`. A `granted` choice with `promptOpen: true` still shows the banner.
- The "renders nothing" test only sets `flagEnabled = false`. Umami is always unconfigured and Faro defaults to unconfigured.
- The usage sentence must not depend on Umami being configured. The test comment says the "yes" also reaches the server.
