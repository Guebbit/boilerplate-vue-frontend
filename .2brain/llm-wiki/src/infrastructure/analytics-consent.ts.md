---
source: src/infrastructure/analytics-consent.ts
source_sha256: 083935a97442865411612f32e39c592f0db1acab7cbbc17c53d96aa48b09dec5
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-15T05:18:57.427326+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/analytics-consent.ts

## Purpose
Holds the visitor's analytics consent (`unknown` / `granted` / `denied`) and decides what it controls. A guest's answer is persisted in a first-party cookie through `@guebbit/js-toolkit`'s `getCookie`/`setCookie`, the same way `session.ts` stores `rememberMe`. The answer drives the consent banner, the Umami and Faro trackers, and browsing-event tracking. When a user is signed in, their account's answer takes precedence over the guest cookie.

## Key elements
- `AnalyticsConsentChoice`: the type `'unknown' | 'granted' | 'denied'`.
- `isAnalyticsConsentEnabled()`: returns `true` when a Umami config or a Faro config is present (via `readUmamiConfig`/`readFaroConfig`). If neither is set, nothing is gated, so there is no banner, footer link or header.
- `useAnalyticsConsentStore` (Pinia store `analytics-consent`):
  - `choice`: the guest answer, restored from the cookie at load. Any value other than `granted` or `denied` reads as `unknown`.
  - `accountChoice` (internal): the signed-in account's answer as `boolean | undefined`. It is set through `setAccountChoice`, and `undefined` clears it, for example on sign-out.
  - `effective`: the account's answer if defined, otherwise `choice`.
  - `effectiveAnswer`: `effective` as `true`, `false`, or `undefined` for never asked.
  - `promptOpen`: `true` when `effective` is `unknown` or the banner was reopened.
  - `grant()` / `deny()`: close the reopened state, record the guest choice, then call `syncTracker()`.
  - `reopen()`: shows the banner again, so a visitor can withdraw consent.
  - `syncTracker()`: pushes the answer to the observability store. Umami gets `setUmamiConsent(...)`, and Faro gets `setFaroConsent(true)` only on `granted`.
  - `trackBrowsing(name, data?)`: sends a Umami event only when consent is enabled and `effective` is `granted`.
  - `setAccountChoice(value)`: sets the account's answer.
- Cookie handling (internal): the cookie is named `BROWSER_STORAGE_NAME.analyticsConsent` and lasts `SIX_MONTHS_DAYS`. It is written with `path: '/'`, `sameSite: 'Lax'`, and `secure` when the page is on HTTPS.

## Relationships
This file has no neighbors in the dependency graph, so no file-level interactions are listed here. Its imports (`browser-storage`, `observability/config`, `observability/store`, `session`) and the consumers named in its comments (the profile store, the HTTP interceptors, the banner and footer link) are outside the graph.

## Notes
- While signed in, `grant`/`deny` do not write the guest cookie, because `recordGuestChoice` skips the write when `accountChoice` is defined or the session `isAuth`. The profile store persists the answer instead.
- While the account's answer is pending, which means a session or the `isAuth` hint cookie exists but `accountChoice` is still `undefined`, `syncTracker` holds Umami and does not start Faro. A stale guest `granted` therefore cannot start a tracker for an account that declined.
- `syncTracker` should be called at boot and after logout, as well as on each answer.
- `trackBrowsing` drops events when consent is not granted and does not queue them. Between a grant and the tracker script loading, events wait in the observability store's small queue.
- Per the comments, Umami can load for a never-asked visitor where consent is not required. A "no" always silences it.
- Further details are in `docs/operate/umami.md#consent`.
