---
source: src/infrastructure/analytics-consent.ts
source_sha256: 750f6d9d4349177c6d3d977dfb5b52436930d24b51b9863ba2d83fe5f9e68092
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-24T23:29:35.419881+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/analytics-consent.ts

## Purpose
Holds the visitor's analytics-consent state (`unknown` / `granted` / `denied`) in a Pinia store and persists a guest's answer in a first-party cookie. It uses `getCookie`/`setCookie` from `@guebbit/js-toolkit`, the same way `session.ts` handles `rememberMe`. The answer controls whether Umami and Faro load and whether browsing events are sent. It only applies when Umami or Faro is configured.

## Key elements
- `AnalyticsConsentChoice`: the type `'unknown' | 'granted' | 'denied'`.
- `isAnalyticsConsentEnabled()`: returns `true` when a Umami config or a Faro config exists (`readUmamiConfig`/`readFaroConfig`). The banner, footer link and the `Analytics-Consent` header in `src/infrastructure/http/interceptors.ts` all follow it.
- `useAnalyticsConsentStore` (Pinia store `analytics-consent`):
  - `choice`: the guest answer, read from the cookie at load. Anything other than `granted` or `denied` becomes `unknown`.
  - `accountChoice` / `setAccountChoice(value)`: the signed-in account's own answer. Only `setAccountChoice` is exported. `undefined` clears it. It outranks the cookie while defined.
  - `effective`: the account answer if present, otherwise `choice`.
  - `effectiveAnswer`: `effective` as `true`, `false` or `undefined` (never asked).
  - `promptOpen`: `true` when `effective` is `unknown` or the banner was reopened.
  - `grant()` / `deny()`: close the reopened state, record the guest choice, then call `syncTracker()`.
  - `reopen()`: shows the banner again, so an answered visitor can withdraw consent.
  - `syncTracker()`: pushes the answer to the observability store. Umami gets `setUmamiConsent(...)` and Faro gets `setFaroConsent(...)`.
  - `trackBrowsing(name, data?)`: sends a Umami event only when consent is enabled and `effective` is `granted`.
- Private helpers: `readStoredChoice`, `writeStoredChoice`, `recordGuestChoice`, `awaitingAccountAnswer`.

## Relationships
- `@guebbit/js-toolkit`: supplies `getCookie` and `setCookie`.
- The file imports the cookie names and the six-month lifetime, the Umami and Faro config readers, the observability store (`setUmamiConsent`, `setFaroConsent`, `trackUmamiEvent`, and the `UmamiEventData` type) and the session store (`hasSession`, `isAuth`). None of these are graph neighbors, since the file has none in the dependency graph.
- The doc comment names other consumers: the `Analytics-Consent` header in the HTTP interceptors, and the profile store, which pushes the account answer and listens to `grant`/`deny` on a tier with a profile store. No imports link these.

## Notes
- The cookie lasts about six months (`SIX_MONTHS_DAYS`), so the visitor is asked again afterwards. It is set with `path: '/'` and `sameSite: 'Lax'`. It is `Secure` only when the page is on HTTPS.
- `recordGuestChoice` writes the cookie only when there is no account answer and `session.isAuth` is false. Otherwise the profile store is expected to persist the answer. A credential with no account (such as the dev/e2e admin key) has no answer, and the banner's answer is not kept.
- `syncTracker` treats a signed-in answer as pending while `accountChoice` is `undefined` and a session exists or the `isAuth` hint cookie is set. While pending, Umami is held and Faro does not start, so a stale guest `granted` cookie cannot start a tracker for an account that declined.
- Umami also loads for a never-asked visitor where consent is not required, and a "no" always silences it. Faro loads only on `granted`.
- `trackBrowsing` queues nothing before consent. After a yes, events wait in the observability store's small queue until the script loads.
- `syncTracker` runs at boot, on each answer and after logout. The file does not call it itself, so callers must.
- See `docs/operate/umami.md#consent` for the operational details.
