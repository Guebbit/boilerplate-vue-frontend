---
source: src/app/components/AppAnalyticsConsentBanner.vue
source_sha256: b4a3faf4f83d39c7994aa616840b4da714fcb6e8e404bd8b19b966a6c4845868
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:00:40.159415+00:00
model: claude-code:claude-sonnet-5-5
---

# src/app/components/AppAnalyticsConsentBanner.vue

## Purpose
A guest analytics-consent banner pinned to the bottom of the viewport. It asks visitors to accept or decline analytics. One answer covers usage statistics, and also crash reports and page speed when Faro is configured. Both choices are persisted through the analytics consent store.

## Key elements
- **`useAnalyticsConsentStore()`** (`consent`): the guest consent store. The banner reads `consent.promptOpen` and calls `consent.grant()` (Accept) and `consent.deny()` (Decline).
- **`isAnalyticsConsentEnabled()`**: gates the whole banner. It renders only when this is true and `consent.promptOpen` is true.
- **`readFaroConfig()`**: when it returns something other than `undefined`, the banner adds the `analytics-consent.crash-reports` text.
- **`useI18n()` `t`**: all banner text and the aria label come from `analytics-consent.*` keys: `message`, `usage`, `crash-reports`, `banner-label`, `button-accept`, `button-decline`.
- **Template**: a fixed, opaque wrapper (`bg-surface elevation-8 fixed inset-x-0 bottom-0 z-banner`) around a tonal, compact `v-alert` with `role="region"`. The two `v-btn`s sit in the alert's `#append` slot.
- **Test hooks**: `data-test` attributes `analytics-consent-banner`, `analytics-consent-decline` and `analytics-consent-accept`.

## Relationships
No graph neighbors are listed for this file. The module comment mentions two things outside the file:
- The http layer's `onRequest` interceptor reads the consent store to decide whether anonymous requests carry the `Analytics-Consent` header.
- The footer's "privacy choices" link reopens the banner.

## Notes
- The banner shows while the choice is `unknown`, or after the footer link reopens it. It also requires Umami or Faro to be configured.
- The `usage` sentence is always shown, because a "yes" also reaches the server, whose own statistics the page cannot see.
- Accept and Decline use the same style (`variant="tonal"`, `size="small"`). The source comment says a visibly weaker refusal would not be freely given consent (CNIL, EDPB).
- The banner is fixed at the bottom, not in the page flow. A `v-alert` in the flow slides under the fixed app bar, and the banner must appear wherever the visitor clicked the footer link. The opaque wrapper keeps the tonal alert readable over scrolling content.
- `consent` is read directly, not through `storeToRefs`. The template's reactive access to the store is enough.
