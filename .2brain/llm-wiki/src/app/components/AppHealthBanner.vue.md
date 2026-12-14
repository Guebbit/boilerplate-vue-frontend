---
source: src/app/components/AppHealthBanner.vue
source_sha256: 50c4bd7f66474c6fff38efbd4cd46bb91a2283e239833a6602179c180b6ab7cc
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:00:44.796265+00:00
model: claude-code:claude-sonnet-5-5
---

# src/app/components/AppHealthBanner.vue

## Purpose
A thin presentational banner that probes the API's liveness endpoint and shows a "degraded" warning bar when the API is unreachable. It is deliberately not an error page: the app still renders much without a backend (bundled dictionaries, cached pages).

## Key elements
- `useI18n()` — supplies `t`, used for the `generic.api-unreachable` message.
- `useLivenessProbe(() => getHealth())` (from `@guebbit/vue-toolkit`) — returns the reactive `down` flag, true when the API has stopped answering the health probe.
- `getHealth` (from `@api`) — the API call passed to the probe (`GET /`).
- Template:
  - A wrapper `<div role="status" aria-live="polite" aria-atomic="true">` that is always mounted.
  - A `v-system-bar` (warning color, `data-test="health-banner"`) rendered only when `down` is true. It contains a `CloudOff` lucide icon (`aria-hidden`) and the translated message.

## Relationships
No graph neighbors. It depends on external packages (`vue-i18n`, `lucide-vue-next`, `@guebbit/vue-toolkit`), the `@api` alias, and the Vuetify `v-system-bar` component.

## Notes
- **Deliberate lint exception:** the file imports `getHealth` from `@api` directly, with an `eslint-disable` for `@typescript-eslint/no-restricted-imports`. The source says this is the only caller of `GET /` in the app, and that wrapping it in a separate composable or store would add a file for a single line.
- **Live region stays mounted:** only its content is toggled. A live region created together with its message is not announced, because assistive technology reports only changes inside regions it already knows about.
- The `data-test="health-banner"` attribute is the hook for tests.
