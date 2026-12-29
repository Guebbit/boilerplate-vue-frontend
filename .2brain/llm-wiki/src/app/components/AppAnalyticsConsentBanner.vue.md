---
source: src/app/components/AppAnalyticsConsentBanner.vue
source_sha256: 5ecb853174baef75b5c4cec899fa1c3731b1fa0da984e96fdf83d9de17b89335
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-29T05:05:09.272881+00:00
model: claude-code:claude-sonnet-5-5
---

# src/app/components/AppAnalyticsConsentBanner.vue

## Purpose
A Vue single-file component that renders the analytics-consent banner, pinned to the bottom edge of the viewport. It appears only when analytics consent is enabled (Umami or Faro configured) and either the choice is still unknown or the footer's "privacy choices" link reopened it. It can also show a second state: this browser still says yes while the account says no. A single answer covers usage statistics, plus crash reports when Faro is configured.

## Key elements
- **`useAnalyticsConsentStore()` (`consent`)**: the source of truth. `promptOpen` and `disagreementOpen` decide whether the banner shows and which state it is in. `accountRead` adds an account-scope sentence. The buttons call `grant()`, `deny()`, `denyBrowserToo()` and `keepBrowserYes()`.
- **`isAnalyticsConsentEnabled()`**: gates the whole banner through `v-if` on the root element.
- **`readFaroConfig()`**: when it returns something, the prompt adds the crash-reports sentence.
- **`useTouchFriendlySize()` (`buttonSize`)**: sets the button size, 44 px on touch devices and `small` with a mouse.
- **`bannerObserver` (ResizeObserver)**: publishes the banner's height as the CSS variable `--consent-reserve` on `document.documentElement`. This keeps scroll, focus and the phone drawer's list clear of the banner (WCAG 2.4.11). `releaseRoom()` disconnects the observer and removes the variable. It runs when the banner element disappears (via `watch(banner)`) and in `onBeforeUnmount`.
- **Focus-management watcher**: when `promptOpen` turns false and `disagreementOpen` is true, and focus was inside the banner, it moves focus to the text box on `nextTick`. This stops focus falling back to `<body>` when the pressed button is removed.
- **`lineId` (`useId`)**: the id of the "account says no" line. The focusable text box points at it with `aria-describedby`, only outside the prompt state.
- **Template**:
  - **Layout**: a fixed, opaque wrapper (`bg-surface elevation-8`, `z-banner`) around a tonal `v-alert` with `role="region"`.
  - **Text box**: scrollable (`max-h-consent`) and focusable (`tabindex="0"`).
  - **Prompt state**: Decline and Accept buttons.
  - **Disagreement state**: "deny browser too" and "leave browser" buttons.
  - **Test hooks**: `data-test` attributes on the banner, text and each button.

## Relationships
No graph neighbors are listed. From its imports, it depends on:
- `@/infrastructure/analytics-consent.ts` for the store and the enabled check.
- `@/infrastructure/observability/config.ts` for the Faro config.
- `@/ui/composables/use-touch-friendly-size.ts` for the button size.
- `vue-i18n` for all `analytics-consent.*` strings.

The module comment says the http layer reads the stored answer for the `Analytics-Consent` header. The footer's "Privacy choices" link reopens the banner through the store.

## Notes
- Both choices in each state are deliberately styled identically (`variant="tonal"`, same width). A visibly weaker refusal would not be freely given consent (CNIL, EDPB).
- On phones the buttons sit under the text. The prompt state uses a two-column grid. The disagreement state stacks its longer labels below `sm`.
- The banner is pinned with `fixed` rather than placed in the page flow, so it does not slide under the app bar. It also shows wherever the footer link was clicked.
- The store is used directly rather than through `storeToRefs`, because the template's reactive access is enough.
