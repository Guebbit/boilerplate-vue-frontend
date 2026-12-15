---
source: tests/unit/app/analytics-consent-banner.spec.ts
generated_at: 2026-12-14T12:07:01.155215+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/analytics-consent-banner.spec.ts

## Purpose
Vitest unit spec for the `AppAnalyticsConsentBanner` Vue component. It covers the banner's three states: hidden when analytics isn't enabled or configured, shown while the visitor's consent choice is `unknown` (or the prompt is reopened), and hidden again once either button is pressed.

## Key elements
- **Mocked consent store** (`src/infrastructure/analytics-consent.ts`): `useAnalyticsConsentStore` returns getters for `choice` and `promptOpen`, plus the `grant` and `deny` spies. `isAnalyticsConsentEnabled` reads the `flagEnabled` variable.
- **State holders**: `consentChoice` (`'unknown' | 'granted' | 'denied'`), `promptOpen`, `flagEnabled` and `faroConfigured`. `beforeEach` resets them and the spies.
- **Mocked observability config** (`src/infrastructure/observability/config.ts`): `readFaroConfig` returns a collector URL only when `faroConfigured` is true. `readUmamiConfig` always returns `undefined`.
- **Mocked `vue-i18n`**: `useI18n().t` returns the key, so assertions check i18n keys rather than translated text.
- **`mountBanner()`**: mounts the component with a real Pinia and the real Vuetify instance.
- **Test cases**:
  - Visibility: the banner is not rendered when the feature flag is off. It is shown when the choice is `unknown`. It is shown again when reopened after an answer. It is hidden once granted or denied with the prompt closed.
  - Text: `analytics-consent.crash-reports` appears only when Faro is configured. `analytics-consent.usage` appears regardless of Faro.
  - Buttons: `analytics-consent-accept` calls `grant()` once and never `deny()`. `analytics-consent-decline` calls `deny()` once and never `grant()`.
  - Equal weight: Accept and Decline share the same `v-btn--variant*` and `bg-*` classes. The variant is `tonal`, and Accept does not have `bg-primary`.

## Relationships
No graph neighbors are listed. The spec imports and mounts the `AppAnalyticsConsentBanner.vue` component, mocks the consent store and the observability config module, and uses the shared Vuetify instance for rendering.

## Notes
- The banner is located through `data-test` attributes: `analytics-consent-banner`, `analytics-consent-accept` and `analytics-consent-decline`.
- Visibility is driven by the mocked `promptOpen` value, not by `choice` alone. A `granted` choice with `promptOpen = true` still shows the banner.
- The test named "renders nothing when neither Umami nor Faro is configured" does this by setting `flagEnabled = false`. Umami is always unconfigured in this file.
- The Decline button must not be visually weaker than Accept. The last test compares their variant and background classes.
