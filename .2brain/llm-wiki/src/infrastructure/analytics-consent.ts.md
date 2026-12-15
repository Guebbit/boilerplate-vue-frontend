---
source: src/infrastructure/analytics-consent.ts
source_sha256: 083935a97442865411612f32e39c592f0db1acab7cbbc17c53d96aa48b09dec5
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T09:55:24.844776+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/analytics-consent.ts

## Purpose
Holds the visitor's analytics-consent state (`unknown` / `granted` / `denied`) in a Pinia store and persists a guest's answer in a first-party cookie through `@guebbit/js-toolkit`'s `getCookie`/`setCookie`, the same approach `session.ts` uses for `rememberMe`. The answer drives the consent banner, Umami, Faro and the browsing events sent to Umami. It applies only when Umami or Faro is configured.

## Key elements
- `AnalyticsConsentChoice`: type `'unknown' | 'granted' | 'denied'`.
- `isAnalyticsConsentEnabled()`: returns `true` when `readUmamiConfig()` or `readFaroConfig()` returns a value. With neither configured there is no banner, footer link or `Analytics-Consent` header.
- `useAnalyticsConsentStore` (Pinia store `analytics-consent`):
  - `choice`: the guest answer, restored from the cookie on load. Any cookie value other than `granted` or `denied` reads as `unknown`.
  - `accountChoice` (internal ref): the signed-in account's answer (`boolean | undefined`). While defined it overrides the guest cookie.
  - `effective`: the account's answer if defined, otherwise `choice`.
  - `effectiveAnswer`: `effective` as `true`, `false`, or `undefined` for unknown.
  - `promptOpen`: `true` when `effective` is `unknown` or the banner was reopened.
  - `grant()` / `deny()`: close the reopened state, record the guest choice, then call `syncTracker()`. `deny()` is also the withdrawal path.
  - `reopen()`: shows the banner again, for the "privacy choices" link.
  - `setAccountChoice(value)`: sets or clears the account's answer, for example on sign-out.
  - `syncTracker()`: pushes the answer to the observability store (see Notes).
  - `trackBrowsing(name, data?)`: forwards an event to Umami, only when consent is enabled and `effective` is `granted`.
- Cookie details: the name is `BROWSER_STORAGE_NAME.analyticsConsent`, and the lifetime is `SIX_MONTHS_DAYS`. It is written with `path: '/'`, `sameSite: 'Lax'`, and `secure` when the page is on HTTPS.

## Relationships
The dependency graph lists no neighbors, so no interactions with other files in the graph are documented here. The file's own imports and comments refer to a session store, an observability store and config readers, a browser-storage constants module, a profile store, and an HTTP interceptor, but none of these are graph neighbors.

## Notes
- **Signed-in users:** `grant`/`deny` do not write the cookie when `accountChoice` is defined or `useSessionStore().isAuth` is true. The comments say the profile store persists the answer instead.
- **Pending account answer:** `syncTracker()` treats the answer as pending when `accountChoice` is undefined and a session exists, or the `isAuth` hint cookie is present. Umami is then held (`setUmamiConsent(false)`) and Faro is not started, so a stale guest `granted` cannot start a tracker for an account that declined.
- **Faro:** `setFaroConsent` is `true` only when the answer is `true` and nothing is pending.
- **Umami:** it loads on `granted` and is silenced on a no. Per the comments, a visitor never asked also gets Umami where consent is not required, and only if no account answer is pending.
- **When to call `syncTracker()`:** the comments say it runs at boot, on every answer and after logout. This file does not call it at boot or on logout.
- **Withdrawal:** the `reopened` flag lets an already-answered visitor change their answer (GDPR Art. 7(3)).
- **Cookie access:** `readStoredChoice` and `writeStoredChoice` are module-private. `writeStoredChoice` reads `location.protocol` directly.
