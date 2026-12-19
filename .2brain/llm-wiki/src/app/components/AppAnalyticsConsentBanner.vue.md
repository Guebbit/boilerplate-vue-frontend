---
source: src/app/components/AppAnalyticsConsentBanner.vue
source_sha256: b4a3faf4f83d39c7994aa616840b4da714fcb6e8e404bd8b19b966a6c4845868
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-19T06:07:45.631908+00:00
model: claude-code:claude-sonnet-5-5
---

# src/app/components/AppAnalyticsConsentBanner.vue

## Purpose
A guest analytics-consent banner pinned to the bottom of the viewport. It appears while the consent choice is `unknown`, or after the footer's "privacy choices" link reopens it, and only when Umami or Faro is configured. A single answer covers all analytics, so the text names usage statistics always, and crash reports and page speed when Faro is configured.

## Key elements
- `<script setup>`:
  - `t` from `useI18n()` supplies all banner text.
  - `consent = useAnalyticsConsentStore()` is read directly, without `storeToRefs`. Only `promptOpen` is read.
- Root `div` is shown with `v-if="isAnalyticsConsentEnabled() && consent.promptOpen"`. It uses fixed bottom positioning (`fixed inset-x-0 bottom-0 z-banner`) with `bg-surface elevation-8`.
- `v-alert` (info, tonal, compact, tile) has `role="region"` and an `aria-label` from `analytics-consent.banner-label`. Its content:
  - `analytics-consent.message`
  - `analytics-consent.usage`, always shown
  - `analytics-consent.crash-reports`, shown only when `readFaroConfig() !== undefined`
- Decline and Accept buttons sit in the alert's `#append` slot. They call `consent.deny()` and `consent.grant()`. They carry `data-test` attributes: `analytics-consent-decline`, `analytics-consent-accept`, and `analytics-consent-banner` on the alert.

## Relationships
This file has no graph neighbors. It imports `useAnalyticsConsentStore`, `isAnalyticsConsentEnabled` and `readFaroConfig` from infrastructure modules, but none of those are tracked as dependency-graph relationships here. Per the file's comment, the http layer's `onRequest` interceptor reads the consent store to decide whether anonymous requests carry the `Analytics-Consent` header. The footer's "privacy choices" link, which reopens the banner, is outside this file and is mentioned only in comments.

## Notes
- The banner is fixed to the bottom edge, not placed in the page flow. A `v-alert` in the flow would slide under the fixed app bar, and the footer link must show the banner wherever the visitor clicked it. The opaque `bg-surface` wrapper keeps the tonal alert readable over scrolling content.
- Accept and Decline deliberately use the same button style (`tonal`, `small`). A visibly weaker refusal would not be freely given consent (CNIL and EDPB cookie-banner guidance, per the in-file comment).
- The usage-statistics sentence always shows because the "yes" also reaches the server, whose statistics this page cannot see.
