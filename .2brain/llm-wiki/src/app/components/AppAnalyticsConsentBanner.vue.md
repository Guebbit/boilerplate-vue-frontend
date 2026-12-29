---
source: src/app/components/AppAnalyticsConsentBanner.vue
source_sha256: 5ecb853174baef75b5c4cec899fa1c3731b1fa0da984e96fdf83d9de17b89335
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-29T05:49:16.769853+00:00
model: claude-code:claude-sonnet-5-5
---

# src/app/components/AppAnalyticsConsentBanner.vue

## Purpose
A Vue single-file component that renders the analytics-consent banner, pinned to the bottom edge of the viewport. It appears only when analytics consent is enabled (Umami or Faro configured). It either asks for consent or tells the user their browser still says yes while their account says no. One answer covers usage statistics and, when Faro is configured, crash reports.

## Key elements
- **`consent` (`useAnalyticsConsentStore()`)**: its `promptOpen` and `disagreementOpen` flags decide whether the banner shows and which variant it renders. It also supplies `accountRead` and the actions `grant()`, `deny()`, `denyBrowserToo()` and `keepBrowserYes()`.
- **Template visibility**: the root `div` renders only if `isAnalyticsConsentEnabled() && (consent.promptOpen || consent.disagreementOpen)`.
- **Prompt variant** (`promptOpen`):
  - Shows `analytics-consent.message`.
  - Adds `account-scope` when `consent.accountRead` is set.
  - Always adds `usage`.
  - Adds `crash-reports` when `readFaroConfig() !== undefined`.
  - Offers Decline (`deny()`) and Accept (`grant()`) buttons.
- **Disagreement variant**: shows `account-says-no` in a span with the id `lineId`. Offers "deny browser" (`denyBrowserToo()`) and "leave browser" (`keepBrowserYes()`) buttons.
- **`buttonSize`** (`useTouchFriendlySize()`): the size for both buttons, touch-sized on phones and `small` with a mouse.
- **`banner` ref and `bannerObserver`**: a `ResizeObserver` publishes the banner's height as the CSS variable `--consent-reserve` on `document.documentElement`.
- **`releaseRoom()`**: disconnects the observer and removes `--consent-reserve`. It runs when the `banner` element disappears and in `onBeforeUnmount`.
- **`text` ref and `lineId` (`useId()`)**: `text` is the scrollable, focusable text box. In the disagreement variant `aria-describedby` points it at `lineId`.
- **Focus watcher**: when `promptOpen` turns false while `disagreementOpen` is true, and focus was inside the banner, the focus moves to the text box on `nextTick`. This keeps focus from being lost to `<body>` when the pressed button is removed.

## Relationships
- `@/infrastructure/analytics-consent.ts`: provides `useAnalyticsConsentStore` and `isAnalyticsConsentEnabled`. The store holds the answer, which the http layer reads for the `Analytics-Consent` header.
- `@/infrastructure/observability/config.ts`: `readFaroConfig` decides whether the crash-report sentence is shown.
- `@/ui/composables/use-touch-friendly-size.ts`: supplies the button size.
- `vue-i18n`: all text comes from `analytics-consent.*` keys.
- `main.css`: uses `--consent-reserve` to keep scroll, focus and the phone drawer's list clear of the banner.
- The footer's "privacy choices" link reopens the banner through the store.

## Notes
- The banner is `position: fixed` (`fixed inset-x-0 bottom-0 z-banner`) on an opaque `bg-surface` wrapper. This keeps it from sliding under the fixed app bar and keeps the tonal `v-alert` readable over scrolling content.
- Both choices use the same `tonal` variant and width on purpose. The source cites CNIL and EDPB guidance that a visibly weaker refusal is not freely given consent.
- Below `sm`, the choices stack under the text. The text box has `max-h-consent`, scrolls, and has `tabindex="0"` so it can be scrolled by keyboard (WCAG 2.1.1). Reserving room via `--consent-reserve` addresses WCAG 2.4.11.
- The prompt buttons use `grid-cols-2` at every width. The disagreement buttons use `sm:grid-cols-2` only, because their labels are longer.
- Auto-focus happens only when a button press changes the question into the disagreement line. A banner that appears on its own does not take focus.
