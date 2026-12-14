---
source: src/infrastructure/analytics-consent.ts
generated_at: 2026-12-14T08:07:20.683913+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/analytics-consent.ts

## Purpose
Holds the visitor's analytics consent (`unknown` / `granted` / `denied`) in a Pinia store, persisted in a first-party cookie via `@guebbit/js-toolkit`'s `getCookie`/`setCookie` (the same approach `session.ts` uses for `rememberMe`). The answer drives the consent banner and decides whether the Umami and Faro trackers load. While signed in, the account's own answer overrides the guest cookie.

## Key elements
- `AnalyticsConsentChoice`: type `'unknown' | 'granted' | 'denied'`.
- `isAnalyticsConsentEnabled()`: `true` when a Umami or Faro config is present (`readUmamiConfig()` / `readFaroConfig()`). With neither, there is no banner, footer link or `Analytics-Consent` header.
- `useAnalyticsConsentStore` (Pinia store `analytics-consent`):
  - `choice`: guest answer, initialised from the cookie. Anything other than `granted` or `denied` reads as `unknown`.
  - `effective` / `effectiveAnswer`: the answer that applies now. The account's answer wins when defined. `effectiveAnswer` maps it to `true`, `false` or `undefined`.
  - `promptOpen`: `true` when `effective` is `unknown` or the banner was reopened.
  - `grant()` / `deny()`: clear `reopened`, record the guest choice, then call `syncTracker()`.
  - `reopen()`: shows the banner again, so a visitor can withdraw consent.
  - `setAccountChoice(value)`: sets the account's answer. `undefined` clears it, for example on sign-out.
  - `syncTracker()`: pushes the current answer to the observability store.
  - `trackBrowsing(name, data?)`: sends a Umami event only if consent is enabled and `effective` is `granted`.

## Relationships
This file has no graph neighbors. Its imports (browser-storage, observability config and store, session store) and the files named in its comments (the profile store, `http/interceptors.ts`) are not tracked as neighbors, so they are not described here.

## Notes
- The cookie is written with a six-month lifetime, `path: '/'`, `sameSite: 'Lax'`, and `secure` only over HTTPS.
- `recordGuestChoice` skips the cookie write when the account already holds an answer or a session is active (`isAuth`). The profile store persists the answer instead. `grant()`/`deny()` still run `syncTracker()` in that case.
- `syncTracker` treats an account answer as pending when `accountChoice` is undefined and either a session exists or the `isAuth` hint cookie is set. While pending, Umami is told `false` and Faro is not started, so a stale guest `granted` cannot start a tracker for an account that declined.
- Umami can load on `granted`, or for a never-asked visitor where consent is not required. A no always silences it. Faro starts only on `granted`.
- `awaitingAccountAnswer` and `accountChoice` are not exported from the store.
