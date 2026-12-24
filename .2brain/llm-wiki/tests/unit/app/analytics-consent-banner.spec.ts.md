---
source: tests/unit/app/analytics-consent-banner.spec.ts
source_sha256: d5f81181dd7795c63fe06fe86fcf4a8dcd15dd5872f89d19d9b2ee2e555452b1
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-24T23:25:56.450753+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/analytics-consent-banner.spec.ts

## Purpose
Vitest unit spec for the `AppAnalyticsConsentBanner` Vue component. It covers the banner's three states: hidden when analytics isn't configured, shown while the guest's consent is undecided (or the prompt is reopened), and hidden again after Accept or Decline.

## Key elements
- **`grant` / `deny`**: `vi.fn()` stubs for the consent store's actions. Tests assert which one a button click calls.
- **`promptOpen`, `consentChoice`**: mutable `{ value }` holders. The mocked store exposes them through getters, so tests can change store state before mounting. `consentChoice` is `'unknown' | 'granted' | 'denied'`.
- **`flagEnabled`, `faroConfigured`**: module-level toggles. They control the mocked `isAnalyticsConsentEnabled()` and `readFaroConfig()`.
- **Mocks**:
  - The analytics-consent infrastructure module is mocked with a fake `useAnalyticsConsentStore` and `isAnalyticsConsentEnabled`.
  - The observability config module is mocked with `readFaroConfig`, which returns a URL only when `faroConfigured` is true. `readUmamiConfig` always returns `undefined`.
  - `vue-i18n`'s `useI18n` is replaced so `t(key)` returns the key itself.
- **`mountBanner()`**: mounts the component with a real Pinia and the real Vuetify plugin.
- **`beforeEach`**: resets the flags, the choice to `'unknown'`, `promptOpen` to `true`, and both stubs.

Test cases:
- Renders nothing when the feature flag is off.
- Always shows the `analytics-consent.usage` text. It shows `analytics-consent.crash-reports` only when Faro is configured.
- Shows the banner when the choice is unknown.
- Shows it again for an already-answered visitor when `promptOpen` is true.
- Hides it when granted or denied with `promptOpen` false.
- Accept calls `grant()` once and not `deny()`. Decline calls `deny()` once and not `grant()`.
- Decline and Accept have the same visual weight. Their `v-btn--variant*` and `bg-*` classes match, the variant is `tonal`, and Accept has no `bg-primary`.

## Relationships
No graph neighbors are listed, so this spec has no tracked dependency-graph connections. It is a standalone test file. It exercises the `AppAnalyticsConsentBanner` component and the Vuetify plugin, and it mocks the consent store and observability config modules.

## Notes
- Elements are found through `data-test` attributes: `analytics-consent-banner`, `analytics-consent-accept` and `analytics-consent-decline`.
- Visibility is driven by `promptOpen`, not by `choice` alone. A `granted` choice with `promptOpen: true` still shows the banner.
- The "hidden when not configured" test only sets `flagEnabled = false`. Its title mentions Umami and Faro, but the mocks reduce that condition to the flag.
- The test titled "names the usage statistics whatever the browser measures" has a comment saying the usage sentence must not depend on Umami. The Umami config is always `undefined` in this file.
