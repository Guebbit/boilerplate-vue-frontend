---
source: src/app/components/AppAnalyticsConsentBanner.vue
generated_at: 2026-12-14T09:48:31.476048+00:00
model: claude-code:claude-sonnet-5-5
---

# src/app/components/AppAnalyticsConsentBanner.vue

## Purpose
The guest analytics-consent banner. It is pinned to the bottom edge of the viewport and asks anonymous visitors to accept or decline analytics. One answer covers usage statistics and, when Faro is configured, crash reports and page speed.

## Key elements
- **`consent`**: the `useAnalyticsConsentStore()` instance. The template reads `consent.promptOpen` to decide visibility. It is deliberately not wrapped in `storeToRefs`.
- **`t`**: the `useI18n()` translation function. All banner text comes from `analytics-consent.*` keys: `banner-label`, `message`, `usage`, `crash-reports`, `button-decline` and `button-accept`.
- **Visibility condition**: `isAnalyticsConsentEnabled() && consent.promptOpen`. The banner is shown while the choice is `unknown`, or after the footer's "privacy choices" link reopens it. It only renders when Umami or Faro is configured.
- **Message body**: always shows the `message` and `usage` text. The `crash-reports` text is added only when `readFaroConfig() !== undefined`.
- **Decline and Accept buttons**: call `consent.deny()` and `consent.grant()`. They are test-targeted via `data-test="analytics-consent-decline"` and `"analytics-consent-accept"`. The banner root has `data-test="analytics-consent-banner"`.
- **Layout**: a `v-alert` (`info`, `tonal`, compact, `tile`, `role="region"` with an aria-label) inside an opaque `bg-surface elevation-8` wrapper. The wrapper is `fixed inset-x-0 bottom-0 z-banner`.

## Relationships
This file has no graph neighbors. It imports `useAnalyticsConsentStore` and `isAnalyticsConsentEnabled` from `@/infrastructure/analytics-consent.ts`, `readFaroConfig` from `@/infrastructure/observability/config.ts`, and `useI18n` from `vue-i18n`. Per the module comment, the http layer's `onRequest` interceptor reads the consent store to decide whether an anonymous request carries the `Analytics-Consent` header, and the footer's "privacy choices" link reopens the banner. Neither of those is part of this file.

## Notes
- The banner is fixed to the bottom rather than placed in the page flow. A `v-alert` in the flow slides under the fixed app bar, and the footer link must reveal the banner wherever the visitor is on the page.
- The opaque wrapper keeps the tonal alert readable over content scrolling beneath it.
- Both buttons deliberately use the same style (`tonal`, `small`). A visibly weaker refusal would not count as freely given consent (CNIL and EDPB cookie-banner guidance, per the in-file comment).
- The `usage` sentence is always shown because the answer also reaches the server, whose own statistics this page cannot see.
