---
source: tests/unit/app/analytics-consent-banner.spec.ts
source_sha256: d5f81181dd7795c63fe06fe86fcf4a8dcd15dd5872f89d19d9b2ee2e555452b1
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-24T23:49:07.212754+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/analytics-consent-banner.spec.ts

## Purpose
Vitest unit spec for the `AppAnalyticsConsentBanner` Vue component. It covers the banner's three states: hidden when analytics is not configured, shown while the guest's consent choice is unresolved (or the prompt is reopened), and hidden once Accept or Decline is pressed.

## Key elements
- **Mocks**
  - `src/infrastructure/analytics-consent.ts` is mocked. `useAnalyticsConsentStore` returns getters for `choice` and `promptOpen`, plus the `grant` and `deny` spies. `isAnalyticsConsentEnabled` returns the `flagEnabled` variable.
  - `src/infrastructure/observability/config.ts` is mocked. `readFaroConfig` returns a config only when `faroConfigured` is true. `readUmamiConfig` always returns `undefined`.
  - `vue-i18n`'s `useI18n` is overridden so `t(key)` returns the key itself. Assertions therefore match on translation keys.
- **State handles**: `consentChoice`, `promptOpen`, `flagEnabled`, `faroConfigured`, `grant` and `deny`. A `beforeEach` resets them to enabled, no Faro, choice `unknown`, prompt open, and cleared spies.
- **`mountBanner()`**: mounts the component with a real Pinia and the real Vuetify instance (`@/ui/vuetify`).
- **Test cases**
  - Renders nothing when the feature flag is off.
  - Always shows the `analytics-consent.usage` text. It shows `analytics-consent.crash-reports` only when Faro is configured.
  - Shows the banner when the choice is `unknown`.
  - Shows the banner again for an already-answered visitor when `promptOpen` is true.
  - Hides the banner when `promptOpen` is false, for both `granted` and `denied`.
  - The Accept button calls `grant()` only. The Decline button calls `deny()` only.
  - Decline and Accept have the same visual weight. Their `v-btn--variant*` and `bg-*` classes are equal, the variant is `v-btn--variant-tonal`, and Accept has no `bg-primary`.

## Relationships
No graph neighbors are listed, so no dependency-graph interactions are recorded. The spec imports the component under test and the Vuetify setup (`@/ui/vuetify`), and mocks the two infrastructure modules named above.

## Notes
- Elements are located through `data-test` attributes: `analytics-consent-banner`, `analytics-consent-accept` and `analytics-consent-decline`.
- The store mock exposes `choice` and `promptOpen` as getters over plain `{ value }` objects, so tests change state by assigning to those objects before mounting.
- Visibility is checked against `promptOpen` as well as `choice`. A `granted` choice with `promptOpen: true` still shows the banner.
- The Umami mock is deliberately `undefined`. A test comment says the usage sentence must not depend on Umami being present.
