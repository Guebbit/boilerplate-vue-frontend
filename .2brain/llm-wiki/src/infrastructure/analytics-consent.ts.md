---
source: src/infrastructure/analytics-consent.ts
source_sha256: 750f6d9d4349177c6d3d977dfb5b52436930d24b51b9863ba2d83fe5f9e68092
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-24T23:18:46.086071+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/analytics-consent.ts

## Purpose
Holds the visitor's analytics consent (`unknown` / `granted` / `denied`) in a Pinia store and persists a guest's answer in a first-party cookie. It uses `getCookie`/`setCookie` from `@guebbit/js-toolkit`, as `session.ts` does for `rememberMe`. The answer controls whether Umami and Faro load, and whether browsing events are sent. A signed-in account's own answer outranks the guest cookie.

## Key elements
- `AnalyticsConsentChoice`: the type `'unknown' | 'granted' | 'denied'`.
- `isAnalyticsConsentEnabled()`: returns `true` when a Umami or Faro config is present (`readUmamiConfig`/`readFaroConfig`). With neither, there is nothing to gate. The banner, footer link and the `Analytics-Consent` header set in `src/infrastructure/http/interceptors.ts` follow it.
- `useAnalyticsConsentStore` (Pinia store `analytics-consent`):
  - `choice`: the guest answer, restored from the cookie on load. Any cookie value other than `granted` or `denied` reads as `unknown`.
  - `accountChoice` / `setAccountChoice(value)`: the signed-in account's answer. The profile store pushes it in, and `undefined` clears it. `accountChoice` is not in the store's returned API.
  - `effective`: the account's answer if defined, otherwise `choice`.
  - `effectiveAnswer`: `effective` as `true`, `false` or `undefined` (never asked).
  - `promptOpen`: `true` while `effective` is `unknown` or the banner was reopened.
  - `grant()` / `deny()`: close the reopened state, record the guest choice, then call `syncTracker()`.
  - `reopen()`: shows the banner again, so a visitor can withdraw consent.
  - `syncTracker()`: pushes the answer to the observability store. Umami gets `setUmamiConsent`, and Faro gets `setFaroConsent(true)` only on an explicit `granted`.
  - `trackBrowsing(name, data?)`: sends a Umami event only when consent is enabled and `effective` is `granted`.

## Relationships
This file has no graph neighbors, so no interactions are recorded here. In the source it imports the cookie-name and lifetime constants from `@/infrastructure/browser-storage.ts`, the Umami and Faro config readers from `@/infrastructure/observability/config.ts`, the observability store from `@/infrastructure/observability/store.ts`, and the session store from `@/infrastructure/session.ts`.

## Notes
- The cookie is written with a 6-month lifetime, `path: '/'`, `SameSite=Lax`, and `Secure` only over HTTPS.
- While signed in, `recordGuestChoice` does not write the cookie when an account answer exists or `useSessionStore().isAuth` is true. The profile store persists the answer in that case.
- `awaitingAccountAnswer` is true when no account answer has arrived and either a session exists or the `isAuth` hint cookie is set. While it is true, `syncTracker` holds Umami (even where consent is not required) and does not start Faro, so a stale `granted` guest cookie cannot start a tracker for an account that declined.
- A credential with no account, such as the dev/e2e admin key, has no answer. No tracker starts, and the banner's answer is not kept. A tracker a guest's yes already started keeps running until reload.
- Per the header comment, Umami can also load for a never-asked visitor where consent is not required. Details are in `docs/operate/umami.md#consent`.
